import { useLayoutEffect } from 'react';
import { gsap, ScrollTrigger } from './gsap';
import { intro } from './intro';
import { scrollEffects } from './scroll';

// Wires page motion to the layout root. Rebuilt on every route change (the page
// DOM is new), after killing the previous page's tweens and ScrollTriggers via
// matchMedia.revert(). Nothing runs under prefers-reduced-motion.
export default function useSiteMotion(rootRef, pathname) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    const mm = gsap.matchMedia(root);

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const cleanups = [intro(root), scrollEffects(root)];
      return () => cleanups.forEach((fn) => fn && fn());
    });

    let cancelled = false;
    document.fonts?.ready.then(() => !cancelled && ScrollTrigger.refresh());
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      mm.revert();
    };
  }, [rootRef, pathname]);
}
