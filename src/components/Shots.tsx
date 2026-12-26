'use client';
import { useState } from 'react';
import type { Picture } from '@/lib/schema';
import { Img } from './Img';

export function Shots({ shots, ground, project }: { shots: { name: string; img: Picture }[]; ground: string; project: string }) {
  const [at, setAt] = useState(0);
  const cur = shots[at];
  return (
    <section aria-label="Screenshots" className="wrap shots">
      <div className="hero-shot" style={{ background: ground }}>
        <span className="paper"><Img key={cur.img.src} pic={cur.img} alt={`${project}, ${cur.name ? cur.name.toLowerCase() : 'screenshot'}`} sizes="(max-width: 820px) 86vw, 76vw" eager={at === 0} /></span>
      </div>
      {shots.length > 1 && (
        <div role="group" aria-label="Choose a screenshot" className="choices">
          {shots.map((s, i) => <button key={s.img.src} type="button" className="choice" aria-pressed={i === at} onClick={() => setAt(i)}>{s.name || 'Main'}</button>)}
        </div>
      )}
    </section>
  );
}
