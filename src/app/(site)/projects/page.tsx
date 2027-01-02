import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { Footer } from '@/components/Footer';
import { Img } from '@/components/Img';
import { Nav } from '@/components/Nav';
import { ProjectGrid } from '@/components/ProjectGrid';
import { getContent } from '@/lib/content';

export const metadata: Metadata = { title: 'Projects', description: 'Personal, freelance and college society projects by Mohit Raghav.', alternates: { canonical: '/projects' } };

export default async function Projects() {
  const projects = await getContent('projects');
  const deck = projects.flatMap((p) => (p.img ? [p.img] : [])).slice(0, 5);
  return (
    <div className="page projects">
      {/* plays again every time the page is opened, since the page is drawn afresh */}
      <div className="curtain" aria-hidden="true">
        <div className="deck">
          {deck.map((pic, i) => {
            // where each card sits once the pile opens into a fan
            const o = i - (deck.length - 1) / 2;
            return (
              <div key={pic.src} className="deal" style={{ '--x': `${o * 150}px`, '--y': `${o * o * 18}px`, '--r': `${o * 11}deg`, '--t': `${[-7, 5, -3, 6, -2][i]}deg`, animationDelay: `${i * 0.05}s` } as CSSProperties}>
                <span><Img pic={pic} alt="" sizes="320px" cover eager position="left top" /></span>
              </div>
            );
          })}
        </div>
        <p>Projects</p>
        <div className="dots"><i /><i /><i /></div>
      </div>
      <header className="head">
        <Nav />
        <div className="phead">
          <h1 aria-label="Projects">
            <span className="slot">{[...'Projects'].map((c, i) => <span key={i} className="letter" aria-hidden="true" style={{ animationDelay: `${1.75 + i * 0.05}s` }}>{c}</span>)}</span>
          </h1>
          <p className="late">Things I have built for clients, for my college and for myself.</p>
        </div>
      </header>
      <main><ProjectGrid projects={projects} /></main>
      <Footer />
    </div>
  );
}
