import { mkdir, writeFile, readFile, unlink } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { sbAdmin } from './supabase-admin.ts';
import { appSecret } from './secret.ts';

const ROOT = process.env.KP_DATA_DIR ?? join(process.cwd(), '..', '.data');

function isSafePath(rel: string): boolean {
  return Boolean(rel) && !rel.includes('..') && !rel.includes('\\') && !rel.includes('\0');
}

function isNotFound(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  if ('code' in error && (error.code === 'ENOENT' || error.code === 404 || error.code === '404')) return true;
  return 'statusCode' in error && error.statusCode === '404';
}

function assertSafePath(rel: string): void {
  if (!isSafePath(rel)) throw new Error('Geçersiz dosya yolu.');
}

function supabaseBucket() {
  const bucketName = process.env.SUPABASE_STORAGE_BUCKET?.trim();
  if (!bucketName) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('SUPABASE_STORAGE_BUCKET yapılandırılmamış.');
    }
    return null;
  }
  return sbAdmin().storage.from(bucketName);
}

function localFilePath(rel: string): string {
  assertSafePath(rel);
  return join(ROOT, 'files', rel);
}

export async function put(rel: string, data: Uint8Array): Promise<string> {
  assertSafePath(rel);
  const bucket = supabaseBucket();
  if (bucket) {
    const { error } = await bucket.upload(rel, Buffer.from(data), {
      contentType: 'application/pdf',
      cacheControl: '0',
      upsert: true,
    });
    if (error) throw error;
    return rel;
  }

  const abs = localFilePath(rel);
  await mkdir(dirname(abs), { recursive: true });
  await writeFile(abs, data);
  return rel;
}

export async function get(rel: string): Promise<Buffer | null> {
  assertSafePath(rel);
  const bucket = supabaseBucket();
  if (bucket) {
    const { data, error } = await bucket.download(rel);
    if (error) {
      if (!isNotFound(error)) throw error;
    } else {
      return Buffer.from(await data.arrayBuffer());
    }
  }

  try {
    return await readFile(localFilePath(rel));
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
}

export async function remove(rel: string): Promise<void> {
  assertSafePath(rel);
  const bucket = supabaseBucket();
  if (bucket) {
    const { error } = await bucket.remove([rel]);
    if (error && !isNotFound(error)) throw error;
  }

  try {
    await unlink(localFilePath(rel));
  } catch (error) {
    if (!isNotFound(error)) throw error;
  }
}

/** Kısa ömürlü imzalı bağlantı: dosyalar web kökünde değil, yalnızca token ile açılır. */
export function signedUrl(rel: string, ttlSec = 120) {
  const exp = Date.now() + ttlSec * 1000;
  const sig = createHmac('sha256', appSecret()).update(`${rel}.${exp}`).digest('base64url');
  return `/api/files?p=${encodeURIComponent(rel)}&e=${exp}&s=${sig}`;
}

export function verify(rel: string, exp: number, sig: string) {
  if (!isSafePath(rel)) return false;
  if (!Number.isFinite(exp) || exp <= 0 || Date.now() > exp) return false;
  const expected = createHmac('sha256', appSecret()).update(`${rel}.${exp}`).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
