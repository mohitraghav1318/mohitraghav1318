import { gsap } from './gsap';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&/<>_+=';
const pick = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

// Frame function for one string: each position flips through random glyphs, then
// settles left to right. `from` is what shows before a position starts moving.
function frames(from, to) {
  const len = Math.max(from.length, to.length);
  const slots = Array.from({ length: len }, (_, i) => {
    const start = (i / len) * 0.45 + Math.random() * 0.1;
    return { start, end: Math.min(start + 0.3 + Math.random() * 0.25, 1) };
  });
  return (p) => {
    if (p >= 1) return to;
    let out = '';
    for (let i = 0; i < len; i += 1) {
      const target = to[i] ?? '';
      const { start, end } = slots[i];
      if (target === ' ' && p >= start) out += ' ';
      else if (p >= end) out += target;
      else if (p >= start) out += pick();
      else out += from[i] ?? ' ';
    }
    return out;
  };
}

// Scramble every text node inside `el` from random glyphs (or `from`) into its
// own text. The final text is restored on kill, so nothing is left garbled.
// Screen readers get the final text through aria-label while it runs.
export function scramble(el, { from, duration = 1.1, delay = 0, onComplete } = {}) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
  if (!nodes.length) return null;

  const finals = nodes.map((n) => n.nodeValue);
  const sources = Array.isArray(from) ? from : finals.map((t) => (from ?? t.replace(/\S/g, () => pick())));
  const fns = nodes.map((n, i) => frames(sources[i] ?? '', finals[i]));

  const hadLabel = el.hasAttribute('aria-label');
  if (!hadLabel) el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  const restore = () => {
    nodes.forEach((n, i) => (n.nodeValue = finals[i]));
    if (!hadLabel) el.removeAttribute('aria-label');
  };

  const state = { p: 0 };
  nodes.forEach((n, i) => (n.nodeValue = fns[i](0)));
  const tween = gsap.to(state, {
    p: 1,
    duration,
    delay,
    ease: 'none',
    onUpdate: () => nodes.forEach((n, i) => (n.nodeValue = fns[i](state.p))),
    onComplete: () => {
      restore();
      onComplete?.();
    },
  });

  return {
    tween,
    kill() {
      tween.kill();
      restore();
    },
  };
}

// Plain string version for elements JS owns completely (loader, wipe label).
export function scrambleText(el, to, { from = '', duration = 0.8, delay = 0 } = {}) {
  const fn = frames(from, to);
  const state = { p: 0 };
  el.textContent = fn(0);
  return gsap.to(state, { p: 1, duration, delay, ease: 'none', onUpdate: () => (el.textContent = fn(state.p)) });
}
