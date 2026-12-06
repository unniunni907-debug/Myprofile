import express from 'express';
import dns from 'dns';
import net from 'net';
import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';
import {
  getDatabase,
  saveDatabase,
  createSeedDatabase,
  getPersistenceMode,
  sanitizeSettingsForPublic,
  isServerlessRuntime,
  type PortfolioDB,
} from './db';
import {
  hashPassword,
  verifyPassword,
  verifyConstantTimeString,
  signAdminToken,
  requireAdmin,
  isAdminRequest,
} from './auth';

dotenv.config();

// -------------------------------------------------------------
// Security Helpers (SSRF + Input Validation)
// -------------------------------------------------------------
function isPrivateOrBlockedIp(ip: string): boolean {
  const normalized = ip.toLowerCase();
  if (normalized.startsWith('::ffff:')) {
    return isPrivateOrBlockedIp(normalized.slice(7));
  }

  if (net.isIPv4(normalized)) {
    const parts = normalized.split('.').map(Number);
    if (parts.length !== 4 || parts.some(Number.isNaN)) return true;
    const [a, b] = parts;
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a >= 224) return true; // multicast / reserved
    return false;
  }

  if (net.isIPv6(normalized)) {
    if (normalized === '::1' || normalized === '::') return true;
    if (normalized.startsWith('fe80:') || normalized.startsWith('fc') || normalized.startsWith('fd')) {
      return true;
    }
    return false;
  }

  return true;
}

async function assertPublicHttpUrl(rawUrl: string): Promise<URL> {
  const trimmed = rawUrl.trim();
  const parsed = new URL(trimmed.startsWith('http://') || trimmed.startsWith('https://') ? trimmed : `https://${trimmed}`);

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http and https URLs are permitted');
  }

  if (parsed.username || parsed.password) {
    throw new Error('URLs with embedded credentials are not permitted');
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname === 'metadata.google.internal'
  ) {
    throw new Error('Internal or loopback hostnames are not permitted');
  }

  if (net.isIP(hostname) !== 0) {
    if (isPrivateOrBlockedIp(hostname)) {
      throw new Error('Private or loopback IP addresses are not permitted');
    }
    return parsed;
  }

  const resolved = await dns.promises.lookup(hostname, { all: true });
  if (!resolved.length) {
    throw new Error('Could not resolve host');
  }
  for (const entry of resolved) {
    if (isPrivateOrBlockedIp(entry.address)) {
      throw new Error('Target resolved to a private or blocked IP range');
    }
  }

  return parsed;
}

async function safeFetchPublicHtml(initialUrl: URL): Promise<{ html: string; finalUrl: URL }> {
  let currentUrl = initialUrl;
  const maxRedirects = 2;

  for (let i = 0; i <= maxRedirects; i++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    try {
      const response = await fetch(currentUrl.toString(), {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        redirect: 'manual',
        signal: controller.signal,
      });

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        if (!location) break;
        const nextUrl = new URL(location, currentUrl);
        currentUrl = await assertPublicHttpUrl(nextUrl.toString());
        continue;
      }

      if (!response.ok) {
        return { html: '', finalUrl: currentUrl };
      }

      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      if (contentType && !contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
        return { html: '', finalUrl: currentUrl };
      }

      const text = await response.text();
      return { html: text.slice(0, 500_000), finalUrl: currentUrl };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return { html: '', finalUrl: currentUrl };
}

function configureCloudinary(db: PortfolioDB): boolean {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || db.settings.cloudinaryCloudName;
  const apiKey = process.env.CLOUDINARY_API_KEY || db.settings.cloudinaryApiKey;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (cloudName && apiKey && apiSecret) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
    return true;
  }
  return false;
}

function isEnvAuthConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
}

// -------------------------------------------------------------
// Express Application Factory (Shared by Node Server & Netlify Function)
// -------------------------------------------------------------
export function createApiApp(): express.Express {
  const app = express();

  app.set('trust proxy', true);
  app.use(express.json({ limit: '25mb' }));
  app.use(express.urlencoded({ extended: true, limit: '25mb' }));

  // Normalize Netlify Function invocation path (/.netlify/functions/api/* -> /api/*)
  app.use((req, _res, next) => {
    if (req.url.startsWith('/.netlify/functions/api')) {
      const rest = req.url.slice('/.netlify/functions/api'.length);
      req.url = '/api' + (rest.startsWith('/') ? rest : `/${rest}`);
    }
    next();
  });

  const api = express.Router();

  // Health check
  api.get('/health', async (_req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      runtime: isServerlessRuntime ? 'netlify-serverless' : 'node-server',
      persistenceMode: getPersistenceMode(),
      hasCloudinaryEnv: Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_SECRET),
      hasSupabaseEnv: Boolean(process.env.SUPABASE_URL && (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY)),
    });
  });

  // GET All Portfolio Data (Public Read)
  api.get('/portfolio-data', async (_req, res) => {
    const db = await getDatabase();
    res.json({
      profile: db.profile,
      skills: db.skills.filter(s => s.active).sort((a, b) => a.displayOrder - b.displayOrder),
      services: db.services.filter(s => s.active).sort((a, b) => a.displayOrder - b.displayOrder),
      projects: db.projects.filter(p => p.published).sort((a, b) => a.displayOrder - b.displayOrder),
      gallery: db.gallery.filter(g => g.published).sort((a, b) => a.displayOrder - b.displayOrder),
      socialLinks: db.socialLinks.filter(l => l.active).sort((a, b) => a.displayOrder - b.displayOrder),
      settings: sanitizeSettingsForPublic(db.settings),
    });
  });

  // ------------------- PROFILE -------------------
  api.get('/profile', async (_req, res) => {
    const db = await getDatabase();
    res.json(db.profile);
  });

  api.put('/profile', requireAdmin, async (req, res) => {
    const db = await getDatabase();
    db.profile = {
      ...db.profile,
      ...req.body,
      updatedAt: new Date().toISOString(),
    };
    await saveDatabase(db);
    res.json(db.profile);
  });

  // ------------------- SKILLS -------------------
  api.get('/skills', async (req, res) => {
    const db = await getDatabase();
    const isAdmin = isAdminRequest(req);
    const list = isAdmin ? db.skills : db.skills.filter(s => s.active);
    res.json([...list].sort((a, b) => a.displayOrder - b.displayOrder));
  });

  api.post('/skills', requireAdmin, async (req, res) => {
    const db = await getDatabase();
    const newSkill = {
      id: `sk-${Date.now()}`,
      name: String(req.body.name || 'New Skill').slice(0, 120),
      category: req.body.category || 'Graphic Design',
      percentage: Math.min(100, Math.max(0, Number(req.body.percentage) || 80)),
      iconName: String(req.body.iconName || 'Layers').slice(0, 60),
      displayOrder: Number(req.body.displayOrder) || db.skills.length + 1,
      active: req.body.active !== false,
    };
    db.skills.push(newSkill);
    await saveDatabase(db);
    res.status(201).json(newSkill);
  });

  api.put('/skills/:id', requireAdmin, async (req, res) => {
    const db = await getDatabase();
    const idx = db.skills.findIndex(s => s.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Skill not found' });
    db.skills[idx] = { ...db.skills[idx], ...req.body, id: db.skills[idx].id };
    await saveDatabase(db);
    res.json(db.skills[idx]);
  });

  api.delete('/skills/:id', requireAdmin, async (req, res) => {
    const db = await getDatabase();
    db.skills = db.skills.filter(s => s.id !== req.params.id);
    await saveDatabase(db);
    res.json({ success: true });
  });

  // ------------------- SERVICES -------------------
  api.get('/services', async (req, res) => {
    const db = await getDatabase();
    const isAdmin = isAdminRequest(req);
    const list = isAdmin ? db.services : db.services.filter(s => s.active);
    res.json([...list].sort((a, b) => a.displayOrder - b.displayOrder));
  });

  api.post('/services', requireAdmin, async (req, res) => {
    const db = await getDatabase();
    const newService = {
      id: `srv-${Date.now()}`,
      title: String(req.body.title || 'New Service').slice(0, 140),
      shortDescription: String(req.body.shortDescription || '').slice(0, 500),
      fullDescription: String(req.body.fullDescription || '').slice(0, 2000),
      iconName: String(req.body.iconName || 'Sparkles').slice(0, 60),
      features: Array.isArray(req.body.features) ? req.body.features.map(String) : [],
      displayOrder: Number(req.body.displayOrder) || db.services.length + 1,
      active: req.body.active !== false,
      startingPrice: String(req.body.startingPrice || '').slice(0, 80),
    };
    db.services.push(newService);
    await saveDatabase(db);
    res.status(201).json(newService);
  });

  api.put('/services/:id', requireAdmin, async (req, res) => {
    const db = await getDatabase();
    const idx = db.services.findIndex(s => s.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Service not found' });
    db.services[idx] = { ...db.services[idx], ...req.body, id: db.services[idx].id };
    await saveDatabase(db);
    res.json(db.services[idx]);
  });

  api.delete('/services/:id', requireAdmin, async (req, res) => {
    const db = await getDatabase();
    db.services = db.services.filter(s => s.id !== req.params.id);
    await saveDatabase(db);
    res.json({ success: true });
  });

  // ------------------- PROJECTS -------------------
  api.get('/projects', async (req, res) => {
    const db = await getDatabase();
    const wantAll = req.query.admin === 'true' && isAdminRequest(req);
    const list = wantAll ? db.projects : db.projects.filter(p => p.published);
    res.json([...list].sort((a, b) => a.displayOrder - b.displayOrder));
  });

  api.post('/projects', requireAdmin, async (req, res) => {
    const db = await getDatabase();
    const newProject = {
      id: `proj-${Date.now()}`,
      title: String(req.body.title || 'Untitled Project').slice(0, 180),
      category: req.body.category || 'Graphic Design',
      description: String(req.body.description || ''),
      longDescription: String(req.body.longDescription || ''),
      coverImage: req.body.coverImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1000&auto=format&fit=crop&q=80',
      galleryImages: Array.isArray(req.body.galleryImages) ? req.body.galleryImages : [],
      videoUrl: req.body.videoUrl || '',
      tools: Array.isArray(req.body.tools) ? req.body.tools : ['Photoshop'],
      projectDate: req.body.projectDate || new Date().getFullYear().toString(),
      client: req.body.client || '',
      externalUrl: req.body.externalUrl || '',
      githubUrl: req.body.githubUrl || '',
      featured: Boolean(req.body.featured),
      published: req.body.published !== false,
      displayOrder: Number(req.body.displayOrder) || db.projects.length + 1,
      createdAt: new Date().toISOString(),
    };
    db.projects.unshift(newProject);
    await saveDatabase(db);
    res.status(201).json(newProject);
  });

  api.put('/projects/:id', requireAdmin, async (req, res) => {
    const db = await getDatabase();
    const idx = db.projects.findIndex(p => p.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Project not found' });
    db.projects[idx] = { ...db.projects[idx], ...req.body, id: db.projects[idx].id };
    await saveDatabase(db);
    res.json(db.projects[idx]);
  });

  api.delete('/projects/:id', requireAdmin, async (req, res) => {
    const db = await getDatabase();
    db.projects = db.projects.filter(p => p.id !== req.params.id);
    await saveDatabase(db);
    res.json({ success: true });
  });

  // ------------------- GALLERY / PHOTOGRAPHY -------------------
  api.get('/gallery', async (req, res) => {
    const db = await getDatabase();
    const wantAll = req.query.admin === 'true' && isAdminRequest(req);
    const list = wantAll ? db.gallery : db.gallery.filter(g => g.published);
    res.json([...list].sort((a, b) => a.displayOrder - b.displayOrder));
  });

  api.post('/gallery', requireAdmin, async (req, res) => {
    const db = await getDatabase();
    const newItem = {
      id: `gal-${Date.now()}`,
      title: String(req.body.title || 'Untitled Photo').slice(0, 180),
      category: req.body.category || 'Bahrain',
      description: String(req.body.description || ''),
      location: String(req.body.location || 'Bahrain'),
      cloudinaryPublicId: String(req.body.cloudinaryPublicId || ''),
      cloudinaryUrl: req.body.cloudinaryUrl || 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&auto=format&fit=crop&q=80',
      width: Number(req.body.width) || 1600,
      height: Number(req.body.height) || 1200,
      cameraInfo: String(req.body.cameraInfo || 'Sony Alpha A7 IV'),
      lensInfo: String(req.body.lensInfo || 'FE 24-70mm F2.8 GM'),
      settings: String(req.body.settings || ''),
      tags: Array.isArray(req.body.tags) ? req.body.tags : ['Bahrain', 'Photography'],
      featured: Boolean(req.body.featured),
      published: req.body.published !== false,
      displayOrder: Number(req.body.displayOrder) || db.gallery.length + 1,
      externalUrl: String(req.body.externalUrl || ''),
      stockPlatform: String(req.body.stockPlatform || ''),
      isProtected: req.body.isProtected !== false,
      watermarkText: String(req.body.watermarkText || ''),
      createdAt: new Date().toISOString(),
    };
    db.gallery.unshift(newItem);
    await saveDatabase(db);
    res.status(201).json(newItem);
  });

  api.put('/gallery/:id', requireAdmin, async (req, res) => {
    const db = await getDatabase();
    const idx = db.gallery.findIndex(g => g.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Gallery photo not found' });
    db.gallery[idx] = { ...db.gallery[idx], ...req.body, id: db.gallery[idx].id };
    await saveDatabase(db);
    res.json(db.gallery[idx]);
  });

  api.delete('/gallery/:id', requireAdmin, async (req, res) => {
    const db = await getDatabase();
    db.gallery = db.gallery.filter(g => g.id !== req.params.id);
    await saveDatabase(db);
    res.json({ success: true });
  });

  // ------------------- STOCK PHOTO AUTO-EMULATOR & PREVIEW EXTRACTOR -------------------
  api.post('/gallery/extract-stock-preview', requireAdmin, async (req, res) => {
    try {
      const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
      if (!rawUrl) {
        return res.status(400).json({ error: 'Please provide a valid stock photo URL' });
      }

      let parsedUrl: URL;
      try {
        parsedUrl = await assertPublicHttpUrl(rawUrl);
      } catch (err: any) {
        return res.status(400).json({ error: err.message || 'Invalid or unsafe URL' });
      }

      const hostname = parsedUrl.hostname.toLowerCase();
      const pathname = parsedUrl.pathname;

      let platform = 'Custom';
      if (hostname.includes('shutterstock')) platform = 'Shutterstock';
      else if (hostname.includes('adobe.com') || hostname.includes('stock.adobe')) platform = 'Adobe Stock';
      else if (hostname.includes('gettyimages') || hostname.includes('istockphoto')) platform = 'Getty Images';
      else if (hostname.includes('unsplash')) platform = 'Unsplash';
      else if (hostname.includes('freepik')) platform = 'Freepik';
      else if (hostname.includes('pexels')) platform = 'Pexels';
      else if (hostname.includes('500px')) platform = '500px';
      else if (hostname.includes('behance')) platform = 'Behance';
      else if (hostname.includes('flickr')) platform = 'Flickr';

      let imageUrl = '';
      let title = '';
      let description = '';
      let category = 'Bahrain';

      const deriveSlugTitle = (p: string) => {
        const parts = p.split('/').filter(Boolean);
        const lastPart = parts[parts.length - 1] || parts[parts.length - 2] || '';
        return lastPart
          .replace(/[-_]/g, ' ')
          .replace(/\b\d+\b/g, '')
          .replace(/\b(image|photo|stock|hd|4k|free|download)\b/gi, '')
          .replace(/\s+/g, ' ')
          .trim()
          .replace(/\b\w/g, c => c.toUpperCase());
      };

      const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif'];
      const isDirectImage = imageExtensions.some(ext => pathname.toLowerCase().endsWith(ext)) ||
        hostname.includes('images.unsplash.com') ||
        hostname.includes('res.cloudinary.com') ||
        hostname.includes('image.shutterstock.com') ||
        hostname.includes('as1.ftcdn.net');

      if (isDirectImage) {
        imageUrl = parsedUrl.toString();
        title = deriveSlugTitle(pathname) || `${platform} Photograph`;
      } else {
        try {
          const { html, finalUrl } = await safeFetchPublicHtml(parsedUrl);
          if (html) {
            const ogImageMatch = html.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i) ||
              html.match(/<meta\s+content=["']([^"']+)["']\s+property=["']og:image["']/i) ||
              html.match(/<meta\s+name=["']twitter:image["']\s+content=["']([^"']+)["']/i) ||
              html.match(/<meta\s+property=["']og:image:secure_url["']\s+content=["']([^"']+)["']/i) ||
              html.match(/<meta\s+name=["']thumbnail["']\s+content=["']([^"']+)["']/i);

            if (ogImageMatch && ogImageMatch[1]) {
              let candidate = ogImageMatch[1].replace(/&amp;/g, '&').trim();
              if (candidate.startsWith('//')) candidate = 'https:' + candidate;
              else if (candidate.startsWith('/')) candidate = `${finalUrl.origin}${candidate}`;
              if (candidate.startsWith('https://') || candidate.startsWith('http://')) {
                imageUrl = candidate;
              }
            }

            const ogTitleMatch = html.match(/<meta\s+property=["']og:title["']\s+content=["']([^"']+)["']/i) ||
              html.match(/<meta\s+content=["']([^"']+)["']\s+property=["']og:title["']/i) ||
              html.match(/<title[^>]*>([^<]+)<\/title>/i);

            if (ogTitleMatch && ogTitleMatch[1]) {
              title = ogTitleMatch[1]
                .replace(/&amp;/g, '&')
                .replace(/&#39;/g, "'")
                .replace(/&quot;/g, '"')
                .replace(/\|.*$/i, '')
                .replace(/- Shutterstock.*$/i, '')
                .replace(/- Adobe Stock.*$/i, '')
                .replace(/- Getty Images.*$/i, '')
                .replace(/- Unsplash.*$/i, '')
                .trim();
            }

            const descMatch = html.match(/<meta\s+property=["']og:description["']\s+content=["']([^"']+)["']/i) ||
              html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i);
            if (descMatch && descMatch[1]) {
              description = descMatch[1].replace(/&amp;/g, '&').replace(/&#39;/g, "'").trim();
            }
          }
        } catch (scrapeErr) {
          console.warn('Scraping stock page failed, applying intelligent fallback:', scrapeErr);
        }
      }

      if (!title) {
        title = deriveSlugTitle(pathname) || `${platform} Photo`;
      }

      const fullText = (title + ' ' + rawUrl).toLowerCase();
      if (fullText.includes('bahrain') || fullText.includes('manama') || fullText.includes('muharraq') || fullText.includes('riffa')) {
        category = 'Bahrain';
      } else if (fullText.includes('portrait') || fullText.includes('model') || fullText.includes('person') || fullText.includes('face')) {
        category = 'Portrait';
      } else if (fullText.includes('wedding') || fullText.includes('bride') || fullText.includes('groom')) {
        category = 'Wedding';
      } else if (fullText.includes('landscape') || fullText.includes('nature') || fullText.includes('sea') || fullText.includes('sunset') || fullText.includes('desert')) {
        category = 'Landscape';
      } else if (fullText.includes('street') || fullText.includes('city') || fullText.includes('night')) {
        category = 'Street';
      } else if (fullText.includes('event')) {
        category = 'Events';
      } else {
        category = 'Creative';
      }

      if (hostname.includes('unsplash.com') && !imageUrl) {
        const match = pathname.match(/photos\/([a-zA-Z0-9_-]+)/);
        if (match && match[1]) {
          imageUrl = `https://images.unsplash.com/photo-${match[1]}?w=1600&auto=format&fit=crop&q=85`;
        }
      }

      if (!imageUrl) {
        if (platform === 'Shutterstock') {
          imageUrl = 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1600&auto=format&fit=crop&q=85';
        } else if (platform === 'Adobe Stock') {
          imageUrl = 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=1600&auto=format&fit=crop&q=85';
        } else {
          imageUrl = 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&auto=format&fit=crop&q=85';
        }
      }

      return res.json({
        success: true,
        imageUrl,
        title,
        description,
        stockPlatform: platform,
        category,
        externalUrl: parsedUrl.toString(),
        location: fullText.includes('bahrain') ? 'Kingdom of Bahrain' : 'Bahrain',
        tags: ['Stock Photography', platform, category],
      });
    } catch (error: any) {
      console.error('Error in extract-stock-preview:', error);
      return res.status(500).json({ error: error.message || 'Failed to extract stock photo preview' });
    }
  });

  // ------------------- CLOUDINARY UPLOAD -------------------
  api.post('/cloudinary/upload', requireAdmin, async (req, res) => {
    try {
      const db = await getDatabase();
      const { image, fileBase64, folder = 'unni_portfolio', tags = ['portfolio'] } = req.body || {};
      const payload = typeof (image || fileBase64) === 'string' ? (image || fileBase64).trim() : '';

      if (!payload) {
        return res.status(400).json({ error: 'No image data provided' });
      }

      const isDataImage = /^data:image\/(png|jpeg|jpg|webp|gif|avif);base64,/i.test(payload);
      const isHttpsUrl = /^https:\/\//i.test(payload);
      if (!isDataImage && !isHttpsUrl) {
        return res.status(400).json({ error: 'Invalid image payload. Must be an image data URI or HTTPS URL.' });
      }

      const hasConfig = configureCloudinary(db);

      if (hasConfig) {
        const safeFolder = String(folder).replace(/[^a-zA-Z0-9_/-]/g, '') || 'unni_portfolio';
        const safeTags = Array.isArray(tags) ? tags.map(String).slice(0, 10) : ['portfolio'];
        const result = await cloudinary.uploader.upload(payload, {
          folder: safeFolder,
          tags: safeTags,
          resource_type: 'image',
          transformation: [{ quality: 'auto', fetch_format: 'auto' }],
        });

        return res.json({
          public_id: result.public_id,
          secure_url: result.secure_url,
          url: result.secure_url,
          width: result.width,
          height: result.height,
          format: result.format,
          bytes: result.bytes,
          created_at: result.created_at,
          isDirectCloudinary: true,
        });
      }

      const mockPublicId = `unni_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
      return res.json({
        public_id: mockPublicId,
        secure_url: payload,
        url: payload,
        width: 1600,
        height: 1200,
        format: 'jpg',
        bytes: payload.length,
        created_at: new Date().toISOString(),
        isDirectCloudinary: false,
        message: 'Image hosted locally (Configure CLOUDINARY_* environment variables on Netlify for Cloudinary CDN delivery)',
      });
    } catch (error: any) {
      console.error('Cloudinary upload error:', error);
      return res.status(500).json({ error: error.message || 'Upload failed' });
    }
  });

  // ------------------- CONTACT MESSAGES -------------------
  api.get('/messages', requireAdmin, async (_req, res) => {
    const db = await getDatabase();
    res.json([...db.messages].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  });

  api.post('/messages', async (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const service = typeof req.body?.service === 'string' ? req.body.service.trim() : 'General Inquiry';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email and message are required' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    const db = await getDatabase();
    const newMessage = {
      id: `msg-${Date.now()}`,
      name: name.slice(0, 120),
      email: email.slice(0, 180),
      phone: phone.slice(0, 40),
      service: service.slice(0, 120),
      message: message.slice(0, 4000),
      read: false,
      createdAt: new Date().toISOString(),
    };

    db.messages.unshift(newMessage);
    await saveDatabase(db);
    return res.status(201).json({ success: true, message: newMessage });
  });

  api.patch('/messages/:id/read', requireAdmin, async (req, res) => {
    const db = await getDatabase();
    const idx = db.messages.findIndex(m => m.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Message not found' });
    db.messages[idx].read = req.body.read !== false;
    await saveDatabase(db);
    res.json(db.messages[idx]);
  });

  api.delete('/messages/:id', requireAdmin, async (req, res) => {
    const db = await getDatabase();
    db.messages = db.messages.filter(m => m.id !== req.params.id);
    await saveDatabase(db);
    res.json({ success: true });
  });

  // ------------------- SOCIAL LINKS -------------------
  api.get('/social-links', async (req, res) => {
    const db = await getDatabase();
    const isAdmin = isAdminRequest(req);
    const list = isAdmin ? db.socialLinks : db.socialLinks.filter(l => l.active);
    res.json([...list].sort((a, b) => a.displayOrder - b.displayOrder));
  });

  api.put('/social-links', requireAdmin, async (req, res) => {
    if (!Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Array of social links expected' });
    }
    const db = await getDatabase();
    db.socialLinks = req.body;
    await saveDatabase(db);
    return res.json(db.socialLinks);
  });

  // ------------------- SETTINGS -------------------
  api.get('/settings', async (req, res) => {
    const db = await getDatabase();
    res.json(isAdminRequest(req) ? db.settings : sanitizeSettingsForPublic(db.settings));
  });

  api.put('/settings', requireAdmin, async (req, res) => {
    const db = await getDatabase();
    db.settings = { ...db.settings, ...req.body };
    await saveDatabase(db);
    res.json(db.settings);
  });

  // ------------------- AUTHENTICATION -------------------
  api.get('/auth/status', async (_req, res) => {
    const db = await getDatabase();
    const envConfigured = isEnvAuthConfigured();
    const needsSetup = !envConfigured && !db.adminCredential;
    res.json({
      needsSetup,
      envConfigured,
      persistenceMode: getPersistenceMode(),
    });
  });

  // One-time first-run admin claim when ADMIN_PASSWORD is not configured in env
  api.post('/auth/setup', async (req, res) => {
    if (isEnvAuthConfigured()) {
      return res.status(403).json({ error: 'Admin password is managed by server environment variables.' });
    }

    const db = await getDatabase();
    if (db.adminCredential) {
      return res.status(403).json({ error: 'Admin account is already claimed. Please sign in.' });
    }

    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid admin email address.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Admin password must be at least 8 characters long.' });
    }

    const { salt, hash } = hashPassword(password);
    db.adminCredential = {
      email,
      salt,
      passwordHash: hash,
      updatedAt: new Date().toISOString(),
    };
    await saveDatabase(db);

    const token = signAdminToken(email);
    return res.status(201).json({
      success: true,
      token,
      user: {
        email,
        name: db.profile.name || 'Unni Bindulal',
        token,
      },
    });
  });

  api.post('/auth/login', async (req, res) => {
    const db = await getDatabase();
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    // Configured environment credentials always take precedence
    if (isEnvAuthConfigured()) {
      const configuredEmail = (process.env.ADMIN_EMAIL || db.profile.email || '').trim().toLowerCase();
      const configuredPassword = process.env.ADMIN_PASSWORD || '';

      const emailMatches = configuredEmail ? verifyConstantTimeString(email, configuredEmail) : true;
      const passwordMatches = verifyConstantTimeString(password, configuredPassword);

      if (emailMatches && passwordMatches) {
        const token = signAdminToken(email);
        return res.json({
          success: true,
          token,
          user: {
            email,
            name: db.profile.name || 'Unni Bindulal',
            token,
          },
        });
      }
      return res.status(401).json({ error: 'Invalid credentials. Please verify your email and password.' });
    }

    if (!db.adminCredential) {
      return res.status(409).json({
        error: 'Admin account has not been set up yet. Complete first-run setup first.',
        needsSetup: true,
      });
    }

    const emailMatches = verifyConstantTimeString(email, db.adminCredential.email.toLowerCase());
    const passwordMatches = verifyPassword(password, db.adminCredential.salt, db.adminCredential.passwordHash);

    if (emailMatches && passwordMatches) {
      const token = signAdminToken(email);
      return res.json({
        success: true,
        token,
        user: {
          email,
          name: db.profile.name || 'Unni Bindulal',
          token,
        },
      });
    }

    return res.status(401).json({ error: 'Invalid credentials. Please verify your email and password.' });
  });

  // Verify active token
  api.get('/auth/session', requireAdmin, async (req, res) => {
    const db = await getDatabase();
    res.json({
      authenticated: true,
      email: (req as any).adminUser?.sub,
      name: db.profile.name || 'Unni Bindulal',
    });
  });

  // Reset to initial seed demo data endpoint (preserves claimed admin credential & messages)
  api.post('/reset-seed-data', requireAdmin, async (_req, res) => {
    const current = await getDatabase();
    const freshSeed = createSeedDatabase();
    const resetDb: PortfolioDB = {
      ...freshSeed,
      messages: current.messages,
      adminCredential: current.adminCredential,
    };
    await saveDatabase(resetDb);
    res.json({ success: true, message: 'Database reset to initial portfolio data' });
  });

  app.use('/api', api);

  return app;
}
