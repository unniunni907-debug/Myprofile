import path from 'path';
import fs from 'fs';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  initialProfile,
  initialSkills,
  initialServices,
  initialProjects,
  initialGallery,
  initialSocialLinks,
  initialSettings,
} from '../src/data/initialData';

export const isServerlessRuntime = Boolean(
  process.env.NETLIFY === 'true' ||
  process.env.NETLIFY ||
  process.env.AWS_LAMBDA_FUNCTION_NAME ||
  process.env.LAMBDA_TASK_ROOT
);

// Use /tmp in serverless (read-only bundle dir), or local ./data folder in Node server mode
const DB_DIR = isServerlessRuntime ? '/tmp' : path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, isServerlessRuntime ? 'unni-portfolio-db.json' : 'portfolio-db.json');

export interface AdminCredentialRecord {
  email: string;
  salt: string;
  passwordHash: string;
  updatedAt: string;
}

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  service: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface PortfolioDB {
  profile: typeof initialProfile;
  skills: typeof initialSkills;
  services: typeof initialServices;
  projects: typeof initialProjects;
  gallery: typeof initialGallery;
  socialLinks: typeof initialSocialLinks;
  settings: typeof initialSettings;
  messages: ContactMessageRecord[];
  adminCredential?: AdminCredentialRecord;
}

const SUPABASE_TABLE = 'portfolio_store';
const SUPABASE_ROW_ID = 'main';

export function createSeedDatabase(): PortfolioDB {
  return {
    profile: { ...initialProfile },
    skills: [...initialSkills],
    services: [...initialServices],
    projects: [...initialProjects],
    gallery: [...initialGallery],
    socialLinks: [...initialSocialLinks],
    settings: { ...initialSettings },
    messages: [
      {
        id: 'msg-seed-1',
        name: 'Sarah Al-Khalifa',
        email: 'sarah.k@example.com',
        phone: '+973 3999 1234',
        service: 'Professional Photography',
        message: 'Hello Unni, we are planning our wedding in Manama next month and love your Bahrain lighting style. Can we discuss dates and packages?',
        read: false,
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
      },
      {
        id: 'msg-seed-2',
        name: 'Rashid Al-Doseri',
        email: 'rashid@auramedia.bh',
        phone: '+973 3655 4321',
        service: 'Branding & Visual Identity',
        message: 'Hi Unni, we need a complete brand identity and social media design kit for our new boutique cafe in Adliya.',
        read: true,
        createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
      },
    ],
  };
}

let cachedDb: PortfolioDB | null = null;
let lastSupabaseSyncAt = 0;

export function getSupabaseClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY)?.trim();
  if (url && key) {
    return createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return null;
}

export function getPersistenceMode(): 'supabase' | 'local-file' | 'serverless-ephemeral' {
  if (getSupabaseClient()) return 'supabase';
  return isServerlessRuntime ? 'serverless-ephemeral' : 'local-file';
}

function readLocalFileDb(): PortfolioDB | null {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as PortfolioDB;
      if (parsed && parsed.profile && parsed.settings) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Unable to read local DB file, falling back:', err);
  }
  return null;
}

function writeLocalFileDb(db: PortfolioDB): void {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Skipping local file persistence (ephemeral/read-only environment):', err);
  }
}

export async function getDatabase(): Promise<PortfolioDB> {
  const supabase = getSupabaseClient();
  const now = Date.now();

  // In serverless environments with Supabase configured, refresh occasionally so instances stay in sync
  const shouldFetchSupabase = Boolean(
    supabase && (!cachedDb || (isServerlessRuntime && now - lastSupabaseSyncAt > 4000))
  );

  if (shouldFetchSupabase && supabase) {
    try {
      const { data, error } = await supabase
        .from(SUPABASE_TABLE)
        .select('data')
        .eq('id', SUPABASE_ROW_ID)
        .maybeSingle();

      if (!error && data?.data) {
        cachedDb = data.data as PortfolioDB;
        lastSupabaseSyncAt = now;
        writeLocalFileDb(cachedDb);
        return cachedDb;
      }

      if (!error && !data) {
        // Seed initial data into Supabase if row does not exist yet
        const seed = readLocalFileDb() || createSeedDatabase();
        cachedDb = seed;
        lastSupabaseSyncAt = now;
        await supabase
          .from(SUPABASE_TABLE)
          .upsert({ id: SUPABASE_ROW_ID, data: seed, updated_at: new Date().toISOString() });
        writeLocalFileDb(seed);
        return cachedDb;
      }

      if (error) {
        console.warn('Supabase read fallback to file/seed:', error.message);
      }
    } catch (err) {
      console.warn('Supabase connection error, falling back:', err);
    }
  }

  if (cachedDb) {
    return cachedDb;
  }

  const fromFile = readLocalFileDb();
  if (fromFile) {
    cachedDb = fromFile;
    return cachedDb;
  }

  const seeded = createSeedDatabase();
  cachedDb = seeded;
  writeLocalFileDb(seeded);
  return cachedDb;
}

export async function saveDatabase(db: PortfolioDB): Promise<void> {
  cachedDb = db;
  writeLocalFileDb(db);

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { error } = await supabase
        .from(SUPABASE_TABLE)
        .upsert({
          id: SUPABASE_ROW_ID,
          data: db,
          updated_at: new Date().toISOString(),
        });
      if (error) {
        console.warn('Supabase save warning:', error.message);
      } else {
        lastSupabaseSyncAt = Date.now();
      }
    } catch (err) {
      console.warn('Supabase save failed (continuing with local/memory cache):', err);
    }
  }
}

export function sanitizeSettingsForPublic(settings: PortfolioDB['settings']) {
  const { supabaseAnonKey: _ignoredKey, ...safeSettings } = settings as PortfolioDB['settings'] & {
    supabaseAnonKey?: string;
  };
  return safeSettings;
}
