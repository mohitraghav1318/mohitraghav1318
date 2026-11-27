import { gsap } from './gsap';
import { whenClear } from './curtain';

let navIntroPlayed = false; // the nav lives in the layout: animate it on first load only

// Page-load entrance. Start states are applied right away (the page is covered
// by the loader or the wipe, or this is the first paint); the timeline plays
// once nothing covers the page.
export function intro(root) {
  const has = (sel) => !!root.querySelector(sel);
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
  let dead = false;

  if (!navIntroPlayed && has('.nav-i')) {
    navIntroPlayed = true;
    tl.from(gsap.utils.toArray('.nav-i', root), { y: -16, opacity: 0, duration: 0.8, stagger: 0.05, clearProps: 'transform,opacity' }, 0);
  }

  // Home hero: headline lines rise, copy follows, the amber panel wipes up and
  // the device prints its slip (stepped, like a receipt printer), then the stamp lands.
  if (has('.hero-h')) {
    tl.from('.hero-h .in', { yPercent: 118, duration: 1.1, stagger: 0.09 }, 0.1);
    tl.from(gsap.utils.toArray('.hero-sub, .hero-l .intro-cta > *, .checks li', root), { y: 18, opacity: 0, duration: 0.8, stagger: 0.06, clearProps: 'transform,opacity' }, 0.45);
    tl.from('.hero-r', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.1, ease: 'expo.inOut' }, 0);
  }
  if (has('.device')) {
    tl.from('.device-top', { y: -24, opacity: 0, duration: 0.8 }, 0.6);
    tl.from('.slip', { yPercent: -101, duration: 1.7, ease: 'steps(18)' }, 1.05);
    tl.from('.slip-stamp', { scale: 1.8, opacity: 0, rotation: -18, duration: 0.5, ease: 'back.out(2.2)' }, 2.75);
  }
  // Skills: the stack builds from the database up, then the AI plug slides in.
  if (has('.stack')) {
    tl.from(gsap.utils.toArray('.layer', root).reverse(), { y: -40, opacity: 0, duration: 0.7, ease: 'back.out(1.6)', stagger: 0.14 }, 0.6);
    tl.from('.plug', { x: 40, opacity: 0, duration: 0.7, ease: 'power3.out' }, 1.2);
    tl.from('.stack-cap', { opacity: 0, duration: 0.6 }, 1.3);
  }

  // Inner page heads
  if (has('.intro-k')) tl.from('.intro-k', { y: 16, opacity: 0, duration: 0.7 }, 0.1);
  if (has('.intro-h .in')) tl.from('.intro-h .in', { yPercent: 118, duration: 1.1, stagger: 0.1 }, 0.15);
  if (has('.lede')) tl.from('.lede', { y: 24, opacity: 0, duration: 0.9 }, 0.5);
  if (has('.intro-l .intro-cta > *, .phead .intro-cta > *'))
    tl.from(gsap.utils.toArray('.intro-l .intro-cta > *, .phead .intro-cta > *', root), { y: 20, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.6);
  if (has('.intro .photo')) tl.from('.intro .photo', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut' }, 0.2);

  const cancel = whenClear(() => {
    if (!dead) tl.play();
  });

  return () => {
    dead = true;
    cancel();
  };
}
