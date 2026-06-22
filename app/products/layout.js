import { getSettings, buildPageMeta } from '@/lib/server/settings';
export async function generateMetadata() {
  const s = await getSettings();
  const m = buildPageMeta(s, 'products');
  return {
    title: m.title,
    description: m.description,
    keywords: m.keywords,
    robots: m.robots,
    openGraph: { title: m.title, description: m.description, images: m.image ? [{ url: m.image }] : undefined },
    alternates: { canonical: '/products' },
  };
}
export default function L({ children }) { return children; }
