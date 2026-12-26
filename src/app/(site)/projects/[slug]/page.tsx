import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/Footer';
import { PageHead } from '@/components/PageHead';
import { Shots } from '@/components/Shots';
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
  // long names get a smaller size so they stay on one line; on a phone they wrap between words
  const size = Math.max(6, Math.min(12.1, 145.6 / p.name.length));
  const phone = Math.min(18, 142 / Math.max(...p.name.split(' ').map((w) => w.length)));
  return (
    <div className="page">
      <PageHead title={p.name} size={size} phone={phone}>
        <div className="wrap split intro case">
          <div className="actions">
            {p.live && <a href={p.live} className="solid">Visit the live site</a>}
            {p.code && <a href={p.code}>See the code</a>}
          </div>
          <p>{p.overview || p.text}</p>
        </div>
      </PageHead>
      <main>
        {shots.length > 0 ? <Shots shots={shots} ground={p.ground} project={p.name} /> : <div className="wrap shots"><Tile project={p} eager /></div>}
        {p.built.length > 0 && (
          <section className="wrap split built">
            <h2 className="big">What I built</h2>
            <div>{p.built.map((b) => <div key={b.title} className="part"><h3 className="mid">{b.title}</h3><p>{b.text}</p></div>)}</div>
          </section>
        )}
        {p.solved.length > 0 && (
          <section className="solved"><div className="wrap">
            <h2 className="big">Problems I solved</h2>
            <div className="split">{p.solved.map((b) => <div key={b.title}><h3 className="mid">{b.title}</h3><p>{b.text}</p></div>)}</div>
          </div></section>
        )}
        {p.stack && <section className="wrap split made"><h2 className="big">Made with</h2><p className="mid">{p.stack}</p></section>}
        {next && (
          <section aria-label="Next project" className="wrap next">
            <Go href={`/projects/${next.slug}`} className="item split"><span className="pname big">Next, see {next.name}</span><Tile project={next} /></Go>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
