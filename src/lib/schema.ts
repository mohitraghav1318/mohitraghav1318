import { z } from 'zod';
import { parseMonth } from './dates';

// The one definition of what a project, role or skill group contains.
// The admin form uses it for instant feedback and the server checks it again before saving.

export const COLOURS = [
  { name: 'Pink', hex: '#E9A9B4' }, { name: 'Blue', hex: '#A9BBD6' }, { name: 'Sage', hex: '#A8B79A' },
  { name: 'Mint', hex: '#A5CDBB' }, { name: 'Teal', hex: '#9FC6CE' }, { name: 'Lilac', hex: '#C3BCE0' },
  { name: 'Coral', hex: '#E0A69D' }, { name: 'Slate', hex: '#A3B4D8' }, { name: 'Sky', hex: '#A6C3D3' },
  { name: 'Leaf', hex: '#B9CBB0' }, { name: 'Yellow', hex: '#E3CF62' }, { name: 'Green', hex: '#0B3F3B' },
] as const;
export const GREEN = '#0B3F3B';
// The sections on the Projects page, in the order they appear.
export const GROUPS = ['Personal', 'Freelance', 'Society'] as const;

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`);
const name = text(80).min(1, 'Add a name.');
const colour = z.enum(COLOURS.map((c) => c.hex) as [string, ...string[]]);
const link = text(300).refine((v) => v === '' || isHttps(v), 'Use a full link that starts with https://');
const image = z.object({
  src: z.string().max(400).refine(isOwnImage, 'Upload the picture again.'),
  w: z.number().int().positive().max(20000),
  h: z.number().int().positive().max(20000),
});
const parts = z.array(z.object({ title: text(120).min(1, 'Every part needs a title.'), text: text(600) })).max(12);

function isHttps(v: string) {
  try {
    const u = new URL(v);
    return u.protocol === 'https:' && u.hostname.includes('.') && !u.username && !u.password;
  } catch {
    return false;
  }
}
// Only pictures from this site or from Cloudinary, never an address from somewhere else.
function isOwnImage(v: string) {
  return /^\/images\/[a-z0-9/_-]+\.webp$/.test(v) || /^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/[\w./-]+$/.test(v);
}

const project = z.object({
  show: z.boolean(), name, group: z.enum(GROUPS), text: text(240), stack: text(300), live: link, code: link,
  img: image.nullable(), imgName: text(40), cutout: z.boolean(), ground: colour,
  overview: text(1200),
  shots: z.array(z.object({ name: text(40).min(1, 'Every screenshot needs a button name.'), img: image })).max(8),
  built: parts, solved: parts, home: z.boolean(),
}).refine((p) => !p.show || p.text !== '', { path: ['text'], message: 'Add a sentence before showing it on the site.' });

const role = z.object({
  show: z.boolean(), name, short: text(24), role: text(80),
  start: text(20).refine((v) => v === '' || parseMonth(v) !== null, 'Write it like August 2026.'),
  end: text(20).refine((v) => v === '' || parseMonth(v) !== null, 'Write it like August 2026.'),
  text: text(400), brief: text(300), did: text(800), stack: text(300), used: text(400),
  img: image.nullable(), num: text(8), numLabel: text(40), ground: colour, study: z.boolean(),
})
  .refine((r) => !r.show || r.start !== '', { path: ['start'], message: 'Add a start date before showing it on the site.' })
  .refine((r) => !r.start || !r.end || (parseMonth(r.end, true) ?? 0) >= (parseMonth(r.start) ?? 0), { path: ['end'], message: 'The end is before the start.' });

const group = z.object({ show: z.boolean(), learn: z.literal(false), name, note: text(120), items: text(1000), large: z.boolean() });
const learning = z.object({ show: z.boolean(), learn: z.literal(true), name, parts });

export const schemas = { projects: project, experience: role, skills: z.discriminatedUnion('learn', [group, learning]) };

export type Kind = keyof typeof schemas;
export type Picture = z.infer<typeof image>;
export type Part = { title: string; text: string };
type Saved = { id: string; slug: string };
export type Project = z.infer<typeof project> & Saved;
export type Role = z.infer<typeof role> & Saved;
export type SkillGroup = z.infer<typeof group> & Saved;
export type Learning = z.infer<typeof learning> & Saved;
export type Items = { projects: Project[]; experience: Role[]; skills: (SkillGroup | Learning)[] };

export const KINDS = Object.keys(schemas) as Kind[];
export const list = (v: string) => v.split(',').map((x) => x.trim()).filter(Boolean);
export const lines = (v: string) => v.split('\n').map((x) => x.trim()).filter(Boolean);
export const slugify = (v: string) => v.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'item';
