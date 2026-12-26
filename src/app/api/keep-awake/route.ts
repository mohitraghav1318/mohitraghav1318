import { KINDS } from '@/lib/schema';

// Free Supabase projects pause after a quiet week. Vercel calls this once a day (see vercel.json).
export async function GET(request: Request) {
  const { CRON_SECRET: secret, SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = process.env;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) return new Response('Not found', { status: 404 });
  if (!url || !key) return Response.json({ awake: false }, { status: 503 });
  const answers = await Promise.all(KINDS.map((k) => fetch(`${url}/rest/v1/items?select=id&kind=eq.${k}`, { headers: { apikey: key }, cache: 'no-store' }).then((r) => r.ok, () => false)));
  const awake = answers.every(Boolean);
  return Response.json({ awake }, { status: awake ? 200 : 503 });
}
