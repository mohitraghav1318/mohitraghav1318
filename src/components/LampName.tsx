'use client';
import { useEffect, useRef, useState, type PointerEvent } from 'react';

// The name, dim until the pointer lights a letter and, half as much, its neighbours.
export function LampName({ name }: { name: string }) {
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const [at, setAt] = useState(-9);

  // one pass across the name when it first comes into view, so visitors learn that it reacts
  useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.6) return;
      seen.disconnect();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      let i = 0;
      timer.current = window.setInterval(() => {
        if (i < name.length) setAt(i++);
        else { clearInterval(timer.current); setAt(-9); }
      }, 110);
    }, { threshold: 0.6 });
    seen.observe(box.current!);
    return () => { seen.disconnect(); clearInterval(timer.current); };
  }, [name]);

  // hit-tested by position: a dragging finger stays captured by the letter it started on
  const light = (e: PointerEvent) => {
    clearInterval(timer.current);
    const letter = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-i]');
    setAt(letter ? Number(letter.dataset.i) : -9);
  };
  const off = () => setAt(-9);

  return (
    <div ref={box} className="lamps" role="img" aria-label={name}>
      <div onPointerMove={light} onPointerDown={light} onPointerLeave={off} onPointerCancel={off}>
        {[...name].map((c, i) => (
          <span key={i} data-i={i} aria-hidden="true" className={i === at ? 'on' : Math.abs(i - at) === 1 ? 'near' : undefined}>{c === ' ' ? '\u00a0' : c}</span>
        ))}
      </div>
    </div>
  );
}
