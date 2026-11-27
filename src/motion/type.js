import { gsap } from './gsap';

const NBSP = ' ';

// Text typed out left to right, like a terminal. Characters not typed yet are
// blanked with non-breaking spaces; display text is monospace, so nothing
// shifts while it types.
const frame = (text, count, pad = true) => text.slice(0, count) + (pad ? text.slice(count).replace(/\S/g, NBSP) : '');

// Type every text node inside `el`, one after another. The final text is
// restored on kill. Screen readers get the full text through aria-label.
// pad: false grows the text instead, so a cursor placed after it follows along.
export function typeIn(el, { speed = 0.055, delay = 0, pad = true, onComplete } = {}) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
  if (!nodes.length) return null;

  const finals = nodes.map((n) => n.nodeValue);
  const total = finals.reduce((sum, t) => sum + t.length, 0);
  const hadLabel = el.hasAttribute('aria-label');
  if (!hadLabel) el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());

  const render = (typed) => {
    let left = typed;
    nodes.forEach((n, i) => {
      n.nodeValue = frame(finals[i], Math.max(0, left), pad);
      left -= finals[i].length;
    });
  };
  const restore = () => {
    nodes.forEach((n, i) => (n.nodeValue = finals[i]));
    if (!hadLabel) el.removeAttribute('aria-label');
  };

  const state = { c: 0 };
  render(0);
  const tween = gsap.to(state, {
    c: total,
    duration: total * speed,
    delay,
    ease: 'none',
    onUpdate: () => render(Math.floor(state.c)),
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
export function typeText(el, to, { speed = 0.06, delay = 0 } = {}) {
  const state = { c: 0 };
  el.textContent = frame(to, 0);
  return gsap.to(state, {
    c: to.length,
    duration: to.length * speed,
    delay,
    ease: 'none',
    onUpdate: () => (el.textContent = frame(to, Math.floor(state.c))),
  });
}
