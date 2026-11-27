import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from '../../motion/gsap';
import { hold, reducedMotion } from '../../motion/curtain';
import { typeText } from '../../motion/type';
import { home } from '../../data/site';

const KEY = 'mz-booted';

function firstVisit() {
  if (typeof window === 'undefined' || reducedMotion()) return false;
  try {
    return !window.sessionStorage.getItem(KEY);
  } catch {
    return false;
  }
}

// First-visit loader (about 1.5 s): a 000 to 100 counter while the alias
// types out, then the panel lifts away. Decorative, so hidden from AT.
export default function Boot() {
  const [show] = useState(firstVisit);
  const [done, setDone] = useState(false);
  const ref = useRef(null);

  useLayoutEffect(() => {
    if (!show || done) return undefined;
    try {
      window.sessionStorage.setItem(KEY, '1');
    } catch {
      /* storage blocked: the loader simply shows again next time */
    }
    const release = hold();
    const el = ref.current;
    const name = el.querySelector('.boot-name');
    const num = el.querySelector('.boot-n');
    const count = { v: 0 };
    const ctx = gsap.context(() => {
      gsap
        .timeline({ onComplete: () => setDone(true) })
        .add(typeText(name, home.boot, { speed: 0.11 }), 0.15)
        .to(count, { v: 100, duration: 1.2, ease: 'power2.inOut', onUpdate: () => (num.textContent = String(Math.round(count.v)).padStart(3, '0')) }, 0)
        .to(el, { yPercent: -100, duration: 0.7, ease: 'expo.inOut' }, 1.3)
        .call(release, null, 1.5);
    });
    return () => {
      ctx.revert();
      release();
    };
  }, [show, done]);

  if (!show || done) return null;
  return (
    <div className="boot" ref={ref} aria-hidden="true">
      <span className="boot-name" />
      <span className="boot-n">000</span>
    </div>
  );
}
