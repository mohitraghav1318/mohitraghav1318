import { gsap } from './gsap';
import { whenClear } from './curtain';
import { typeIn } from './type';

let navIntroPlayed = false; // the nav lives in the layout: animate it on first load only

// Page-load entrance. Start states are applied right away (the page is covered
// by the loader or the wipe, or this is the first paint); the timeline plays
// once nothing covers the page.
export function intro(root) {
  const has = (sel) => !!root.querySelector(sel);
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
  let dead = false;
  let name = null;

  if (!navIntroPlayed && has('.nav-i')) {
    navIntroPlayed = true;
    tl.from(gsap.utils.toArray('.nav-i', root), { y: -16, opacity: 0, duration: 0.8, stagger: 0.05 }, 0);
  }

  // Home hero: the name types out, the rule draws, then the row below rises.
  const nameEl = root.querySelector('.hero-name');
  if (nameEl) {
    tl.from('.hero-rule', { scaleX: 0, transformOrigin: '0 50%', duration: 1.2, ease: 'expo.inOut' }, 0.35);
    tl.from('.hero-photo', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.1, ease: 'expo.inOut' }, 0.6);
    tl.from(gsap.utils.toArray('.hero-copy > *, .hero-meta > *', root), { y: 20, opacity: 0, duration: 0.8, stagger: 0.07 }, 0.75);
  }

  // Inner page heads
  if (has('.intro-k')) tl.from('.intro-k', { y: 16, opacity: 0, duration: 0.7 }, 0.1);
  if (has('.intro-h .in')) tl.from('.intro-h .in', { yPercent: 118, duration: 1.1, stagger: 0.1 }, 0.15);
  if (has('.lede')) tl.from('.lede', { y: 24, opacity: 0, duration: 0.9 }, 0.5);
  if (has('.intro-l .intro-cta > *, .phead .intro-cta > *'))
    tl.from(gsap.utils.toArray('.intro-l .intro-cta > *, .phead .intro-cta > *', root), { y: 20, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.6);
  if (has('.intro .photo')) tl.from('.intro .photo', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut' }, 0.2);

  const cancel = whenClear(() => {
    if (dead) return;
    tl.play();
    if (nameEl) {
      name = typeIn(nameEl, { speed: 0.06, pad: false, onComplete: () => nameEl.classList.add('blink') });
    }
  });

  return () => {
    dead = true;
    cancel();
    name?.kill();
  };
}
