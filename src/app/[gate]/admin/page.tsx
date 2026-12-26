import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { hasDatabase, isGate } from '@/lib/admin/env';
import { db, whereAmI } from '@/lib/admin/session';
import { KINDS, type Kind } from '@/lib/schema';
import { Editor, type Item } from './Editor';
import { EditorSkeleton } from './EditorSkeleton';
import { Message, SignIn } from './SignIn';
import './admin.scss';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default async function Admin({ params }: { params: Promise<{ gate: string }> }) {
  const { gate } = await params;
  // any other address gets the normal "not found" page, with nothing to show that an admin exists
  if (!isGate(gate)) notFound();
  if (!hasDatabase()) return <Message title="Not set up" text="Supabase is not connected yet. Add its keys to the environment variables, then open this page again." />;
  const me = await whereAmI();
  if (me.step === 'denied') return <Message title="No access" text="This account can’t edit the site. If it should, run 2-make-me-admin.sql in Supabase." signOut />;
  if (me.step !== 'in') return <SignIn key={me.step} step={me.step} gate={gate} />;
  return <Suspense fallback={<EditorSkeleton />}><Content /></Suspense>;
}

async function Content() {
  const supabase = await db();
  const { data, error } = await supabase.from('items').select('id,kind,slug,published,data').order('position');
  if (error) return <Message title="Not loading" text="The database did not answer. If it was paused, resume it in Supabase and reload this page." signOut />;
  const items = Object.fromEntries(KINDS.map((k) => [k, data.filter((r) => r.kind === k).map((r) => ({ ...r.data, id: r.id, slug: r.slug, show: r.published }))])) as Record<Kind, Item[]>;
  return <Editor start={items} />;
}
