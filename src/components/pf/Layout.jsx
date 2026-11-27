import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Nav from './Nav';
import Boot from './Boot';
import BackToTop from './BackToTop';
import useSiteMotion from '../../motion/useSiteMotion';
import usePageTransitions from '../../motion/transition';
import { ui } from '../../data/site';
import '@fontsource-variable/bricolage-grotesque/standard.css';
import '@fontsource/jetbrains-mono/700.css';
import '@fontsource/jetbrains-mono/800.css';
import '../../styles/pf/index.scss';

// Shared shell: skip link, loader, page-transition wipe, progress bar, nav and
// back-to-top. Pages render a <main> and their own FooterCta through the outlet.
export default function Layout() {
  const rootRef = useRef(null);
  const wipeRef = useRef(null);
  const { pathname, hash } = useLocation();

  // Order matters: the transition hook must cover the page before page motion starts.
  usePageTransitions(rootRef, wipeRef);
  useSiteMotion(rootRef, pathname);

  useEffect(() => {
    document.documentElement.classList.add('pf-on');
    return () => document.documentElement.classList.remove('pf-on');
  }, []);

  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);

  // After a route change, move focus to the new page's <main> so keyboard and
  // screen-reader users start at the top of the content (not on the first load).
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="pf" id="top" ref={rootRef}>
      <a className="skipl" href="#main">
        {ui.skip}
      </a>
      <Boot />
      <div className="wipe" ref={wipeRef} aria-hidden="true">
        <span className="wipe-t" />
      </div>
      <div className="prog" aria-hidden="true" />
      <div className="shell">
        <Nav />
      </div>
      <Outlet />
      <BackToTop />
    </div>
  );
}
