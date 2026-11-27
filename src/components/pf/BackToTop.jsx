import { useEffect, useState } from 'react';
import { ui } from '../../data/site';
import { reducedMotion } from '../../motion/curtain';

// Appears after the first screen. Scrolls up and moves focus to the top of the content.
export default function BackToTop() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const check = () => setOn(window.scrollY > window.innerHeight * 0.9);
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  const goTop = () => {
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
    document.getElementById('main')?.focus({ preventScroll: true });
  };

  return (
    <button type="button" className={`totop${on ? ' on' : ''}`} onClick={goTop} aria-label={ui.backToTop}>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M10 16V4M4 10l6-6 6 6" />
      </svg>
    </button>
  );
}
