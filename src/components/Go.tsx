'use client';
import Link, { useLinkStatus } from 'next/link';
import type { ComponentProps } from 'react';
import { createPortal } from 'react-dom';
import { CaseSkeleton, ContactSkeleton, ExperienceSkeleton, HomeSkeleton, ProjectsSkeleton, SkillsSkeleton } from './Skeleton';

function skeletonFor(href: string) {
  if (href === '/') return <HomeSkeleton />;
  if (href === '/projects') return <ProjectsSkeleton />;
  if (href.startsWith('/projects/')) return <CaseSkeleton />;
  if (href === '/skills') return <SkillsSkeleton />;
  if (href === '/experience') return <ExperienceSkeleton />;
  return <ContactSkeleton />;
}

// Covers the old page with the next page's skeleton while it is on its way.
// The style waits a moment first, so on a normal connection nobody sees it.
function Waiting({ href }: { href: string }) {
  const { pending } = useLinkStatus();
  return pending ? createPortal(<div className="waiting">{skeletonFor(href)}</div>, document.body) : null;
}

// A link to another page of the site.
export function Go({ href, children, ...rest }: Omit<ComponentProps<typeof Link>, 'href'> & { href: string }) {
  return <Link href={href} {...rest}>{children}<Waiting href={href} /></Link>;
}
