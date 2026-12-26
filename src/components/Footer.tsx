import { site } from '@/lib/site';

export function Footer({ short = false }: { short?: boolean }) {
  return (
    <footer className={short ? 'foot short' : 'foot'}>
      {!short && (
        <div className="wrap split">
          <p className="mid open-to">Open to internships and freelance projects.</p>
          <div>
            <a className="mail" href={`mailto:${site.email}`}>{site.email}</a>
            <div className="profiles">
              {site.profiles.map((p) => <a key={p.name} href={p.href}>{p.name}</a>)}
              <span>{site.place}</span>
            </div>
          </div>
        </div>
      )}
      <p className="wrap hello"><span>Say hello</span></p>
    </footer>
  );
}
