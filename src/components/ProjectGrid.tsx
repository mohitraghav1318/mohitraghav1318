'use client';
import { useState, type CSSProperties } from 'react';
import { list, type Project } from '@/lib/schema';
import { Go } from './Go';
import { Img } from './Img';

// Technologies worth filtering by. Only the ones a project uses are shown, most used first.
const MAIN = ['React', 'Node.js', 'Firebase', 'MongoDB', 'Next.js', 'Python', 'TypeScript', 'Django', 'PostgreSQL', 'Supabase'];

function Card({ p, i }: { p: Project; i: number }) {
  return (
    <article className="pcard" style={{ '--k': i } as CSSProperties}>
      <Go href={`/projects/${p.slug}`} className="shot" tabIndex={-1} aria-hidden="true">
        {p.img ? <Img pic={p.img} alt="" sizes="(max-width: 800px) 92vw, 56vw" cover position="left top" eager={i === 0} /> : <span className="noshot">{p.name}</span>}
        <span className="arrow"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8"><path d="M6 18 18 6M8 6h10v10" /></svg></span>
      </Go>
      <div className="ptext">
        <h3>{p.name}</h3>
        <p>{p.text}</p>
        {p.stack && <p className="stack">{p.stack}</p>}
        <div className="links">
          <Go href={`/projects/${p.slug}`} aria-label={`${p.name} case study`}>Case study</Go>
          {p.live && <a href={p.live} aria-label={`${p.name} live site`}>Live site</a>}
          {p.code && <a href={p.code} aria-label={`${p.name} code`}>Code</a>}
        </div>
      </div>
    </article>
  );
}

export function ProjectGrid({ projects }: { projects: Project[] }) {
  // `turn` counts filter changes, so the cards animate in again each time
  const [{ use, turn }, setView] = useState({ use: 'All', turn: 0 });
  const uses = (p: Project, t: string) => list(p.stack).includes(t);
  const count = (t: string) => projects.filter((p) => uses(p, t)).length;
  const filters = ['All', ...MAIN.filter((t) => count(t) > 0).sort((a, b) => count(b) - count(a))];
  const shown = projects.filter((p) => use === 'All' || uses(p, use));
  const n = shown.length;
  return (
    <section aria-label="All projects" className={`plist${turn ? (turn % 2 ? ' wave-a' : ' wave-b') : ''}`}>
      <div className="chips late">
        <div role="group" aria-label="Filter projects by technology">
          {filters.map((f) => <button key={f} type="button" aria-pressed={f === use} onClick={() => setView({ use: f, turn: turn + 1 })}>{f}</button>)}
        </div>
        <p aria-live="polite">{n} {n === 1 ? 'project' : 'projects'}</p>
      </div>
      {/* each card sticks a little lower than the last, so they pile up while scrolling */}
      <div className="pile">{shown.map((p, i) => <Card key={p.id} p={p} i={i} />)}</div>
    </section>
  );
}
