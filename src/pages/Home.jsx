import { Link } from 'react-router-dom';
import Line from '../components/pf/Line';
import Photo from '../components/pf/Photo';
import Shot from '../components/pf/Shot';
import FooterCta from '../components/pf/FooterCta';
import useDocumentMeta from '../hooks/useDocumentMeta';
import { site, home, images, projects, experience, skills, ui } from '../data/site';
import { projectPath, projectSlug } from '../data/projects';

const Check = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <path d="M3.5 9.5l3.5 3.5 7.5-8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const icons = {
  'Backend & databases': (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <ellipse cx="13" cy="6" rx="8" ry="3" />
      <path d="M5 6v7c0 1.7 3.6 3 8 3s8-1.3 8-3V6M5 13v7c0 1.7 3.6 3 8 3s8-1.3 8-3v-7" />
    </svg>
  ),
  Frontend: (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="4.5" width="20" height="17" rx="2.5" />
      <path d="M3 9.5h20M7 7h.01M10 7h.01" strokeLinecap="round" />
    </svg>
  ),
  'AI & ML tooling': (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M13 3v4M13 19v4M3 13h4M19 13h4M6 6l2.8 2.8M17.2 17.2L20 20M20 6l-2.8 2.8M8.8 17.2L6 20" strokeLinecap="round" />
      <circle cx="13" cy="13" r="3.2" />
    </svg>
  ),
};

// The paper slip the hero device prints: receipt-style, all from site.js.
function Slip() {
  const s = home.slip;
  return (
    <div className="slip">
      <p className="slip-title">{s.title}</p>
      <p className="slip-sub">{s.sub}</p>
      <p className="slip-h">{s.heading}</p>
      <ul className="slip-rows">
        {s.rows.map(([k, v]) => (
          <li key={k}>
            <span>{k}</span>
            <i aria-hidden="true" />
            <span>{v}</span>
          </li>
        ))}
      </ul>
      <ul className="slip-rows slip-total">
        <li>
          <span>{s.strongest[0]}</span>
          <i aria-hidden="true" />
          <span>{s.strongest[1]}</span>
        </li>
        <li>
          <span>{s.projects}</span>
          <i aria-hidden="true" />
          <span>{projects.length}</span>
        </li>
      </ul>
      <p className="slip-stamp">
        <Check />
        {s.stamp}
      </p>
      <span className="slip-code" aria-hidden="true" />
    </div>
  );
}

export default function Home() {
  useDocumentMeta();
  const featured = projects.filter((p) => p.featured).slice(0, home.work.count);
  const now = experience.filter((e) => !e.hidden);
  const strengths = home.strengths.groups.map((t) => skills.find((g) => g.title === t)).filter(Boolean);

  return (
    <>
      <main id="main" tabIndex={-1}>
        {/* ── hero: copy left, amber panel with the status device right ── */}
        <section className="hero">
          <div className="hero-l">
            <h1 className="hero-h display">
              {home.headline.map((line) => (
                <Line key={line}>{line}</Line>
              ))}
            </h1>
            <p className="hero-sub">
              {home.intro.before}
              <b>{home.intro.name}</b>
              {home.intro.after}
            </p>
            <div className="intro-cta">
              {home.ctas.map((c) => (
                <Link key={c.to} className={`pill ${c.solid ? 'solid' : 'line'}`} to={c.to}>
                  {c.label}
                </Link>
              ))}
            </div>
            <ul className="checks">
              {home.checks.map((c) => (
                <li key={c}>
                  <Check />
                  {c}
                </li>
              ))}
            </ul>
          </div>

          <div className="hero-r">
            <figure className="device" aria-label={`${home.device}. ${home.slip.title}, ${home.slip.sub}.`}>
              <div className="device-top">
                <span className="device-led" aria-hidden="true" />
                <span>{home.device}</span>
                <span className="device-grille" aria-hidden="true" />
              </div>
              <div className="device-slot">
                <Slip />
              </div>
            </figure>
          </div>
        </section>

        {/* ── strengths band ── */}
        <section className="band" aria-labelledby="str-h">
          <div className="shell">
            <div className="band-top">
              <h2 className="hd" id="str-h">
                <Line>{home.strengths.title}</Line>
              </h2>
              <p className="band-text">{home.strengths.text}</p>
            </div>
            <div className="cards">
              {strengths.map((g) => (
                <article className="card rv" key={g.title}>
                  <span className="card-i">{icons[g.title]}</span>
                  <h3>{g.title}</h3>
                  <p>{g.note}</p>
                  <p className="card-items">{g.items.join(', ')}</p>
                </article>
              ))}
            </div>
            <div className="more">
              <Link className="pill line" to="/skills">
                {home.strengths.all}
              </Link>
            </div>
          </div>
        </section>

        {/* ── selected work: framed screenshots, alternating sides ── */}
        <section className="sec" id="work" aria-labelledby="work-h">
          <div className="shell">
            <div className="sec-top">
              <h2 className="hd" id="work-h">
                <Line>{home.work.title}</Line>
              </h2>
            </div>
            <div className="feats">
              {featured.map((p, i) => (
                <article className={`feat rv${i % 2 ? ' flip' : ''}`} key={projectSlug(p)}>
                  <div className="browser">
                    <div className="browser-bar" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <span>{p.live ? p.live.replace(/^https?:\/\//, '').replace(/\/$/, '') : p.title}</span>
                    </div>
                    <div className="browser-shot">
                      {p.img && <Shot src={p.img} alt={`${p.title} screenshot`} sizes="(max-width: 900px) 92vw, 640px" eager={i === 0} />}
                    </div>
                  </div>
                  <div className="feat-t">
                    <p className="feat-tag">{p.tag.replace(' · ', ', ')}</p>
                    <h3 className="display">{p.title}</h3>
                    <p>{p.blurb}</p>
                    <ul className="wk-tags" aria-label={`${p.title} stack`}>
                      {p.chips.slice(0, 5).map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                    <div className="feat-links">
                      <Link className="pill line" to={projectPath(p)} aria-label={`${home.work.open}: ${p.title}`}>
                        {home.work.open}
                      </Link>
                      {p.live && (
                        <a className="txt-link" href={p.live} target="_blank" rel="noopener noreferrer">
                          {ui.project.live} ↗
                        </a>
                      )}
                      {p.github && (
                        <a className="txt-link" href={p.github} target="_blank" rel="noopener noreferrer">
                          {ui.project.code} ↗
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <div className="more">
              <Link className="pill solid" to="/projects">
                {home.work.all}
              </Link>
            </div>
          </div>
        </section>

        {/* ── now ── */}
        <section className="sec" id="now" aria-labelledby="now-h">
          <div className="shell">
            <div className="sec-top">
              <h2 className="hd" id="now-h">
                <Line>{home.now.title}</Line>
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

        {/* ── about ── */}
        <section className="sec" id="about" aria-labelledby="about-h">
          <div className="shell">
            <div className="about">
              <figure className="rv">
                <div className="frame about-img">
                  <Photo image={images.portrait} sizes="(max-width: 900px) 70vw, 380px" />
                </div>
              </figure>
              <div>
                <h2 className="hd" id="about-h">
                  <Line>{home.about.title}</Line>
                </h2>
                <p className="about-p" data-lines="">
                  {home.about.text}
                </p>
                <p className="about-place">Based in {site.location}</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <FooterCta cta={home.cta} />
    </>
  );
}
