import { Link } from 'react-router-dom';
import Photo from '../components/pf/Photo';
import Shot from '../components/pf/Shot';
import FooterCta from '../components/pf/FooterCta';
import useDocumentMeta from '../hooks/useDocumentMeta';
import { site, home, images, projects, experience } from '../data/site';
import { projectPath, projectSlug } from '../data/projects';

export default function Home() {
  useDocumentMeta();
  const featured = projects.filter((p) => p.featured).slice(0, home.work.count);
  const now = experience.filter((e) => !e.hidden);

  return (
    <>
      <main id="main" tabIndex={-1}>
        <section className="hero">
          <div className="shell hero-shell">
            <h1 className="hero-name" aria-label={site.name}>
              {home.nameLines.map((line, i) => (
                <span key={line} aria-hidden="true">
                  {i > 0 && ' '}
                  {line}
                  {i === home.nameLines.length - 1 && <i className="caret" />}
                </span>
              ))}
            </h1>
            <div className="hero-rule" aria-hidden="true" />

            <div className="hero-row">
              <div className="frame hero-photo">
                <Photo image={images.portrait} eager sizes="(max-width: 640px) 112px, 200px" />
              </div>

              <div className="hero-copy">
                <p className="hero-role">{home.role}</p>
                <p className="hero-lead">{home.lead}</p>
                <div className="intro-cta">
                  {home.ctas.map((c) => (
                    <Link key={c.to} className={`pill ${c.solid ? 'solid' : 'line'}`} to={c.to}>
                      {c.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="hero-meta">
                <p className="status">
                  <i aria-hidden="true" />
                  <span>{home.status}</span>
                </p>
                <p className="hero-place">Based in {site.location}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="sec tight" id="work" aria-labelledby="work-h">
          <div className="shell">
            <div className="sec-top">
              <h2 className="hd" id="work-h">
                {home.work.title}
              </h2>
            </div>
            <ul className="wk-list">
              {featured.map((p, i) => (
                <li className="wk rv" key={projectSlug(p)}>
                  <div className="frame wk-shot">
                    {p.img && <Shot src={p.img} alt="" sizes="(max-width: 700px) 92vw, 520px" eager={i === 0} />}
                  </div>
                  <div>
                    <h3>
                      <Link className="wk-link" to={projectPath(p)}>
                        {p.title}
                      </Link>
                    </h3>
                    <p>{p.blurb}</p>
                    <ul className="wk-tags" aria-label={`${p.title} stack`}>
                      {p.chips.slice(0, 4).map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ul>
            <div className="more">
              <Link className="pill line" to="/projects">
                {home.work.all}
              </Link>
            </div>
          </div>
        </section>

        <section className="sec" id="now" aria-labelledby="now-h">
          <div className="shell">
            <div className="sec-top">
              <h2 className="hd" id="now-h">
                {home.now.title}
              </h2>
            </div>
            <ul className="now">
              {now.map((e) => (
                <li className="rv" key={e.role + e.org}>
                  <span className="now-when">{e.when}</span>
                  <span className="now-role">
                    {e.role}, <span>{e.org}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="more">
              <Link className="pill line" to="/experience">
                {home.now.all}
              </Link>
            </div>
          </div>
        </section>

        <section className="sec" id="about" aria-labelledby="about-h">
          <div className="shell">
            <div className="sec-top">
              <h2 className="hd" id="about-h">
                {home.about.title}
              </h2>
            </div>
            <div className="about">
              <p className="about-p" data-lines="">
                {home.about.text}
              </p>
              <figure className="rv">
                <div className="frame about-img">
                  <Photo image={images.laptop} sizes="(max-width: 900px) 92vw, 480px" />
                </div>
                <figcaption>{images.laptop.caption}</figcaption>
              </figure>
            </div>
          </div>
        </section>
      </main>

      <FooterCta cta={home.cta} />
    </>
  );
}
