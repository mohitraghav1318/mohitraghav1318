import type { Metadata } from 'next';
import { Composer } from '@/components/Composer';
import { Footer } from '@/components/Footer';
import { Intro, PageHead } from '@/components/PageHead';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'Contact', description: 'Write to Mohit Raghav about an internship, a freelance project or an event.', alternates: { canonical: '/contact' } };

export default function Contact() {
  return (
    <div className="page">
      <PageHead title="Contact" phone={17}>
        <Intro><p>I’m open to internships and freelance projects. I’m based in {site.place}.</p><a className="mail" href={`mailto:${site.email}`}>{site.email}</a></Intro>
      </PageHead>
      <main>
        <Composer />
        <section aria-label="Profiles" className="wrap split elsewhere">
          <h2 className="big">Or find me here</h2>
          <div>{site.profiles.map((p) => <a key={p.name} href={p.href}><span className="mid">{p.name}</span><span>{site.handle}</span></a>)}</div>
        </section>
      </main>
      <Footer short />
    </div>
  );
}
