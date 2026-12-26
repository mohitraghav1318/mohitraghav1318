import type { Metadata } from 'next';
import { Footer } from '@/components/Footer';
import { PageHead } from '@/components/PageHead';
import { ProjectGrid } from '@/components/ProjectGrid';
import { getContent } from '@/lib/content';

export const metadata: Metadata = { title: 'Projects', description: 'Personal, freelance and college society projects by Mohit Raghav.', alternates: { canonical: '/projects' } };

export default async function Projects() {
  return (
    <div className="page">
      <PageHead title="Projects" phone={17} />
      <main><ProjectGrid projects={await getContent('projects')} /></main>
      <Footer />
    </div>
  );
}
