import type { ReactNode } from 'react';
import { site } from '@/lib/site';

const person = {
  '@context': 'https://schema.org', '@type': 'Person', name: site.name, alternateName: 'Mr. Zero', url: site.url,
  jobTitle: 'Full-stack developer', email: `mailto:${site.email}`, sameAs: site.profiles.map((p) => p.href),
  address: { '@type': 'PostalAddress', addressLocality: 'Meerut', addressRegion: 'Uttar Pradesh', addressCountry: 'IN' },
};

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }} />
      {children}
    </>
  );
}
