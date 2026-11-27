import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { gsap } from './gsap';
import { hold, reducedMotion } from './curtain';
import { typeText } from './type';
import { nav } from '../data/site';
import { findProject } from '../data/projects';

// Name shown on the wipe for a path.
export function routeName(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/';
  const item = nav.find((n) => n.to === path);
  if (item) return item.label;
  const m = path.match(/^\/projects\/([^/]+)$/);
  const project = m && findProject(m[1]);
  return project ? project.title : 'Not found';
}

const isPlainClick = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

// Page transitions: an amber panel wipes across, the next page's name types out
// on it, the route changes underneath, then the panel wipes away. Back/forward
// get the second half (the panel is already covering when the new page paints).
// Off under reduced motion: links behave as normal links.
export default function usePageTransitions(rootRef, wipeRef) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const st = useRef({ first: true, pending: false, release: null, tl: null });

  const reveal = (delay) => {
    const s = st.current;
    const wipe = wipeRef.current;
    s.tl?.kill();
    s.tl = gsap
      .timeline({
        onComplete: () => {
          gsap.set(wipe, { visibility: 'hidden' });
          s.tl = null;
        },
      })
      .to(wipe, { clipPath: 'inset(0 0 0 100%)', duration: 0.65, ease: 'expo.inOut' }, delay)
      .call(() => {
        s.release?.();
        s.release = null;
      }, null, delay + 0.3);
  };

  useEffect(() => {
    const root = rootRef.current;
    const onClick = (e) => {
      if (e.defaultPrevented || !isPlainClick(e) || reducedMotion()) return;
      const a = e.target.closest?.('a[href]');
      if (!a || !root.contains(a) || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;

      e.preventDefault();
      const s = st.current;
      if (s.pending || s.tl?.isActive()) return;
      const wipe = wipeRef.current;
      const label = wipe.querySelector('.wipe-t');
      s.release?.();
      s.release = hold();
      label.textContent = '';
      s.tl = gsap
        .timeline()
        .set(wipe, { visibility: 'visible', clipPath: 'inset(0 100% 0 0)' })
        .to(wipe, { clipPath: 'inset(0 0% 0 0)', duration: 0.55, ease: 'expo.inOut' })
        .add(typeText(label, routeName(url.pathname), { speed: 0.035 }), 0.3)
        .call(() => {
          s.pending = true;
          navigate(url.pathname + url.search + url.hash);
        }, null, 0.8);
    };
    root.addEventListener('click', onClick, true);
    return () => root.removeEventListener('click', onClick, true);
  }, [rootRef, wipeRef, navigate]);

  useLayoutEffect(() => {
    const s = st.current;
    if (s.first) {
      s.first = false;
      return;
    }
    if (s.pending) {
      s.pending = false;
      reveal(0.1);
      return;
    }
    if (reducedMotion()) return;
    // Back/forward (or any navigation that did not come through a link click).
    const wipe = wipeRef.current;
    s.release?.();
    s.release = hold();
    wipe.querySelector('.wipe-t').textContent = routeName(pathname);
    gsap.set(wipe, { visibility: 'visible', clipPath: 'inset(0 0% 0 0)' });
    reveal(0.3);
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // Never leave the gate closed if the layout unmounts mid-transition.
  useEffect(
    () => () => {
      st.current.tl?.kill();
      st.current.release?.();
    },
    [],
  );
}
