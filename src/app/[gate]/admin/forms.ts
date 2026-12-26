import { GROUPS, type Kind } from '@/lib/schema';

export type FieldType = 'heading' | 'text' | 'area' | 'check' | 'image' | 'colour' | 'choice' | 'parts' | 'shots';
export type Field = { key: string; label: string; type: FieldType; hint?: string; add?: string; options?: readonly string[] };
const f = (key: string, label: string, type: FieldType, hint?: string, add?: string): Field => ({ key, label, type, hint, add });

export const forms: Record<Kind | 'learning', Field[]> = {
  projects: [
    f('name', 'Name', 'text'), { key: 'group', label: 'Kind of project', type: 'choice', options: GROUPS, hint: 'The section it appears under on Projects.' }, f('text', 'One sentence about it', 'area'), f('stack', 'Made with', 'text', 'Separate with commas. The filters on Projects use these.'),
    f('live', 'Live site', 'text', 'Leave empty to hide the link.'), f('code', 'Code', 'text', 'Leave empty to hide the link.'),
    f('img', 'Screenshot', 'image', 'JPG, PNG or WebP, up to 4 MB. Without one, the name is shown in large type.'), f('cutout', 'Cut-out picture, shown without a frame', 'check'), f('ground', 'Background colour', 'colour'),
    f('', 'Case study', 'heading'), f('overview', 'Overview', 'area', 'Leave empty to use the sentence above.'),
    f('shots', 'More screenshots', 'shots', 'The case study shows a button for each one.'), f('imgName', 'Button name for the main screenshot', 'text', 'Only used when there are more screenshots.'),
    f('built', 'What I built', 'parts', undefined, 'Add a part'), f('solved', 'Problems I solved', 'parts', undefined, 'Add a problem'),
    f('', 'Where it shows', 'heading'), f('show', 'Show on the site', 'check'), f('home', 'Show in Selected work on Home', 'check'),
  ],
  experience: [
    f('name', 'Name', 'text'), f('short', 'Short name', 'text', 'Used on the timeline.'), f('role', 'Role', 'text'),
    f('start', 'Started', 'text', 'Month and year, for example August 2026.'), f('end', 'Ended', 'text', 'Leave empty if you are still there.'),
    f('text', 'One sentence about it', 'area'), f('brief', 'Shorter version for Home', 'area', 'Leave empty to use the sentence above.'), f('did', 'What I built', 'area', 'One per line.'),
    f('stack', 'Made with', 'text', 'Shown under the role. Separate with commas.'), f('used', 'Skills used', 'area', 'Separate with commas. The filter on Skills uses these.'),
    f('img', 'Picture', 'image', 'JPG, PNG or WebP, up to 4 MB.'), f('num', 'Large number', 'text', 'Shown when there is no picture.'), f('numLabel', 'Words under the number', 'text'), f('ground', 'Background colour', 'colour'),
    f('study', 'This is where I study', 'check', 'Shown last, without a picture.'), f('show', 'Show on the site', 'check'),
  ],
  skills: [f('name', 'Group name', 'text'), f('note', 'Short note', 'text'), f('items', 'Skills', 'area', 'One per line, strongest first.'), f('large', 'Show in larger type', 'check'), f('show', 'Show on the site', 'check')],
  learning: [f('name', 'Heading', 'text'), f('parts', 'Topics', 'parts', undefined, 'Add a topic'), f('show', 'Show on the site', 'check')],
};

export const blank: Record<Kind, Record<string, unknown>> = {
  projects: { name: 'New project', group: 'Personal', text: '', stack: '', live: '', code: '', img: null, imgName: '', cutout: false, ground: '#A9BBD6', overview: '', shots: [], built: [], solved: [], home: false, show: false },
  experience: { name: 'New role', short: '', role: '', start: '', end: '', text: '', brief: '', did: '', stack: '', used: '', img: null, num: '', numLabel: '', ground: '#A9BBD6', study: false, show: false },
  skills: { learn: false, name: 'New group', note: '', items: '', large: false, show: false },
};
export const words: Record<Kind, { title: string; one: string; many: string }> = {
  projects: { title: 'Projects', one: 'project', many: 'projects' },
  experience: { title: 'Experience', one: 'role', many: 'roles' },
  skills: { title: 'Skills', one: 'group', many: 'groups' },
};
