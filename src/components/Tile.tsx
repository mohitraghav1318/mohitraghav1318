import { GREEN, type Project } from '@/lib/schema';
import { Img } from './Img';

// A project's screenshot on its own colour. Without a screenshot, its name is set in type.
export function Tile({ project: p, eager }: { project: Pick<Project, 'name' | 'slug' | 'img' | 'cutout' | 'ground'>; eager?: boolean }) {
  // these turn a lighter green on hover, because they are already dark green
  const dark = p.ground === GREEN || p.slug === 'developer-portfolio';
  return (
    <span className={dark ? 'frame dark' : 'frame'} style={{ background: p.ground }}>
      {!p.img ? <span className="big lift words" style={{ color: p.ground === GREEN ? '#F5F5F5' : '#0B302D' }}>{p.name}</span>
        : <span className={p.cutout ? 'cutout lift' : 'paper lift'}><Img pic={p.img} alt="" sizes={p.cutout ? '360px' : '(max-width: 820px) 80vw, 46vw'} eager={eager} /></span>}
    </span>
  );
}
