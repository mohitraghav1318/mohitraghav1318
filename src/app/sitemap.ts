import type { MetadataRoute } from 'next';
import { getContent } from '@/lib/content';
import { pages, site } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getContent('projects');
  return [...pages.map((p) => p.href), ...projects.map((p) => `/projects/${p.slug}`)].map((href) => ({ url: `${site.url}${href === '/' ? '' : href}` }));
}
