import type { CookieOptionsWithName } from '@supabase/ssr';

// The session cookie is out of reach of scripts and is only sent to the admin address.
export function sessionCookie(): CookieOptionsWithName {
  return { name: 'session', httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: `/${process.env.ADMIN_PATH}`, maxAge: 60 * 60 * 24 * 7 };
}
