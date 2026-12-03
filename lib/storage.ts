import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { createHmac, timingSafeEqual } from 'node:crypto';

const ROOT = process.env.KP_DATA_DIR ?? join(process.cwd(), '.data');
const SECRET = process.env.KP_SECRET ?? 'dev-only-secret-change-me';

export async function put(rel: string, data: Uint8Array) {
  if (!rel || rel.includes('..') || rel.includes('\\') || rel.includes('\0')) {
    throw new Error('Geçersiz dosya yolu.');
  }
  const abs = join(ROOT, 'files', rel);
  await mkdir(dirname(abs), { recursive: true });
  await writeFile(abs, data);
  return rel;
}

export const get = (rel: string) => readFile(join(ROOT, 'files', rel));

/** Kısa ömürlü imzalı bağlantı: dosyalar web kökünde değil, yalnızca token ile açılır. */
export function signedUrl(rel: string, ttlSec = 120) {
  const exp = Date.now() + ttlSec * 1000;
  const sig = createHmac('sha256', SECRET).update(`${rel}.${exp}`).digest('base64url');
  return `/api/files?p=${encodeURIComponent(rel)}&e=${exp}&s=${sig}`;
}

export function verify(rel: string, exp: number, sig: string) {
  if (!rel || rel.includes('..') || rel.includes('\\') || rel.includes('\0')) return false;
  if (!Number.isFinite(exp) || exp <= 0 || Date.now() > exp) return false;
  const expected = createHmac('sha256', SECRET).update(`${rel}.${exp}`).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
