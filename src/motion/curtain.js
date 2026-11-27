// A tiny gate between "something is covering the page" (first-visit loader,
// page-transition wipe) and the page's own entrance animation, so the hero
// plays when it is actually visible.
let holds = 0;
let waiters = [];

export function hold() {
  holds += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    holds -= 1;
    if (holds === 0) {
      // Run outside the releasing animation's callback, so tweens created by the
      // waiters are not recorded into (and reverted with) the loader's gsap.context.
      Promise.resolve().then(() => {
        if (holds !== 0) return;
        const run = waiters;
        waiters = [];
        run.forEach((fn) => fn());
      });
    }
  };
}

export function whenClear(fn) {
  if (holds === 0) {
    fn();
    return () => {};
  }
  waiters.push(fn);
  return () => {
    waiters = waiters.filter((w) => w !== fn);
  };
}

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
