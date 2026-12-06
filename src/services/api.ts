import { 
  Profile, 
  Skill, 
  Service, 
  Project, 
  GalleryItem, 
  PhotoCategory,
  ContactMessage, 
  SocialLink, 
  WebsiteSettings,
  AdminUser
} from '../types';
import { 
  initialProfile, 
  initialSkills, 
  initialServices, 
  initialProjects, 
  initialGallery, 
  initialSocialLinks, 
  initialSettings 
} from '../data/initialData';

const API_BASE = '/api';

// Keep admin session token strictly in JS memory (never localStorage/sessionStorage)
let inMemoryAuthToken: string | null = null;

export function setAuthToken(token: string | null) {
  inMemoryAuthToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryAuthToken;
}

function getHeaders(includeJson = true): HeadersInit {
  const headers: Record<string, string> = {};
  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }
  if (inMemoryAuthToken) {
    headers['Authorization'] = `Bearer ${inMemoryAuthToken}`;
  }
  return headers;
}

async function parseError(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    if (body && typeof body.error === 'string') return body.error;
  } catch {
    // ignore JSON parse error
  }
  return fallback;
}

export interface PortfolioFullData {
  profile: Profile;
  skills: Skill[];
  services: Service[];
  projects: Project[];
  gallery: GalleryItem[];
  socialLinks: SocialLink[];
  settings: WebsiteSettings;
  messages?: ContactMessage[];
}

export interface AuthStatusResponse {
  needsSetup: boolean;
  envConfigured: boolean;
  persistenceMode: 'supabase' | 'local-file' | 'serverless-ephemeral';
}

export const api = {
  // Fetch everything in one fast request
  async getFullPortfolioData(): Promise<PortfolioFullData> {
    try {
      const res = await fetch(`${API_BASE}/portfolio-data`);
      if (!res.ok) throw new Error('Failed to fetch full data');
      return await res.json();
    } catch (e) {
      console.warn('API error, falling back to local dataset:', e);
      return {
        profile: initialProfile,
        skills: initialSkills,
        services: initialServices,
        projects: initialProjects,
        gallery: initialGallery,
        socialLinks: initialSocialLinks,
        settings: initialSettings,
      };
    }
  },

  // Auth Status & Setup
  async getAuthStatus(): Promise<AuthStatusResponse> {
    const res = await fetch(`${API_BASE}/auth/status`);
    if (!res.ok) throw new Error('Failed to check authentication status');
    return res.json();
  },

  async setupAdmin(email: string, password: string): Promise<{ success: boolean; token: string; user: AdminUser }> {
    const res = await fetch(`${API_BASE}/auth/setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      throw new Error(await parseError(res, 'Admin setup failed'));
    }
    const data = await res.json();
    if (data?.token) {
      setAuthToken(data.token);
    }
    return data;
  },

  // Profile
  async getProfile(): Promise<Profile> {
    const res = await fetch(`${API_BASE}/profile`);
    if (!res.ok) throw new Error('Failed to fetch profile');
    return res.json();
  },

  async updateProfile(profile: Partial<Profile>): Promise<Profile> {
    const res = await fetch(`${API_BASE}/profile`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(profile),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update profile'));
    return res.json();
  },

  // Skills
  async getSkills(): Promise<Skill[]> {
    const res = await fetch(`${API_BASE}/skills`, { headers: getHeaders(false) });
    if (!res.ok) throw new Error('Failed to fetch skills');
    return res.json();
  },

  async createSkill(skill: Partial<Skill>): Promise<Skill> {
    const res = await fetch(`${API_BASE}/skills`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(skill),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create skill'));
    return res.json();
  },

  async updateSkill(id: string, skill: Partial<Skill>): Promise<Skill> {
    const res = await fetch(`${API_BASE}/skills/${id}`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(skill),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update skill'));
    return res.json();
  },

  async deleteSkill(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/skills/${id}`, {
      method: 'DELETE',
      headers: getHeaders(false),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete skill'));
    return res.json();
  },

  // Services
  async getServices(): Promise<Service[]> {
    const res = await fetch(`${API_BASE}/services`, { headers: getHeaders(false) });
    if (!res.ok) throw new Error('Failed to fetch services');
    return res.json();
  },

  async createService(service: Partial<Service>): Promise<Service> {
    const res = await fetch(`${API_BASE}/services`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(service),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create service'));
    return res.json();
  },

  async updateService(id: string, service: Partial<Service>): Promise<Service> {
    const res = await fetch(`${API_BASE}/services/${id}`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(service),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update service'));
    return res.json();
  },

  async deleteService(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/services/${id}`, {
      method: 'DELETE',
      headers: getHeaders(false),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete service'));
    return res.json();
  },

  // Projects
  async getProjects(admin = false): Promise<Project[]> {
    const res = await fetch(`${API_BASE}/projects?admin=${admin}`, { headers: getHeaders(false) });
    if (!res.ok) throw new Error('Failed to fetch projects');
    return res.json();
  },

  async createProject(project: Partial<Project>): Promise<Project> {
    const res = await fetch(`${API_BASE}/projects`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(project),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create project'));
    return res.json();
  },

  async updateProject(id: string, project: Partial<Project>): Promise<Project> {
    const res = await fetch(`${API_BASE}/projects/${id}`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(project),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update project'));
    return res.json();
  },

  async deleteProject(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/projects/${id}`, {
      method: 'DELETE',
      headers: getHeaders(false),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete project'));
    return res.json();
  },

  // Photography Gallery
  async getGallery(admin = false): Promise<GalleryItem[]> {
    const res = await fetch(`${API_BASE}/gallery?admin=${admin}`, { headers: getHeaders(false) });
    if (!res.ok) throw new Error('Failed to fetch gallery');
    return res.json();
  },

  async createGalleryItem(item: Partial<GalleryItem>): Promise<GalleryItem> {
    const res = await fetch(`${API_BASE}/gallery`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(item),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to create gallery item'));
    return res.json();
  },

  async updateGalleryItem(id: string, item: Partial<GalleryItem>): Promise<GalleryItem> {
    const res = await fetch(`${API_BASE}/gallery/${id}`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(item),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update gallery item'));
    return res.json();
  },

  async deleteGalleryItem(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/gallery/${id}`, {
      method: 'DELETE',
      headers: getHeaders(false),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete gallery item'));
    return res.json();
  },

  async extractStockPreview(url: string): Promise<{
    success: boolean;
    imageUrl: string;
    title: string;
    description: string;
    stockPlatform: string;
    category: PhotoCategory;
    externalUrl: string;
    location: string;
    tags: string[];
  }> {
    const res = await fetch(`${API_BASE}/gallery/extract-stock-preview`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify({ url }),
    });
    if (!res.ok) {
      throw new Error(await parseError(res, 'Failed to extract stock photo preview'));
    }
    return res.json();
  },

  // Cloudinary Upload
  async uploadToCloudinary(fileBase64: string, folder = 'unni_portfolio', tags: string[] = ['portfolio']): Promise<{
    public_id: string;
    secure_url: string;
    width: number;
    height: number;
    format: string;
    isDirectCloudinary?: boolean;
    message?: string;
  }> {
    const res = await fetch(`${API_BASE}/cloudinary/upload`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify({ fileBase64, folder, tags }),
    });
    if (!res.ok) {
      throw new Error(await parseError(res, 'Upload failed'));
    }
    return res.json();
  },

  // Contact Messages
  async sendMessage(data: { name: string; email: string; phone?: string; service: string; message: string }): Promise<{ success: boolean; message: ContactMessage }> {
    const res = await fetch(`${API_BASE}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to send message'));
    return res.json();
  },

  async getMessages(): Promise<ContactMessage[]> {
    const res = await fetch(`${API_BASE}/messages`, { headers: getHeaders(false) });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to fetch messages'));
    return res.json();
  },

  async markMessageRead(id: string, read = true): Promise<ContactMessage> {
    const res = await fetch(`${API_BASE}/messages/${id}/read`, {
      method: 'PATCH',
      headers: getHeaders(true),
      body: JSON.stringify({ read }),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to mark message'));
    return res.json();
  },

  async deleteMessage(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/messages/${id}`, {
      method: 'DELETE',
      headers: getHeaders(false),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to delete message'));
    return res.json();
  },

  // Social Links
  async getSocialLinks(): Promise<SocialLink[]> {
    const res = await fetch(`${API_BASE}/social-links`, { headers: getHeaders(false) });
    if (!res.ok) throw new Error('Failed to fetch social links');
    return res.json();
  },

  async updateSocialLinks(links: SocialLink[]): Promise<SocialLink[]> {
    const res = await fetch(`${API_BASE}/social-links`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(links),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update social links'));
    return res.json();
  },

  async createSocialLink(link: Partial<SocialLink>): Promise<SocialLink> {
    const current = await this.getSocialLinks();
    const newLink: SocialLink = {
      id: `social-${Date.now()}`,
      platform: (link.platform as any) || 'Other',
      url: link.url || '',
      username: link.username || '',
      iconName: link.iconName || 'Share2',
      active: link.active !== false,
      displayOrder: link.displayOrder || current.length + 1,
    };
    const updated = [...current, newLink];
    await this.updateSocialLinks(updated);
    return newLink;
  },

  async updateSocialLink(id: string, link: Partial<SocialLink>): Promise<SocialLink> {
    const current = await this.getSocialLinks();
    let updatedItem: SocialLink | undefined;
    const updated = current.map(item => {
      if (item.id === id) {
        updatedItem = { ...item, ...link };
        return updatedItem;
      }
      return item;
    });
    await this.updateSocialLinks(updated);
    return updatedItem || (link as SocialLink);
  },

  async deleteSocialLink(id: string): Promise<{ success: boolean }> {
    const current = await this.getSocialLinks();
    const filtered = current.filter(item => item.id !== id);
    await this.updateSocialLinks(filtered);
    return { success: true };
  },

  // Aliases for convenience
  getFullState(): Promise<PortfolioFullData> {
    return this.getFullPortfolioData();
  },

  resetDatabase(): Promise<{ success: boolean; message: string }> {
    return this.resetToSeedData();
  },

  markMessageAsRead(id: string, read = true): Promise<ContactMessage> {
    return this.markMessageRead(id, read);
  },

  // Settings
  async getSettings(): Promise<WebsiteSettings> {
    const res = await fetch(`${API_BASE}/settings`, { headers: getHeaders(false) });
    if (!res.ok) throw new Error('Failed to fetch settings');
    return res.json();
  },

  async updateSettings(settings: Partial<WebsiteSettings>): Promise<WebsiteSettings> {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(settings),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to update settings'));
    return res.json();
  },

  // Auth
  async login(email: string, password: string): Promise<{ success: boolean; token: string; user: AdminUser }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      throw new Error(await parseError(res, 'Invalid credentials'));
    }
    const data = await res.json();
    if (data?.token) {
      setAuthToken(data.token);
    }
    return data;
  },

  async resetToSeedData(): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/reset-seed-data`, {
      method: 'POST',
      headers: getHeaders(false),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Failed to reset database'));
    return res.json();
  }
};
