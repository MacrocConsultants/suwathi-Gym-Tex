import { getSettings } from '@/lib/server/settings';

export default async function robots() {
  const s = await getSettings();
  const base = s.canonical_base || process.env.NEXT_PUBLIC_BASE_URL || '';
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/admin', '/cart', '/checkout', '/account', '/api/'] },
    ],
    sitemap: base ? `${base}/sitemap.xml` : undefined,
    host: base || undefined,
  };
}
