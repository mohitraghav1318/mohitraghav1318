'use server';
import { updateTag } from 'next/cache';
import { z } from 'zod';
import { upload } from '@/lib/admin/cloudinary';
import { hasDatabase, isGate } from '@/lib/admin/env';
import { allowed, db, forget, visitor, whereAmI } from '@/lib/admin/session';
import { KINDS, schemas, slugify, type Picture } from '@/lib/schema';

// Every function here can be called by anyone on the internet, so each one checks for itself.

export type SignInState = { error?: string; locked?: boolean; qr?: string; secret?: string; factor?: string };
const LOCKED: SignInState = { locked: true };

export async function signIn(gate: string, _: SignInState, form: FormData): Promise<SignInState> {
  if (!isGate(gate) || !hasDatabase()) return { error: 'Sign-in is not available.' };
  const input = z.object({ email: z.string().trim().toLowerCase().pipe(z.email()), password: z.string().min(1).max(200) }).safeParse(Object.fromEntries(form));
  if (!input.success) return { error: 'Enter your email and password.' };
  const { email, password } = input.data;
  const ip = `password:${await visitor()}`;
  const account = `account:${email}`;
  // 5 tries from one place. The account's own limit is higher, so a stranger cannot easily lock Mohit out.
  if (!(await allowed(ip, 5)) || !(await allowed(account, 20))) return LOCKED;
  const supabase = await db();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: 'That email and password don’t match.' };
  await forget(ip, account);
  return {};
}

// First sign-in only: connects an authenticator app.
export async function startSetup(gate: string): Promise<SignInState> {
  if (!isGate(gate) || !hasDatabase() || (await whereAmI()).step !== 'setup') return { error: 'Sign in again.' };
  const supabase = await db();
  const { data: { user } } = await supabase.auth.getUser();
  for (const f of user?.factors ?? []) if (f.status !== 'verified') await supabase.auth.mfa.unenroll({ factorId: f.id });
  const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', issuer: 'Mohit Raghav portfolio' });
  if (error) return { error: 'Could not start. Try again.' };
  return { qr: data.totp.qr_code, secret: data.totp.secret, factor: data.id };
}

export async function checkCode(gate: string, factor: string | null, _: SignInState, form: FormData): Promise<SignInState> {
  if (!isGate(gate) || !hasDatabase()) return { error: 'Sign-in is not available.' };
  const code = String(form.get('code') ?? '').replace(/\s/g, '');
  if (!/^\d{6}$/.test(code)) return { error: 'The code has 6 digits.' };
  const supabase = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Your sign-in expired. Go back and start again.' };
  const key = `code:${user.id}`;
  if (!(await allowed(key, 5))) return LOCKED;
  const verified = user.factors?.find((f) => f.factor_type === 'totp' && f.status === 'verified');
  const factorId = verified?.id ?? factor;
  if (!factorId) return { error: 'Your sign-in expired. Go back and start again.' };
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
  if (error) return { error: 'That code is not right. Wait for a new one and try again.' };
  await forget(key);
  return {};
}

export async function signOut() {
  if (hasDatabase()) await (await db()).auth.signOut({ scope: 'local' });
}

// ---------- editing

export type Result = { ok: true; slug?: string } | { ok: false; message: string; errors?: Record<string, string> };
const OUT: Result = { ok: false, message: 'Not saved: the site could not confirm that it is you. Open this address in a new tab, sign in if it asks, then save again here.' };
const FAILED: Result = { ok: false, message: 'Something went wrong and nothing was saved. Try again.' };
const kinds = z.enum(KINDS as [string, ...string[]]).transform((k) => k as (typeof KINDS)[number]);

async function editor() {
  if (!hasDatabase()) return null;
  const me = await whereAmI();
  if (me.step !== 'in' || !(await allowed(`edit:${me.userId}`, 300))) return null;
  return db();
}

export async function saveItem(kindIn: string, idIn: string, isNew: boolean, input: unknown): Promise<Result> {
  const supabase = await editor();
  if (!supabase) return OUT;
  const kind = kinds.safeParse(kindIn);
  const id = z.uuid().safeParse(idIn);
  if (!kind.success || !id.success) return FAILED;
  const parsed = schemas[kind.data].safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: 'Not saved. Check the marked fields.', errors: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])) };
  }
  const { show, ...data } = parsed.data;

  if (!isNew) {
    const { data: rows, error } = await supabase.from('items').update({ published: show, data, updated_at: new Date().toISOString() }).eq('id', id.data).eq('kind', kind.data).select('slug');
    if (error || rows.length !== 1) return FAILED;
    updateTag('content');
    return { ok: true, slug: rows[0].slug };
  }
  const { data: others, error: readError } = await supabase.from('items').select('slug,position').eq('kind', kind.data);
  if (readError) return FAILED;
  const taken = new Set(others.map((o) => o.slug));
  const base = slugify(data.name);
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  const position = Math.min(1, ...others.map((o) => o.position)) - 1;
  const { error } = await supabase.from('items').insert({ id: id.data, kind: kind.data, slug, position, published: show, data });
  if (error) return FAILED;
  updateTag('content');
  return { ok: true, slug };
}

export async function deleteItem(kindIn: string, idIn: string): Promise<Result> {
  const supabase = await editor();
  if (!supabase) return OUT;
  const kind = kinds.safeParse(kindIn);
  const id = z.uuid().safeParse(idIn);
  if (!kind.success || !id.success) return FAILED;
  const { data: rows, error } = await supabase.from('items').delete().eq('id', id.data).eq('kind', kind.data).select('id');
  if (error || rows.length !== 1) return FAILED;
  updateTag('content');
  return { ok: true };
}

export async function reorder(kindIn: string, idsIn: string[]): Promise<Result> {
  const supabase = await editor();
  if (!supabase) return OUT;
  const kind = kinds.safeParse(kindIn);
  const ids = z.array(z.uuid()).min(1).max(200).safeParse(idsIn);
  if (!kind.success || !ids.success) return FAILED;
  const { error } = await supabase.rpc('reorder_items', { p_kind: kind.data, p_ids: ids.data });
  if (error) return FAILED;
  updateTag('content');
  return { ok: true };
}

export async function uploadPicture(form: FormData): Promise<{ picture: Picture } | { error: string }> {
  if (!(await editor())) return { error: 'The site could not confirm that it is you. Open this address in a new tab, sign in if it asks, then try again here.' };
  const file = form.get('file');
  return file instanceof File ? upload(file) : { error: 'Choose a picture.' };
}
