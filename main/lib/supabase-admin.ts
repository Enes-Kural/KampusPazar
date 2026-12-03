import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const PLACEHOLDER_RE = /xxxx|\.{3}/i;
let client: SupabaseClient | undefined;

function requireEnv(name: string): string {
  const value = (process.env[name] ?? '').trim();
  if (!value || PLACEHOLDER_RE.test(value)) {
    throw new Error(`"${name}" Supabase ortam değişkeni tanımlı değil veya placeholder değerde.`);
  }
  return value;
}

/** Sunucu tarafı yönetici istemcisi; servis anahtarı istemci koduna taşınmamalıdır. */
export function sbAdmin(): SupabaseClient {
  if (!client) {
    client = createClient(
      requireEnv('NEXT_PUBLIC_SUPABASE_URL'),
      requireEnv('SUPABASE_SERVICE_ROLE_KEY'),
      { auth: { persistSession: false } },
    );
  }
  return client;
}
