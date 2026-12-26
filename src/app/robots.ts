import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';

// The admin address is deliberately not mentioned here: this file is public.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${site.url}/sitemap.xml` };
}
