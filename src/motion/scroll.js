import { gsap, ScrollTrigger as ST } from './gsap';
import { splitLines } from './lines';

// Scroll-driven behaviour. Hidden start states are set from JS only, so content
// is never stuck hidden if scripts fail.
export function scrollEffects(root) {
  const q = (sel) => gsap.utils.toArray(sel, root);
  const has = (sel) => !!root.querySelector(sel);
  const cleanups = [];
  let ticker;

  gsap.to('.prog', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  // Section headings rise out of their line masks once, as they enter.
  q('.hd').forEach((h) => {
    const lines = h.querySelectorAll('.in');
    if (!lines.length) return;
    gsap.from(lines, {
      yPercent: 118,
      duration: 1.1,
      ease: 'expo.out',
      stagger: 0.08,
      scrollTrigger: { trigger: h, start: 'top 90%', once: true },
    });
  });

  // Paragraphs rise line by line out of a mask, then go back to plain text.
  q('[data-lines]').forEach((p) => {
    const split = splitLines(p);
    cleanups.push(() => split.revert());
    gsap.set(split.lines, { yPercent: 105 });
    ST.create({
      trigger: p,
      start: 'top 88%',
      once: true,
      onEnter: () =>
        gsap.to(split.lines, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, onComplete: () => split.revert() }),
    });
  });

  q('.frame[data-reveal]').forEach((el) => {
    gsap.from(el, {
      clipPath: 'inset(100% 0% 0% 0%)',
      duration: 1.2,
      ease: 'expo.inOut',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  // Blocks slide up as they enter.
  if (has('.rv')) {
    const items = q('.rv');
    gsap.set(items, { opacity: 0, y: 40 });
    ST.batch(items, {
      start: 'top 92%',
      once: true,
      onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.08, overwrite: true }),
    });
  }

  if (has('.mq-track')) {
    const mq = gsap.to(q('.mq-track'), { xPercent: -50, duration: 40, ease: 'none', repeat: -1 });
    let timeScale = 1;
    ST.create({ start: 0, end: 'max', onUpdate: (self) => (timeScale = Math.min(1 + Math.abs(self.getVelocity()) / 300, 5)) });
    ticker = () => {
      timeScale += (1 - timeScale) * 0.06;
      mq.timeScale(timeScale);
    };
    gsap.ticker.add(ticker);
  }

  return () => {
    if (ticker) gsap.ticker.remove(ticker);
    cleanups.forEach((fn) => fn());
  };
}
