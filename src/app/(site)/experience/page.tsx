import type { Metadata } from 'next';
import { Footer } from '@/components/Footer';
import { Img } from '@/components/Img';
import { Intro, PageHead } from '@/components/PageHead';
import { getContent } from '@/lib/content';
import { timeline, when } from '@/lib/dates';
import { GREEN, lines } from '@/lib/schema';
import { Go } from '@/components/Go';

export const metadata: Metadata = { title: 'Experience', description: 'Where Mohit Raghav works and studies: Bexra, Eureka Society, Intellia Society and MIET Meerut.', alternates: { canonical: '/experience' } };

export default async function Experience() {
  const all = await getContent('experience');
  const { bars, years } = timeline(all);
  return (
    <div className="page">
      <PageHead title="Experience" phone={14}><Intro><p>An internship, two college societies and a degree, all running at the same time.</p></Intro></PageHead>
      <main>
        {bars.length > 0 && (
          <section className="wrap overlap">
            <h2 className="big">How it overlaps</h2>
            <div className="bars">
              {bars.map((b) => {
                const at = b.label === 'inside' ? { left: `${b.start}%` } : b.label === 'after' ? { left: `${b.start + b.width}%` } : { right: `${100 - b.start}%` };
                return (
                  <a key={b.slug} href={`#${b.slug}`} className="bar-row">
                    <span className="bar-fill" style={{ left: `${b.start}%`, width: `${b.width}%`, background: b.ground === GREEN ? '#1F7A6D' : b.ground }} />
                    <span className={`mid ${b.label}`} style={at}>{b.name}</span>
                  </a>
                );
              })}
            </div>
            <div className="years" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${years.length}, minmax(0, 1fr))` }}>{years.map((y) => <span key={y}>{y}</span>)}</div>
          </section>
        )}
        <section aria-label="Roles" className="wrap roles">
          {all.filter((r) => !r.study).map((r) => (
            <article key={r.id} id={r.slug} className="item split">
              <div className={r.ground === GREEN ? 'frame dark' : 'frame'} style={{ background: r.ground, color: r.ground === GREEN ? '#F5F5F5' : '#0B302D' }}>
                {r.img ? <span className="paper poster lift"><Img pic={r.img} alt={`${r.name} poster of Mohit Raghav`} sizes="400px" /></span>
                  : <p className="mid figure lift"><span>{r.num || r.short || r.name}</span>{r.num && r.numLabel}</p>}
              </div>
              <div>
                <h2 className="big pname">{r.name}</h2>
                <p className="post">{r.role}, {when(r.start, r.end)}</p>
                <p className="about">{r.text}</p>
                {r.did && <ul>{lines(r.did).map((d) => <li key={d}>{d}</li>)}</ul>}
                <p className="quiet">{r.stack}</p>
              </div>
            </article>
          ))}
          {all.filter((r) => r.study).map((r) => (
            <article key={r.id} id={r.slug} className="split study">
              <h2 className="big">{r.name}</h2>
              <div><p className="post">{r.role}, {when(r.start, r.end)}</p><p className="about">{r.text}</p><Go href="/skills" className="more">See all my skills</Go></div>
            </article>
          ))}
        </section>
      </main>
      <Footer />
    </div>
  );
}
