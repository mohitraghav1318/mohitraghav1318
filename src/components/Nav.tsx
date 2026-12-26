'use client';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { pages, site } from '@/lib/site';
import { MenuIcon } from './icons';
import { Go } from './Go';

// `at` is set by skeletons, which already mark the page being opened.
export function Nav({ at }: { at?: string }) {
  const here = usePathname();
  const path = at ?? here;
  const [open, setOpen] = useState(false);
  const current = (href: string) => (href === '/' ? path === '/' : path === href ? true : path.startsWith(`${href}/`) ? 'true' as const : false);
  const mark = (href: string) => { const c = current(href); return c === true ? 'page' as const : c === 'true' ? 'true' as const : undefined; };
  const close = () => setOpen(false);
  // the menu stays until the next page replaces it, so the link can show that page's skeleton
  const closeIfHere = (href: string) => { if (href === here) close(); };
  return (
    <div onKeyDown={(e) => { if (e.key === 'Escape') close(); }}>
      {path !== '/' && <Go href="/" className="brand">{site.name}</Go>}
      <div className={open ? 'bar open' : 'bar'}>
        <Go href="/" onClick={() => closeIfHere('/')}>{site.name}</Go>
        <button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}><MenuIcon open={open} /></button>
      </div>
      {open && (
        <nav className="sheet" aria-label="Main">
          <div>{pages.map((p) => <Go key={p.href} href={p.href} aria-current={mark(p.href)} onClick={() => closeIfHere(p.href)}>{p.name}</Go>)}</div>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </nav>
      )}
      <nav className="nav" aria-label="Main">
        {pages.map((p) => <Go key={p.href} href={p.href} aria-current={mark(p.href)}>{p.name}</Go>)}
      </nav>
    </div>
  );
}
