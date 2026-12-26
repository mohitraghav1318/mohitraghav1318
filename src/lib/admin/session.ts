import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies, headers } from 'next/headers';
import { cache } from 'react';
import { sessionCookie } from './cookies';

// Acts as the signed-in person, so the database rules apply to everything it does.
export async function db() {
  const store = await cookies();
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    cookieOptions: sessionCookie(),
    cookies: {
      getAll: () => store.getAll(),
      setAll: (all) => {
        try { all.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* pages cannot set cookies; proxy.ts refreshes the session */ }
      },
    },
  });
}

// Bypasses the database rules. Used only for the sign-in limit.
function server() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function allowed(key: string, max: number, minutes = 15) {
  const { data, error } = await server().rpc('register_try', { p_key: key, p_max: max, p_minutes: minutes });
  // if the limit cannot be checked, the answer is no
  return !error && data === true;
}
export async function forget(...keys: string[]) {
  await server().rpc('clear_tries', { p_keys: keys });
}
export async function visitor() {
  const h = await headers();
  // Vercel sets this header itself, so a visitor cannot fake it
  return h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown';
}

export type Step = { step: 'password' } | { step: 'setup' } | { step: 'code' } | { step: 'denied' } | { step: 'in'; userId: string };

// Asks Supabase who this is on every page load and every save.
export const whereAmI = cache(async (): Promise<Step> => {
  const supabase = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { step: 'password' };
  const { data: level } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (level?.currentLevel !== 'aal2') {
    return { step: user.factors?.some((f) => f.factor_type === 'totp' && f.status === 'verified') ? 'code' : 'setup' };
  }
  const { data: admin } = await supabase.rpc('is_admin');
  return admin === true ? { step: 'in', userId: user.id } : { step: 'denied' };
});
