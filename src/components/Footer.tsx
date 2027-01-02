'use client';
import { useState } from 'react';
import { site } from '@/lib/site';
import { SmokeName } from './SmokeName';

const reasons = [
  { label: 'I have a job', subject: 'A job opening', text: 'Tell me about the role and your team. I will reply with my resume and the work that fits it.' },
  { label: 'I have an internship', subject: 'An internship', text: 'I study AI and ML at MIET and currently intern at Bexra. Tell me the dates and the stack.' },
  { label: 'I need a website', subject: 'A project', text: 'Tell me what your business needs. I can build the pages, the server, payments and an admin panel.' },
];

// `short` leaves out the questions, for the page that already has a message form.
export function Footer({ short = false }: { short?: boolean }) {
  const [at, setAt] = useState(2);
  const cur = reasons[at];
  return (
    <footer className="hfoot">
      {!short && (
        <div className="ask-me">
          <h2>What brings you here?</h2>
          <div role="group" aria-label="Reason for writing" className="reasons">
            {reasons.map((r, i) => <button key={r.label} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{r.label}</button>)}
          </div>
          <div className="reply" aria-live="polite">
            <p>{cur.text}</p>
            <a className="cta fill" href={`mailto:${site.email}?subject=${encodeURIComponent(cur.subject)}`}>Email me</a>
          </div>
        </div>
      )}
      <SmokeName name={site.name} />
      <div className="foot-row">
        <div>{site.profiles.map((p) => <a key={p.name} href={p.href}>{p.name}</a>)}</div>
        <span>{site.place}</span>
      </div>
    </footer>
  );
}
