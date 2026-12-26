'use client';
import { useState } from 'react';
import { when } from '@/lib/dates';
import type { Role } from '@/lib/schema';
import { ToggleIcon } from './icons';

export function Jobs({ roles }: { roles: Role[] }) {
  const [at, setAt] = useState(0);
  return roles.map((r, i) => (
    <div key={r.id} className="job">
      <h3><button type="button" aria-expanded={at === i} aria-controls={`job-${r.slug}`} onClick={() => setAt(at === i ? -1 : i)}><span>{r.name}</span><ToggleIcon open={at === i} /></button></h3>
      <div id={`job-${r.slug}`} hidden={at !== i}><p><strong>{r.role}, {when(r.start, r.end)}</strong></p><p>{r.brief || r.text}</p></div>
    </div>
  ));
}
