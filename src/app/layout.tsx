import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { anton, figtree } from '@/lib/fonts';
import { site } from '@/lib/site';
import '@/styles/globals.scss';

const display = localFont({ src: '../fonts/special-gothic-expanded-one.woff2', weight: '400', variable: '--font-display', fallback: ['Arial Black', 'Arial', 'sans-serif'] });
const text = localFont({ src: '../fonts/special-gothic.woff2', weight: '400 700', variable: '--font-text', fallback: ['Helvetica Neue', 'Arial', 'sans-serif'] });

const description = 'Mohit Raghav builds backends, interfaces and AI tools. See his projects, skills and experience.';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'Mohit Raghav, full-stack developer', template: '%s | Mohit Raghav' },
  description,
  openGraph: { type: 'website', siteName: site.name, locale: 'en_IN', title: 'Mohit Raghav, full-stack developer', description },
  twitter: { card: 'summary_large_image', creator: `@${site.handle}` },
  verification: { google: 'v55UdH4n8GzkR_Hyt0acJtvK2QyvfG_4gdwk3dwMNCo' },
};
export const viewport: Viewport = { themeColor: '#F6F0E6' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${text.variable} ${anton.variable} ${figtree.variable}`}>
      <body>{children}</body>
    </html>
  );
}
