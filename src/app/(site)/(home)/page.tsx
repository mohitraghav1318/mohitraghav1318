import { Footer } from '@/components/Footer';
import { Hero, type HeroWord } from '@/components/Hero';
import { Img } from '@/components/Img';
import { Jobs } from '@/components/Jobs';
import { SelectedWork } from '@/components/SelectedWork';
import { getContent } from '@/lib/content';
import { photos } from '@/lib/site';
import { Go } from '@/components/Go';

// Which project stands behind each word in the hero. A word stays plain text if its project is removed.
const words = [
  { word: 'backends', slug: 'sakhi-setu', line: 'Sakhi Setu: courses, shops and buy requests on Express and PostgreSQL.' },
  { word: 'interfaces', slug: 'trikon-hackathon-platform', line: 'TRIKON 3.0: the website of my college’s 28-hour hackathon.' },
  { word: 'AI tools', slug: 'hikaricv', line: 'HikariCV: interview questions and a study plan made from your resume.' },
];

export default async function Home() {
  const [projects, roles] = await Promise.all([getContent('projects'), getContent('experience')]);
  const chosen = projects.filter((p) => p.home);
  const hero = words.map(({ word, slug, line }) => {
    const p = projects.find((x) => x.slug === slug);
    return p?.img ? { word, line, img: p.img, ground: p.ground } : { word };
  }) as [HeroWord, HeroWord, HeroWord];
  return (
    <div className="page">
      <Hero words={hero} />
      <main>
        {chosen.length > 0 && <SelectedWork projects={chosen} total={projects.length} />}
        <section className="wrap first">
          <h2 className="big">Databases, APIs and auth come first.</h2>
          <div className="thirds">
            <div><h3 className="mid">Backend</h3><p>Node.js, Express and Django, with PostgreSQL, MongoDB and Supabase behind them. My strongest side.</p></div>
            <div><h3 className="mid">Frontend</h3><p>React and Next.js in TypeScript or JavaScript, styled with SCSS and moved with GSAP.</p></div>
            <div><h3 className="mid">AI tools</h3><p>Python, LangChain and FAISS, running on Groq and Gemini.</p></div>
          </div>
          <Go href="/skills" className="more">See all my skills</Go>
        </section>
        <section className="wrap split now">
          <div className="fillphoto"><Img pic={photos.laptop} alt="Mohit working on a laptop at the TRIKON 3.0 hackathon" sizes="(max-width: 820px) 100vw, 43vw" cover position="57% 50%" /></div>
          <div>
            <h2 className="big">Where I am now</h2>
            <Jobs roles={roles} />
            <Go href="/experience" className="more">See my full experience</Go>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
