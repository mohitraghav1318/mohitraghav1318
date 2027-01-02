'use client';
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import type { Project } from '@/lib/schema';
import { site } from '@/lib/site';
import { Go } from './Go';
import { Img } from './Img';
import { Nav } from './Nav';

// The projects are dealt out as a hand of cards; picking one opens it over the page.
export function Hero({ projects }: { projects: Project[] }) {
  const [at, setAt] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  // on narrow screens the hand is a pile: `front` is the card on top
  const [front, setFront] = useState(0);
  const from = useRef(0);
  const flicked = useRef(false);
  const cur = projects[at];
  const step = (n: number) => setAt((i) => (i + n + projects.length) % projects.length);
  const open = (i: number) => { setAt(i); dialog.current?.showModal(); };
  const flick = (n: number) => setFront((i) => (i + n + projects.length) % projects.length);
  const down = (e: PointerEvent) => { from.current = e.clientX; flicked.current = false; };
  const up = (e: PointerEvent) => {
    const moved = e.clientX - from.current;
    if (Math.abs(moved) < 40 || !matchMedia('(max-width: 900px)').matches) return;
    flicked.current = true;
    flick(moved < 0 ? 1 : -1);
  };
  const place = (i: number) => {
    const o = (i - front + projects.length) % projects.length;
    return o < 3 ? String(o) : o === projects.length - 1 ? 'gone' : 'back';
  };
  const top = projects[front % projects.length];
  const keys = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); };
  return (
    <header className="home">
      <div className="top">
        <Go href="/" className="who">{site.name}</Go>
        <Nav />
      </div>
      <div className="intro-text">
        <h1 aria-label="Hi, I'm Mohit. I build websites, software and AI tools.">
          <span className="greet" aria-hidden="true">Hi, I&apos;m Mohit.</span>
          <span className="greet" aria-hidden="true">I build <span className="slot"><span className="roll"><span>websites</span><span>software</span><span>AI tools</span><span>websites</span></span></span></span>
        </h1>
        <div className="under">
          <p>A full-stack developer from Meerut, studying AI and ML at MIET and interning at Bexra. Open to jobs, internships and client projects.</p>
          <div className="ctas">
            <Go href="/contact" className="cta fill">Get in touch</Go>
            <a href="#projects" className="cta">See my work</a>
          </div>
        </div>
      </div>
      {cur && (
        <>
          <ul className="fan" onPointerDown={down} onPointerUp={up}>
            {projects.map((p, i) => {
              const o = i - (projects.length - 1) / 2;
              return (
                <li key={p.id} data-deck={place(i)} style={{ '--o': o, '--r': `${o * 5}deg`, '--y': `${Math.round(o * o * 7)}px`, '--d': `${0.5 + i * 0.08}s`, zIndex: i + 1 } as CSSProperties}>
                  <button type="button" onClick={() => { if (!flicked.current) open(i); }} aria-label={`Open ${p.name}`} aria-haspopup="dialog">
                    <span className="pic">{p.img && <Img pic={p.img} alt="" sizes="340px" cover soon position="left top" />}<span className="blurb">{p.text}</span></span>
                    <b>{p.name}</b>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="hint">Pick a card to open the project.</p>
          <div className="flick">
            <p aria-live="polite">{top.text}</p>
            <button type="button" className="cta fill" aria-haspopup="dialog" onClick={() => open(front % projects.length)}>See the project</button>
            <div>
              <button type="button" className="cta" onClick={() => flick(-1)}>Previous</button>
              <span>{(front % projects.length) + 1} of {projects.length}</span>
              <button type="button" className="cta" onClick={() => flick(1)}>Next</button>
            </div>
          </div>
          <dialog ref={dialog} className="popup" aria-label={cur.name} onKeyDown={keys}>
            <div className="popup-head">
              <h2>{cur.name}</h2>
              <form method="dialog"><button className="x">Close</button></form>
            </div>
            <div className="shot">{cur.img && <Img key={cur.id} pic={cur.img} alt={`${cur.name} screenshot`} sizes="(max-width: 960px) 100vw, 920px" cover position="left top" />}</div>
            <div className="popup-body">
              <p>{cur.overview}</p>
              <p className="stack"><strong>Built with:</strong> {cur.stack}</p>
              <div className="popup-foot">
                {cur.live ? <a className="cta fill" href={cur.live} target="_blank" rel="noopener noreferrer">Visit the live site</a> : <span />}
                <div className="ctas">
                  <button type="button" className="cta" onClick={() => step(-1)}>Previous project</button>
                  <button type="button" className="cta" onClick={() => step(1)}>Next project</button>
                </div>
              </div>
            </div>
          </dialog>
        </>
      )}
    </header>
  );
}
