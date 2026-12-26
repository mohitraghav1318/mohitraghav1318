'use client';
import { useState } from 'react';
import type { Project } from '@/lib/schema';
import { Img } from './Img';
import { Go } from './Go';

export function SelectedWork({ projects, total }: { projects: Project[]; total: number }) {
  const [at, setAt] = useState(0);
  const cur = projects[at];
  return (
    <section id="projects" className="wrap work">
      <h2 className="big">Selected work</h2>
      <div className="split">
        <div className="names">
          {projects.map((p, i) => (
            <button key={p.id} type="button" className="pick" aria-pressed={i === at} onClick={() => setAt(i)} onMouseEnter={() => setAt(i)} onFocus={() => setAt(i)}>{p.name}</button>
          ))}
          <Go href="/projects" className="more">{total === 1 ? 'See the project' : `See all ${total} projects`}</Go>
        </div>
        <div className="panel">
          <div className="stage">
            {projects.map((p, i) => (
              <div key={p.id} className={i === at ? 'layer on' : 'layer'} aria-hidden={i !== at} style={{ background: p.ground }}>
                {p.img ? <span className="paper"><Img pic={p.img} alt={`${p.name} screenshot`} sizes="(max-width: 820px) 80vw, 46vw" soon /></span> : <span className="big words">{p.name}</span>}
              </div>
            ))}
          </div>
          <p className="about">{cur.text}</p>
          <div className="meta"><span>{cur.stack}</span><Go href={`/projects/${cur.slug}`} className="more" aria-label={`Read the ${cur.name} case study`}>Read the case study</Go></div>
        </div>
      </div>
    </section>
  );
}
