import { Link } from 'react-router-dom';
import Line from '../components/pf/Line';
import FooterCta from '../components/pf/FooterCta';
import useDocumentMeta from '../hooks/useDocumentMeta';
import { projects, skills, skillsPage as page } from '../data/site';

// How many projects list a tool in their chips (case and punctuation ignored).
const norm = (t) => t.toLowerCase().replace(/[^a-z0-9+#]/g, '');
const usage = new Map();
projects.forEach((p) => new Set(p.chips.map(norm)).forEach((c) => usage.set(c, (usage.get(c) || 0) + 1)));
const usedIn = (tool) => usage.get(norm(tool)) || 0;

function Tools({ items }) {
  return (
    <ul className="tools">
      {items.map((it) => {
        const n = usedIn(it);
        return (
          <li key={it}>
            {it}
            {n > 0 && (
              <span className="tools-n" aria-label={`, used in ${n} project${n > 1 ? 's' : ''}`}>
                {n}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function Skills() {
  useDocumentMeta('Skills | Mohit Raghav', 'The stack Mohit Raghav works with: Node.js, Django, React, Next.js, databases and AI tooling.');
  const { stack } = page;
  const groups = skills.filter((g) => g.tag !== 'In progress');
  const learning = skills.find((g) => g.tag === 'In progress');

  return (
    <>
      <main id="main" tabIndex={-1}>
        {/* ── head: copy left, the layered stack on the amber panel right ── */}
        <section className="hero hero-page">
          <div className="hero-l">
            <div className="kick lbl intro-k">
              <i />
              <span>{page.kicker}</span>
            </div>
            <h1 className="hero-h display">
              <Line>
                {page.title}
                <span className="dot">.</span>
              </Line>
            </h1>
            <p className="hero-sub">
              {page.lede.before}
              <b>{page.lede.strong}</b>
            </p>
            <div className="intro-cta">
              {page.ctas.map((c) => (
                <Link key={c.to} className={`pill ${c.solid ? 'solid' : 'line'}`} to={c.to}>
                  {c.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="hero-r">
            <figure className="stack">
              <figcaption className="stack-cap">{stack.label}</figcaption>
              <div className="stack-body">
                <ol className="stack-layers">
                  {stack.layers.map((l) => (
                    <li className={`layer${l.strong ? ' strong' : ''}`} key={l.name}>
                      <div className="layer-top">
                        <span className="layer-name">{l.name}</span>
                        {l.strong && <span className="layer-badge">{stack.strongLabel}</span>}
                      </div>
                      <p>{l.items.join(', ')}</p>
                    </li>
                  ))}
                </ol>
                <div className="plug">
                  <span className="layer-name">{stack.plug.name}</span>
                  <p>{stack.plug.items.join(', ')}</p>
                </div>
              </div>
            </figure>
          </div>
        </section>

        {/* ── every group ── */}
        <section className="sec tight" aria-labelledby="all-h">
          <div className="shell">
            <div className="band-top">
              <h2 className="hd" id="all-h">
                <Line>{page.all.title}</Line>
              </h2>
              <p className="band-text">{page.all.text}</p>
            </div>
            <div className="sk-grid">
              {groups.map((g) => (
                <article className={`sk-card rv${g.highlight ? ' strong' : ''}`} key={g.title}>
                  <div className="sk-card-top">
                    <h3>{g.title}</h3>
                    {g.tag && <span className="layer-badge">{g.tag}</span>}
                  </div>
                  <p>{g.note}</p>
                  <Tools items={g.items} />
                </article>
              ))}
            </div>
            {learning && (
              <div className="learning rv">
                <span className="learning-l">
                  <i aria-hidden="true" />
                  {page.all.learning}
                </span>
                <span>{learning.items.join(', ')}</span>
              </div>
            )}
          </div>
        </section>
      </main>
      <FooterCta cta={page.footer} />
    </>
  );
}
