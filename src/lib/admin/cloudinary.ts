import 'server-only';
import { createHash } from 'node:crypto';
import type { Picture } from '@/lib/schema';

export const MAX_BYTES = 4_000_000; // Vercel accepts requests up to 4.5 MB

function config() {
  try {
    const u = new URL(process.env.CLOUDINARY_URL ?? '');
    return u.protocol === 'cloudinary:' && u.username && u.password && u.hostname ? { key: u.username, secret: decodeURIComponent(u.password), cloud: u.hostname } : null;
  } catch {
    return null;
  }
}

// Reads the first bytes, because a file's name and stated type can be made up.
function format(b: Uint8Array) {
  const at = (i: number, s: string) => [...s].every((c, k) => b[i + k] === c.charCodeAt(0));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b[0] === 0x89 && at(1, 'PNG')) return 'png';
  if (at(0, 'RIFF') && at(8, 'WEBP')) return 'webp';
  return null;
}

export async function upload(file: File): Promise<{ picture: Picture } | { error: string }> {
  const c = config();
  if (!c) return { error: 'Picture uploads are not set up yet. Add CLOUDINARY_URL to the site’s settings.' };
  if (file.size === 0 || file.size > MAX_BYTES) return { error: 'Use a picture under 4 MB.' };
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!format(bytes)) return { error: 'Use a JPG, PNG or WebP picture.' };

  // Shrinks very large pictures as they arrive, which also removes details like the location of a photo.
  const params: Record<string, string> = { allowed_formats: 'jpg,png,webp', folder: 'portfolio', timestamp: String(Math.floor(Date.now() / 1000)), transformation: 'c_limit,h_2400,w_2400' };
  const signature = createHash('sha1').update(Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join('&') + c.secret).digest('hex');
  const body = new FormData();
  Object.entries({ ...params, signature, api_key: c.key }).forEach(([k, v]) => body.set(k, v));
  body.set('file', new Blob([bytes]), 'picture');
  try {
    const res = await fetch(`${process.env.CLOUDINARY_API ?? 'https://api.cloudinary.com'}/v1_1/${c.cloud}/image/upload`, { method: 'POST', body, signal: AbortSignal.timeout(30000) });
    const out = (await res.json()) as { secure_url?: string; width?: number; height?: number };
    if (!res.ok || !out.secure_url || !out.width || !out.height) throw new Error(String(res.status));
    return { picture: { src: out.secure_url, w: out.width, h: out.height } };
  } catch (e) {
    console.error('Cloudinary upload failed', e instanceof Error ? e.message : e);
    return { error: 'The picture did not upload. Try again.' };
  }
}
