'use client';
import { useState } from 'react';
import { site } from '@/lib/site';

const topics = [
  { name: 'An internship', tone: '#A9BBD6', subject: 'Internship', text: 'Hi Mohit,\n\nWe have an internship at\n\nThe work would be\n\nIt starts in\n' },
  { name: 'A freelance project', tone: '#E0A69D', subject: 'Freelance project', text: 'Hi Mohit,\n\nI need help building\n\nIt should be ready by\n\nMy budget is around\n' },
  { name: 'A college event', tone: '#E3CF62', subject: 'College event', text: 'Hi Mohit,\n\nWe are planning\n\nIt takes place on\n\nWe would like you to\n' },
  { name: 'Something else', tone: '#A5CDBB', subject: 'Hello', text: 'Hi Mohit,\n\n' },
];

export function Composer() {
  const [at, setAt] = useState(0);
  const [typed, setTyped] = useState<string | null>(null); // kept when the topic changes
  const [copied, setCopied] = useState('Copy my address');
  const cur = topics[at];
  const message = typed ?? cur.text;
  const mail = `mailto:${site.email}?subject=${encodeURIComponent(cur.subject)}&body=${encodeURIComponent(message.replace(/\n/g, '\r\n'))}`;
  async function copy() {
    try { await navigator.clipboard.writeText(site.email); setCopied('Address copied'); } catch { setCopied('Could not copy. Select the address above'); }
  }
  return (
    <section aria-label="Write to me" className="wrap composer">
      <h2 className="big">What’s it about?</h2>
      <div className="split">
        <div role="group" aria-label="Topic" className="names">
          {topics.map((t, i) => <button key={t.name} type="button" className="pick" aria-pressed={i === at} onClick={() => setAt(i)}>{t.name}</button>)}
        </div>
        <div>
          <div className="mailtone" style={{ background: cur.tone }}><div>
            <p><span>To</span> {site.email}</p>
            <p><span>Subject</span> <b>{cur.subject}</b></p>
            <textarea aria-label="Your message" rows={8} value={message} onChange={(e) => setTyped(e.target.value)} />
          </div></div>
          <div className="actions"><a href={mail} className="solid">Open in your email app</a><button type="button" className="more" onClick={copy}><span aria-live="polite">{copied}</span></button></div>
        </div>
      </div>
    </section>
  );
}
