'use client';
import Image, { type ImageLoaderProps } from 'next/image';
import { useCallback, useState } from 'react';
import type { Picture } from '@/lib/schema';

// Cloudinary resizes and compresses its own pictures; local ones go through Next.js.
function cloudinary({ src, width }: ImageLoaderProps) {
  return src.replace('/image/upload/', `/image/upload/f_auto,q_auto,c_limit,w_${width}/`);
}

type Props = { pic: Picture; alt: string; sizes: string; cover?: boolean; eager?: boolean; soon?: boolean; sharp?: boolean; position?: string };

// A picture with a skeleton in its place until it has loaded. The space is reserved, so nothing jumps.
export function Img({ pic, alt, sizes, cover, eager, soon, sharp, position }: Props) {
  const [ready, setReady] = useState(false);
  // a picture from the cache can finish before React starts listening
  const ref = useCallback((el: HTMLImageElement | null) => { if (el?.complete && el.naturalWidth) setReady(true); }, []);
  const size = cover ? { fill: true } : { width: pic.w, height: pic.h };
  return (
    <span className={['img', cover && 'cover', eager && 'eager', ready && 'ready'].filter(Boolean).join(' ')}>
      <Image
        ref={ref} src={pic.src} alt={alt} sizes={sizes} {...size}
        loader={pic.src.startsWith('https://res.cloudinary.com/') ? cloudinary : undefined}
        quality={sharp ? 95 : undefined}
        // `soon`: covered pictures that must be ready before someone points at them
        preload={eager} loading={soon ? 'eager' : undefined} fetchPriority={soon ? 'low' : undefined}
        style={position ? { objectPosition: position } : undefined}
        onLoad={() => setReady(true)} onError={() => setReady(true)}
      />
    </span>
  );
}
