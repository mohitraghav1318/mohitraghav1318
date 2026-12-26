'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { MenuIcon } from '@/components/icons';
import { KINDS, schemas, type Kind } from '@/lib/schema';
import { site } from '@/lib/site';
import { deleteItem, reorder, saveItem, signOut, type Result } from './actions';
import { FieldInput } from './Fields';
import { blank, forms, words } from './forms';

export type Item = { id: string; slug: string; name: string; show: boolean; [key: string]: unknown };
type All = Record<Kind, Item[]>;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function Editor({ start }: { start: All }) {
  const [now, setNow] = useState(start); // what is on screen
  const [saved, setSaved] = useState(start); // what is on the site
  const [kind, setKind] = useState<Kind>('projects');
  const [id, setId] = useState(start.projects[0]?.id ?? '');
  const [editing, setEditing] = useState(false); // phones show the list or the form, not both
  const [menu, setMenu] = useState(false);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const items = now[kind];
  const at = Math.max(0, items.findIndex((x) => x.id === id));
  const item = items[at] as Item | undefined;
  const old = (x: Item) => saved[kind].find((y) => y.id === x.id);
  const dirty = item ? !same(item, old(item)) : false;
  const anyDirty = KINDS.some((k) => now[k].some((x) => !same(x, saved[k].find((y) => y.id === x.id))));

  useEffect(() => {
    if (!anyDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [anyDirty]);

  const clear = () => { setNote(''); setErrors({}); setAsking(false); };
  const put = (list: All, k: Kind, next: Item) => ({ ...list, [k]: list[k].map((x) => (x.id === next.id ? next : x)) });
  function open(k: Kind, to: string, form: boolean) { setKind(k); setId(to); setEditing(form); setMenu(false); clear(); if (form) window.scrollTo(0, 0); }
  function edit(key: string, value: unknown) {
    if (!item) return;
    setNow((n) => put(n, kind, { ...n[kind].find((x) => x.id === item.id)!, [key]: value }));
    setNote('');
    setErrors(({ [key]: _, ...rest }) => rest);
  }
  async function run(task: () => Promise<Result>, done: (r: Extract<Result, { ok: true }>) => void) {
    setBusy(true);
    try {
      const r = await task();
      if (r.ok) done(r); else { setNote(r.message); setErrors(r.errors ?? {}); }
    } catch { setNote('Could not reach the site. Check your connection and try again.'); }
    setBusy(false);
  }

  function add() {
    const next = { ...structuredClone(blank[kind]), id: crypto.randomUUID(), slug: '' } as unknown as Item;
    setNow({ ...now, [kind]: [next, ...items] });
    open(kind, next.id, true);
  }
  function save() {
    if (!item) return;
    const { id: itemId, slug: _, ...data } = item;
    const check = schemas[kind].safeParse(data);
    if (!check.success) {
      setErrors(Object.fromEntries(check.error.issues.map((i) => [String(i.path[0]), i.message])));
      return setNote('Not saved. Check the marked fields.');
    }
    const isNew = !old(item);
    run(() => saveItem(kind, itemId, isNew, check.data), ({ slug }) => {
      const kept = { ...item, ...check.data, slug: slug ?? item.slug } as Item;
      setNow((n) => put(n, kind, kept));
      setSaved((s) => (isNew ? { ...s, [kind]: [kept, ...s[kind]] } : put(s, kind, kept)));
      setErrors({});
      setNote('Saved. The site is up to date.');
    });
  }
  function discard() {
    if (!item) return;
    const before = old(item);
    if (before) { setNow(put(now, kind, before)); clear(); setNote('Changes discarded.'); return; }
    const rest = items.filter((x) => x.id !== item.id);
    setNow({ ...now, [kind]: rest });
    open(kind, rest[0]?.id ?? '', false);
  }
  function remove() {
    if (!item) return;
    const drop = () => {
      const without = (l: All) => ({ ...l, [kind]: l[kind].filter((x) => x.id !== item.id) });
      setNow(without); setSaved(without);
      open(kind, items.find((x) => x.id !== item.id)?.id ?? '', false);
    };
    if (old(item)) run(() => deleteItem(kind, item.id), drop); else drop();
  }
  function move(by: number) {
    const order = [...items];
    [order[at], order[at + by]] = [order[at + by], order[at]];
    const ids = order.map((x) => x.id);
    run(() => reorder(kind, ids.filter((x) => saved[kind].some((y) => y.id === x))), () => {
      setNow((n) => ({ ...n, [kind]: ids.map((x) => n[kind].find((y) => y.id === x)!) }));
      setSaved((s) => ({ ...s, [kind]: [...s[kind]].sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)) }));
      setNote('New order saved.');
    });
  }

  const live = saved[kind].filter((x) => x.show);
  const summary = kind === 'projects' ? `${live.length} on the site, ${live.filter((x) => x.home).length} on Home` : `${live.length} on the site`;
  const isNew = item ? !old(item) : false;
  const fields = item ? forms[item.learn ? 'learning' : kind] : [];
  const tabs = KINDS.map((k) => <button key={k} type="button" aria-pressed={k === kind} onClick={() => open(k, now[k][0]?.id ?? '', false)}>{words[k].title}</button>);
  const leave = <form action={signOut} onSubmit={(e) => { if (anyDirty && !window.confirm('You have unsaved changes. Sign out anyway?')) e.preventDefault(); }}><button>Sign out</button></form>;

  return (
    <div className={editing ? 'page full editor-page editing' : 'page full editor-page'}>
      <header className="head" onKeyDown={(e) => { if (e.key === 'Escape') setMenu(false); }}>
        <Link href="/" className="brand">{site.name}</Link>
        <div className={menu ? 'bar open' : 'bar'}><Link href="/">{site.name}</Link><button type="button" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu(!menu)}><MenuIcon open={menu} /></button></div>
        {menu && <nav className="sheet" aria-label="Admin"><div>{tabs}</div><div className="last"><a href="/" target="_blank" rel="noreferrer">View site</a>{leave}</div></nav>}
        <nav className="nav" aria-label="Admin">{tabs}<a className="push" href="/" target="_blank" rel="noreferrer">View site</a>{leave}</nav>
        <div className="wrap split top-row"><h1><span>{words[kind].title}</span></h1><div><p>{summary}</p><button type="button" className="solid" onClick={add}>Add a {words[kind].one}</button></div></div>
      </header>
      <main>
        <div className="wrap split work-area">
          <div className="list" role="group" aria-label={words[kind].title}>
            {items.map((x) => <button key={x.id} type="button" className="pick" aria-pressed={x === item} onClick={() => open(kind, x.id, true)}><span>{x.name || 'No name'}</span><small>{!same(x, old(x)) ? 'Not saved' : x.show ? '' : 'Hidden'}</small></button>)}
            {!items.length && <p>Nothing here yet. Add your first {words[kind].one}.</p>}
          </div>
          {item && (
            <div className="editor">
              <button type="button" className="txt back" onClick={() => setEditing(false)}>All {words[kind].many}</button>
              <h2 className="big">{item.name || 'No name'}</h2>
              <div className="tools-row">
                <button type="button" className="txt" disabled={busy || isNew || at === 0} onClick={() => move(-1)}>Move up</button>
                <button type="button" className="txt" disabled={busy || isNew || at === items.length - 1} onClick={() => move(1)}>Move down</button>
                {!item.learn && <button type="button" className="txt" disabled={busy} onClick={() => setAsking(true)}>Delete</button>}
              </div>
              {asking && <div role="alert" className="ask"><p>Delete {item.name || 'this'}? You can’t undo this.</p><div className="actions"><button type="button" className="solid" disabled={busy} onClick={remove}>Delete</button><button type="button" className="txt" onClick={() => setAsking(false)}>Keep it</button></div></div>}
              <div className="fields">{fields.map((f) => <FieldInput key={`${item.id}-${f.key || f.label}`} field={f} value={item[f.key]} ground={(item.ground as string) ?? '#DDE4E1'} error={f.key ? errors[f.key] : undefined} set={(v) => edit(f.key, v)} />)}</div>
              <div className="savebar">
                <button type="button" className="solid" disabled={busy} onClick={save}>{busy ? 'Working' : 'Save changes'}</button>
                {dirty && !busy && <button type="button" className="txt" onClick={discard}>Discard</button>}
                <p role="status">{note || (dirty ? 'You have unsaved changes.' : 'Everything is saved.')}</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
