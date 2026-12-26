import 'server-only';
import seed from '@/content/seed.json';
import type { Items, Kind, Learning, SkillGroup } from './schema';

type Row = { id: string; slug: string; published: boolean; data: Record<string, unknown> };

// Published content for the public pages. The answer is cached until something is saved in the admin,
// so visitors never wait for the database, and the site stays up if the database is asleep.
// Before Supabase is connected, the content that ships with the code is used.
export async function getContent<K extends Kind>(kind: K): Promise<Items[K]> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    return seed[kind].filter((x) => x.show).map((x) => ({ ...x, id: x.slug })) as unknown as Items[K];
  }
  const res = await fetch(`${url}/rest/v1/items?select=id,slug,published,data&kind=eq.${kind}&published=is.true&order=position.asc`, {
    headers: { apikey: key },
    next: { tags: ['content'], revalidate: 86400 },
    signal: AbortSignal.timeout(10000),
  });
  // An error keeps the last good page online instead of replacing it with an empty one.
  if (!res.ok) throw new Error(`Could not load ${kind} (${res.status})`);
  const rows = (await res.json()) as Row[];
  return rows.map((r) => ({ ...r.data, id: r.id, slug: r.slug, show: r.published })) as unknown as Items[K];
}

export async function getSkills() {
  const all = await getContent('skills');
  return {
    groups: all.filter((g): g is SkillGroup => !g.learn),
    learning: all.find((g): g is Learning => g.learn) ?? null,
  };
}
