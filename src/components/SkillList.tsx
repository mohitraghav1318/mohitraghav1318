'use client';
import { useState } from 'react';
import { lines, type SkillGroup } from '@/lib/schema';

export function SkillList({ groups, places }: { groups: SkillGroup[]; places: { name: string; used: string[] }[] }) {
  const [at, setAt] = useState('');
  const all = groups.flatMap((g) => lines(g.items));
  // only count what is on the page, so the heading always matches what stays dark
  const used = places.find((p) => p.name === at)?.used.filter((s) => all.includes(s));
  return (
    <section aria-label="All skills" className="wrap listing">
      <div className="split tools">
        <p className="mid" aria-live="polite">{used ? `${used.length} skills used at ${at}` : `${all.length} skills so far`}</p>
        <div role="group" aria-label="Show the skills I use at">
          <button type="button" className="choice" aria-pressed={!at} onClick={() => setAt('')}>Everywhere</button>
          {places.map((p) => <button key={p.name} type="button" className="choice" aria-pressed={p.name === at} onClick={() => setAt(p.name)}>{p.name}</button>)}
        </div>
      </div>
      {groups.map((g) => (
        <div key={g.id} className="split group">
          <div><h2 className="mid">{g.name}</h2>{g.note && <p className="quiet">{g.note}</p>}</div>
          <ul className={g.large ? 'mid large' : 'mid'}>{lines(g.items).map((s) => <li key={s} className={used && !used.includes(s) ? 'faded' : undefined}>{s}</li>)}</ul>
        </div>
      ))}
    </section>
  );
}
