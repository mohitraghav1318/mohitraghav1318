import 'server-only';
import { createHash, timingSafeEqual } from 'node:crypto';

const hash = (v: string) => createHash('sha256').update(v).digest();

// True when the address contains the secret part. A short or missing secret keeps the admin switched off.
export function isGate(value: unknown): value is string {
  const gate = process.env.ADMIN_PATH ?? '';
  return gate.length >= 16 && typeof value === 'string' && timingSafeEqual(hash(value), hash(gate));
}

export function hasDatabase() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY && process.env.SUPABASE_SECRET_KEY);
}
