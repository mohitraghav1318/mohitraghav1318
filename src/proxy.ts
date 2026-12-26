import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { sessionCookie } from '@/lib/admin/cookies';

// Runs only for /<something>/admin. Keeps the session fresh and stops the page being cached, indexed or leaked in links.
// It does not decide who may enter: the page and every action check that themselves.
export async function proxy(request: NextRequest) {
  const { ADMIN_PATH: gate, SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = process.env;
  let response = NextResponse.next({ request });
  if (!gate || request.nextUrl.pathname !== `/${gate}/admin`) return response;
  if (url && key) {
    const supabase = createServerClient(url, key, {
      cookieOptions: sessionCookie(),
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (all) => {
          all.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          all.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    await supabase.auth.getUser();
  }
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  response.headers.set('Referrer-Policy', 'no-referrer');
  return response;
}

export const config = { matcher: '/:gate/admin' };
