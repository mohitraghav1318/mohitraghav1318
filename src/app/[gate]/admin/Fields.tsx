'use client';
import { useState } from 'react';
import { Img } from '@/components/Img';
import { COLOURS, type Part, type Picture } from '@/lib/schema';
import { uploadPicture } from './actions';
import type { Field } from './forms';

type Shot = { name: string; img: Picture };
type Props = { field: Field; value: unknown; ground: string; error?: string; set: (v: unknown) => void };

function Upload({ label, use }: { label: string; use: (p: Picture) => void }) {
  const [state, setState] = useState<{ busy?: boolean; error?: string }>({});
  async function pick(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = ''; // so the same file can be chosen again
    if (!file) return;
    if (file.size > 4_000_000) return setState({ error: 'Use a picture under 4 MB.' });
    setState({ busy: true });
    const form = new FormData();
    form.set('file', file);
    try {
      const out = await uploadPicture(form);
      if ('error' in out) return setState({ error: out.error });
      use(out.picture);
      setState({});
    } catch { setState({ error: 'The picture did not upload. Try again.' }); }
  }
  return (
    <div>
      <label className={state.busy ? 'txt file busy' : 'txt file'}>{state.busy ? 'Uploading' : label}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={state.busy} onChange={(e) => pick(e.target)} /></label>
      {state.error && <p className="err" role="alert">{state.error}</p>}
    </div>
  );
}

function Preview({ pic, ground, small }: { pic: Picture | null; ground: string; small?: boolean }) {
  // the box keeps the picture's shape inside a fixed frame
  const max = small ? { w: 130, h: 80 } : { w: 204, h: 124 };
  const width = pic ? Math.min(max.w, (max.h * pic.w) / pic.h) : 0;
  return <div className={small ? 'preview small' : 'preview'} style={{ background: ground }}>{pic && <div style={{ width }}><Img key={pic.src} pic={pic} alt="Current picture" sizes={`${max.w}px`} /></div>}</div>;
}

export function FieldInput({ field: f, value, ground, error, set }: Props) {
  const id = `field-${f.key}`;
  const notes = [f.hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  const common = { id, className: 'fld', 'aria-describedby': notes, 'aria-invalid': Boolean(error) };
  return (
    <div>
      {f.type === 'heading' && <h3 className="mid">{f.label}</h3>}
      {f.type === 'text' && <><label className="lab" htmlFor={id}>{f.label}</label><input {...common} type="text" value={value as string} onChange={(e) => set(e.target.value)} /></>}
      {f.type === 'area' && <><label className="lab" htmlFor={id}>{f.label}</label><textarea {...common} value={value as string} onChange={(e) => set(e.target.value)} /></>}
      {f.type === 'check' && <label className="chk"><input type="checkbox" checked={value as boolean} aria-describedby={notes} onChange={(e) => set(e.target.checked)} />{f.label}</label>}
      {f.type === 'image' && (
        <><span className="lab">{f.label}</span><div className="picture"><Preview pic={value as Picture | null} ground={ground} /><div><Upload label={value ? 'Replace picture' : 'Add a picture'} use={set} />{Boolean(value) && <button type="button" className="txt" onClick={() => set(null)}>Remove picture</button>}</div></div></>
      )}
      {f.type === 'colour' && (
        <><span className="lab">{f.label}</span><div role="group" aria-label={f.label} className="swatches">
          {COLOURS.map((c) => <button key={c.hex} type="button" aria-label={c.name} aria-pressed={c.hex === value} style={{ background: c.hex }} onClick={() => set(c.hex)} />)}
        </div></>
      )}
      {f.type === 'choice' && (
        <><label className="lab" htmlFor={id}>{f.label}</label><select {...common} value={value as string} onChange={(e) => set(e.target.value)}>{f.options?.map((o) => <option key={o}>{o}</option>)}</select></>
      )}
      {f.type === 'parts' && <Parts field={f} value={value as Part[]} set={set} />}
      {f.type === 'shots' && <Shots field={f} value={value as Shot[]} ground={ground} set={set} />}
      {f.hint && <p className="hint" id={`${id}-hint`}>{f.hint}</p>}
      {error && <p className="err" id={`${id}-error`} role="alert">{error}</p>}
    </div>
  );
}

function Parts({ field, value, set }: { field: Field; value: Part[]; set: (v: Part[]) => void }) {
  const put = (i: number, p: Partial<Part>) => set(value.map((q, j) => (j === i ? { ...q, ...p } : q)));
  return (
    <><span className="lab">{field.label}</span>
      {value.map((q, i) => (
        <div key={i} className="one-part">
          <input className="fld strong" type="text" aria-label="Title" placeholder="Title" value={q.title} onChange={(e) => put(i, { title: e.target.value })} />
          <textarea className="fld" aria-label="Text" placeholder="Text" value={q.text} onChange={(e) => put(i, { text: e.target.value })} />
          <button type="button" className="txt" aria-label={`Remove ${q.title || 'this part'}`} onClick={() => set(value.filter((_, j) => j !== i))}>Remove</button>
        </div>
      ))}
      <div className="add"><button type="button" className="txt" onClick={() => set([...value, { title: '', text: '' }])}>{field.add}</button></div></>
  );
}

function Shots({ field, value, ground, set }: { field: Field; value: Shot[]; ground: string; set: (v: Shot[]) => void }) {
  return (
    <><span className="lab">{field.label}</span>
      {value.map((q, i) => (
        <div key={q.img.src} className="one-shot">
          <Preview pic={q.img} ground={ground} small />
          <input className="fld" type="text" aria-label="Button name" placeholder="Button name" value={q.name} onChange={(e) => set(value.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
          <button type="button" className="txt" aria-label={`Remove ${q.name || 'this screenshot'}`} onClick={() => set(value.filter((_, j) => j !== i))}>Remove</button>
        </div>
      ))}
      <div className="add"><Upload label="Add a screenshot" use={(img) => set([...value, { name: '', img }])} /></div></>
  );
}
