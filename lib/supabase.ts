import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

/**
 * .env.local doldurulmamışsa veya placeholder bırakılmışsa sessizce `undefined`
 * yerine anlaşılır bir hata fırlatır. (Rastgele `supabaseUrl is required.` yerine.)
 */
const PLACEHOLDER_RE = /xxxx|\.{3}/i;

function requireEnv(name: string): string {
  const value = (process.env[name] ?? '').trim();
  if (!value || PLACEHOLDER_RE.test(value)) {
    throw new Error(
      `"${name}" tanımlı değil veya placeholder değerde. ` +
        '.env.local dosyasını .env.local.example üzerinden gerçek Supabase değerleriyle doldur.',
    );
  }
  return value;
}

export async function sbServer() {
  const store = await cookies();
  return createServerClient(
    requireEnv('NEXT_PUBLIC_SUPABASE_URL'),
    requireEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY'),
    {
      cookies: {
        get: (n: string) => store.get(n)?.value,
        set: (n: string, v: string, o: CookieOptions) => { try { store.set(n, v, o); } catch {} },
        remove: (n: string, o: CookieOptions) => { try { store.set(n, '', o); } catch {} },
      },
    },
  );
}

// Yalnızca sunucuda: filigran üretimi ve signed URL için servis anahtarı.
export const sbAdmin = () =>
  createClient(requireEnv('NEXT_PUBLIC_SUPABASE_URL'), requireEnv('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false },
  });

