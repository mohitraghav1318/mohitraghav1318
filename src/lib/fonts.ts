import { Anton, Figtree } from 'next/font/google';

// The public site's pair; the admin keeps Special Gothic.
export const anton = Anton({ subsets: ['latin'], weight: '400', variable: '--font-anton' });
export const figtree = Figtree({ subsets: ['latin'], variable: '--font-figtree' });
