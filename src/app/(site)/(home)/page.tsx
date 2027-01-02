import { Footer } from '@/components/Footer';
import { Hero } from '@/components/Hero';
import { HomeSections } from '@/components/HomeSections';
import { getContent, getSkills } from '@/lib/content';

// The projects dealt out in the hero, left to right. One that is hidden or has no picture is left out.
const fan = ['gramin-golden', 'sakhi-setu', 'hikaricv', 'digital-lifterz-website', 'trikon-hackathon-platform', 'broke-together'];

export default async function Home() {
  const [projects, roles, { groups }] = await Promise.all([getContent('projects'), getContent('experience'), getSkills()]);
  const hero = fan.flatMap((slug) => projects.filter((p) => p.slug === slug && p.img));
  return (
    <div className="page">
      <Hero projects={hero} />
      <HomeSections projects={projects} roles={roles} groups={groups} />
      <Footer />
    </div>
  );
}
