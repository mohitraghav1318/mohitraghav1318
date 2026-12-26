'use client';
import { useState } from 'react';
import { GROUPS, list, type Project } from '@/lib/schema';
import { Tile } from './Tile';
import { Go } from './Go';

// Technologies worth filtering by. Only the ones a project uses are shown, most used first.
const MAIN = ['React', 'Node.js', 'Firebase', 'MongoDB', 'Next.js', 'Python', 'TypeScript', 'Django', 'PostgreSQL', 'Supabase'];

export function ProjectGrid({ projects }: { projects: Project[] }) {
  const [use, setUse] = useState('All');
  const uses = (p: Project, t: string) => list(p.stack).includes(t);
  const count = (t: string) => projects.filter((p) => uses(p, t)).length;
  const filters = ['All', ...MAIN.filter((t) => count(t) > 0).sort((a, b) => count(b) - count(a))];
  const shown = projects.filter((p) => use === 'All' || uses(p, use));
  const n = shown.length;
  return (
    <section aria-label="All projects" className="wrap listing">
      <div className="split tools">
        <p className="mid" aria-live="polite">{n} {n === 1 ? 'project' : 'projects'} {use === 'All' ? 'so far' : `with ${use}`}</p>
        <div role="group" aria-label="Filter projects by technology">
          {filters.map((f) => <button key={f} type="button" className="choice" aria-pressed={f === use} onClick={() => setUse(f)}>{f}</button>)}
        </div>
      </div>
      {GROUPS.map((name) => ({ name, items: shown.filter((p) => p.group === name) })).filter((s) => s.items.length > 0).map((s, at) => (
        <section key={s.name} aria-labelledby={s.name} className="section">
          <h2 id={s.name} className="big">{s.name}</h2>
          <div className="split grid">
            {s.items.map((p, i) => (
              <article key={p.id} className="item">
                <Go href={`/projects/${p.slug}`} tabIndex={-1} aria-hidden="true"><Tile project={p} eager={at === 0 && i < 2 && use === 'All'} /></Go>
                <h3 className="mid pname">{p.name}</h3>
                <p>{p.text}</p>
                {p.stack && <p className="quiet">{p.stack}</p>}
                <div className="links">
                  <Go href={`/projects/${p.slug}`} className="more" aria-label={`${p.name} case study`}>Case study</Go>
                  {p.live && <a href={p.live} className="more plain" aria-label={`${p.name} live site`}>Live site</a>}
                  {p.code && <a href={p.code} className="more plain" aria-label={`${p.name} code`}>Code</a>}
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </section>
  );
}
