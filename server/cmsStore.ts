import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  CmsDatabase,
  DEFAULT_SEO_PAGES,
  LeadRecord,
  PageSeoRecord,
} from '../shared/seoTypes.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'oz-cms.json');

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

export function normalizeSlug(rawSlug: string): string {
  const cleaned = rawSlug.trim().split('?')[0].split('#')[0];
  if (!cleaned || cleaned === '/') return '/';
  const withLeading = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  return withLeading.length > 1 && withLeading.endsWith('/')
    ? withLeading.slice(0, -1)
    : withLeading;
}

export function isSafeHttpOrRelativeUrl(urlValue: string): boolean {
  const trimmed = urlValue.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadCmsDb(): CmsDatabase {
  ensureDataDir();
  if (!fs.existsSync(DB_FILE)) {
    const initial: CmsDatabase = {
      admin: null,
      pages: DEFAULT_SEO_PAGES,
      leads: [],
    };
    saveCmsDb(initial);
    return initial;
  }

  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<CmsDatabase>;
    const existingPages = Array.isArray(parsed.pages) ? parsed.pages : [];
    const mergedPages = [...existingPages];

    // Ensure every default core route exists if missing
    for (const def of DEFAULT_SEO_PAGES) {
      if (!mergedPages.some((p) => normalizeSlug(p.slug) === normalizeSlug(def.slug))) {
        mergedPages.push(def);
      }
    }

    return {
      admin: parsed.admin ?? null,
      pages: mergedPages,
      leads: Array.isArray(parsed.leads) ? parsed.leads : [],
    };
  } catch {
    const fallback: CmsDatabase = {
      admin: null,
      pages: DEFAULT_SEO_PAGES,
      leads: [],
    };
    saveCmsDb(fallback);
    return fallback;
  }
}

export function saveCmsDb(db: CmsDatabase): void {
  ensureDataDir();
  const tempPath = `${DB_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tempPath, DB_FILE);
}

export function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE ?? '').trim();
}

export function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

export function verifyPasswordHash(password: string, salt: string, storedHash: string): boolean {
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(storedHash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

export function verifyEnvPasscode(input: string): boolean {
  const envPass = getEnvPasscode();
  if (!envPass) return false;
  const a = Buffer.from(input);
  const b = Buffer.from(envPass);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function issueAdminToken(): string {
  const payload = JSON.stringify({
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 1000 * 60 * 60 * 12,
  });
  const payloadB64 = Buffer.from(payload).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('base64url');
  return `${payloadB64}.${sig}`;
}

export function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');

  const a = Buffer.from(sigB64);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export function getPageBySlug(db: CmsDatabase, rawSlug: string): PageSeoRecord | undefined {
  const target = normalizeSlug(rawSlug);
  return db.pages.find((p) => normalizeSlug(p.slug) === target);
}

export function appendLead(lead: Omit<LeadRecord, 'id' | 'createdAt'>): LeadRecord {
  const db = loadCmsDb();
  const created: LeadRecord = {
    ...lead,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  db.leads = [created, ...db.leads].slice(0, 250);
  saveCmsDb(db);
  return created;
}
