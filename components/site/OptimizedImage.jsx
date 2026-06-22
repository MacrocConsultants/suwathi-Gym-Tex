'use client';

import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * OptimizedImage — wrapper around next/image with sensible defaults:
 *  - Lazy loaded by default (browser-native + IntersectionObserver via next/image)
 *  - AVIF / WebP automatic format negotiation
 *  - Responsive `sizes` defaults for cards / hero
 *  - Tiny blur placeholder (no fetch needed) via data URI
 *  - Subtle fade-in once loaded to avoid pop-in
 *
 * Usage:
 *   <OptimizedImage src={url} alt="..." fill sizes="(max-width:768px) 100vw, 25vw" />
 *   <OptimizedImage src={url} alt="..." width={800} height={1000} priority />
 */

// 1x1 maroon tinted blur (base64 svg) - lightweight LQIP
export const BLUR_DATA_URL =
  'data:image/svg+xml;base64,' +
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="8" height="10" viewBox="0 0 8 10">\n      <rect width="8" height="10" fill="#f3e7d5"/>\n      <rect width="8" height="10" fill="url(#g)" opacity="0.6"/>\n      <defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1">\n        <stop offset="0" stop-color="#7a1f2e" stop-opacity="0.15"/>\n        <stop offset="1" stop-color="#d6b772" stop-opacity="0.2"/>\n      </linearGradient></defs>\n    </svg>`
  ).toString('base64');

export default function OptimizedImage({
  src,
  alt = '',
  fill,
  width,
  height,
  sizes,
  priority = false,
  className,
  fadeIn = true,
  rounded,
  blur = true,
  ...rest
}) {
  const [loaded, setLoaded] = useState(false);
  if (!src) return null;

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      width={!fill ? width : undefined}
      height={!fill ? height : undefined}
      sizes={sizes || (fill ? '(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw' : undefined)}
      priority={priority}
      loading={priority ? undefined : 'lazy'}
      placeholder={blur ? 'blur' : 'empty'}
      blurDataURL={blur ? BLUR_DATA_URL : undefined}
      onLoad={() => setLoaded(true)}
      className={cn(
        'object-cover',
        fadeIn && 'transition-opacity duration-500',
        fadeIn && (loaded ? 'opacity-100' : 'opacity-0'),
        rounded,
        className,
      )}
      {...rest}
    />
  );
}
