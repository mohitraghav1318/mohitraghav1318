import type { Metadata } from 'next';
import { Fragment, type CSSProperties } from 'react';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/Footer';
import { Img } from '@/components/Img';
import { Nav } from '@/components/Nav';
import { Tile } from '@/components/Tile';
import { getContent } from '@/lib/content';
import { Go } from '@/components/Go';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getContent('projects')).map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getContent('projects')).find((x) => x.slug === slug);
  return p ? { title: p.name, description: p.text, alternates: { canonical: `/projects/${slug}` } } : {};
}

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const all = await getContent('projects');
  const at = all.findIndex((x) => x.slug === slug);
  if (at < 0) notFound();
  const p = all[at];
  const next = all.length > 1 ? all[(at + 1) % all.length] : null;
  const shots = [...(p.img && !p.cutout ? [{ name: p.imgName, img: p.img }] : []), ...p.shots];
  const words = p.name.split(' ');
  const longest = Math.max(...words.map((w) => w.length));
  // long words get a smaller size so they stay inside their column
  const size = { '--size': `${Math.min(11, 88 / longest)}vw`, '--phone': `${Math.min(22, 170 / longest)}vw` } as CSSProperties;
  let letter = 0;
  const screen = (s: (typeof shots)[number], i: number) => (
    <span key={s.img.src} className="screen"><Img pic={s.img} alt={`${p.name}, ${s.name ? s.name.toLowerCase() : 'screenshot'}`} sizes="(max-width: 900px) 80vw, 42vw" eager={i < 2} /></span>
  );
  return (
    <div className="page">
      <header className="head"><Nav /></header>
      <main className="study">
        <div className="wrap opening">
          <div className="telling">
            <h1 aria-label={p.name} style={size}>
              {words.map((w, i) => (
                <Fragment key={i}>
                  {i > 0 && ' '}
                  <span className="word" aria-hidden="true">{[...w].map((c, j) => <span key={j} className="letter" style={{ animationDelay: `${letter++ * 0.05}s` }}>{c}</span>)}</span>
                </Fragment>
              ))}
            </h1>
            <p className="late">{p.overview || p.text}</p>
            <div className="actions late">
              {p.live && <a href={p.live} className="solid">Visit the live site</a>}
              {p.code && <a href={p.code}>See the code</a>}
            </div>
          </div>
          {shots.length > 0 ? <div className={shots.length > 1 ? 'fanned two' : 'fanned'}>{shots.slice(0, 2).map(screen)}</div> : <Tile project={p} eager />}
        </div>
        {shots.length > 2 && <div className="wrap more-screens">{shots.slice(2).map((s, i) => screen(s, i + 2))}</div>}
        <div className="wrap pile">
          {p.built.length > 0 && <Points title="What I built" items={p.built} />}
          {p.solved.length > 0 && <Points title="Problems I solved" items={p.solved} tone="dark" />}
          {p.stack && (
            <section className="sheet-card fill">
              <h2 className="big">Made with</h2>
              <ul className="tags">{p.stack.split(',').map((t) => <li key={t}>{t.trim()}</li>)}</ul>
            </section>
          )}
        </div>
        {next && (
          <section aria-label="Next project" className="wrap onward">
            <Go href={`/projects/${next.slug}`}>
              <span className="big">Next, see {next.name}</span>
              {next.img && <Img pic={next.img} alt="" sizes="(max-width: 900px) 80vw, 40vw" />}
            </Go>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}

function Points({ title, items, tone }: { title: string; items: { title: string; text: string }[]; tone?: 'dark' }) {
  return (
    <section className={tone ? `sheet-card ${tone}` : 'sheet-card'}>
      <h2 className="big">{title}</h2>
      <div className="points" style={{ '--cols': items.length === 3 ? 3 : Math.min(items.length, 2) } as CSSProperties}>
        {items.map((b) => <div key={b.title}><h3 className="mid">{b.title}</h3><p>{b.text}</p></div>)}
      </div>
    </section>
  );
}
