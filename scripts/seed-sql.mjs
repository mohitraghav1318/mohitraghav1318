// Builds supabase/1-setup.sql from schema.sql and the starting content in src/content/seed.json.
// Run: npm run seed
import { readFile, writeFile } from 'node:fs/promises';

const read = (p) => readFile(new URL(`../${p}`, import.meta.url), 'utf8');
const seed = JSON.parse(await read('src/content/seed.json'));
const quote = (v) => `'${v.replaceAll("'", "''")}'`;
const rows = Object.entries(seed).flatMap(([kind, items]) =>
  items.map(({ slug, show, ...data }, i) => `  (${quote(kind)}, ${quote(slug)}, ${i + 1}, ${show}, ${quote(JSON.stringify(data))}::jsonb)`));
const sql = `${await read('supabase/schema.sql')}
-- The starting content. Items that already exist are left as they are.
insert into public.items (kind, slug, position, published, data) values
${rows.join(',\n')}
on conflict (kind, slug) do nothing;

select kind, count(*) from public.items group by kind order by kind;
`;
await writeFile(new URL('../supabase/1-setup.sql', import.meta.url), sql);
console.log(`supabase/1-setup.sql: ${rows.length} items`);
