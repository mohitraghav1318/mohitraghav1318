import type { Metadata } from 'next';
import { Footer } from '@/components/Footer';
import { Intro, PageHead } from '@/components/PageHead';
import { SkillList } from '@/components/SkillList';
import { getContent, getSkills } from '@/lib/content';
import { list } from '@/lib/schema';
import { Go } from '@/components/Go';

export const metadata: Metadata = { title: 'Skills', description: 'The languages, frameworks, databases and AI tools Mohit Raghav works with.', alternates: { canonical: '/skills' } };

export default async function Skills() {
  const [{ groups, learning }, roles] = await Promise.all([getSkills(), getContent('experience')]);
  const places = roles.filter((r) => r.used).map((r) => ({ name: r.name, used: list(r.used) }));
  return (
    <div className="page">
      <PageHead title="Skills" phone={23}><Intro><p>I start with the database: schemas, auth and APIs. That is my strongest side. Then I build the interface on top.</p></Intro></PageHead>
      <main>
        <SkillList groups={groups} places={places} />
        {learning && (
          <section className="wrap split learning">
            <h2 className="big">{learning.name}</h2>
            <div>
              {learning.parts.map((t) => <div key={t.title} className="part"><h3 className="mid">{t.title}</h3><p>{t.text}</p></div>)}
              <Go href="/projects" className="more">See what I have built</Go>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
