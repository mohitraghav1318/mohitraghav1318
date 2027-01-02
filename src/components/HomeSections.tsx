import { when } from '@/lib/dates';
import { lines, type Project, type Role, type SkillGroup } from '@/lib/schema';
import { Go } from './Go';
import { Img } from './Img';

// The three projects told in full. One that is hidden or has no picture is left out.
const cases = [
  { slug: 'sakhi-setu', tone: 'plain', text: 'Women in rural Self Help Groups learn a skill from video lessons in Hindi, then open a shop and sell what they make.', built: ['Video courses with an AI helper for doubts', 'A shop for each member, with buy requests', 'Separate access for members, buyers and admins'] },
  { slug: 'hikaricv', tone: 'dark', text: 'Upload a resume and a job description. It tells you how well you match, what you may be asked and how to prepare.', built: ['An interview report with a match score', 'A resume rewritten for that job, as a PDF', 'Email-verified accounts and rate limits'] },
  { slug: 'eureka-society', tone: 'fill', text: 'The public site and working tools of a technical society at my college, where I am Technical Head.', built: ['Bulk mail with a personal attachment for each person', 'Access roles and audit logs', 'A hiring portal, built by a junior I guided'] },
];
const skillTitles = [['backend-and-databases', 'Backend'], ['frontend', 'Frontend'], ['ai-tools', 'AI tools']];
const strip = ['Node.js', 'Express', 'Django', 'PostgreSQL', 'MongoDB', 'Supabase', 'React', 'Next.js', 'TypeScript', 'Python', 'LangChain', 'Docker'];

export function HomeSections({ projects, roles, groups }: { projects: Project[]; roles: Role[]; groups: SkillGroup[] }) {
  const run = strip.map((w) => <span key={w}>{w}<i>/</i></span>);
  return (
    <main className="below">
      <section id="projects" className="close">
        <div className="head-row reveal"><h2>Three projects, up close.</h2><Go href="/projects" className="cta">See all {projects.length} projects</Go></div>
        <div className="cards">
          {cases.map((c) => {
            const p = projects.find((x) => x.slug === c.slug);
            return p?.img ? (
              <article key={c.slug} className={`card ${c.tone}`}>
                <div className="telling">
                  <h3>{p.name}</h3>
                  <p className="lede">{c.text}</p>
                  <ul>{c.built.map((b) => <li key={b}>{b}</li>)}</ul>
                  <p className="stack"><strong>Built with:</strong> {p.stack}</p>
                  <div><Go href={`/projects/${p.slug}`} className="cta plain" aria-label={`Read the ${p.name} case study`}>Read the case study</Go></div>
                </div>
                <div className="picture"><Img pic={p.img} alt={`${p.name} website`} sizes="(max-width: 900px) 90vw, 55vw" cover position="left top" /></div>
              </article>
            ) : null;
          })}
        </div>
      </section>

      <div className="strip" aria-hidden="true"><div>{run}{run}</div></div>

      <section className="skills">
        <h2 className="reveal">What I work with.</h2>
        {skillTitles.map(([slug, title]) => {
          const g = groups.find((x) => x.slug === slug);
          return g ? (
            <div key={slug} className="skill reveal">
              <h3>{title}</h3>
              <div><p>{g.note}</p><ul>{lines(g.items).map((x) => <li key={x}>{x}</li>)}</ul></div>
            </div>
          ) : null;
        })}
        <Go href="/skills" className="cta fill">See all my skills</Go>
      </section>

      <section className="history">
        <h2 className="reveal">Where I&apos;ve been working.</h2>
        <div className="roles-list">
          {roles.map((r) => (
            <Go key={r.id} href="/experience" className="role reveal">
              <span className="date">{when(r.start, r.end).replace(/^s/, 'S')}</span>
              <span className="org">{r.name}</span>
              <span className="what"><strong>{r.role}</strong>{r.brief || r.text}</span>
            </Go>
          ))}
        </div>
        <Go href="/experience" className="cta">See my full experience</Go>
      </section>
    </main>
  );
}
