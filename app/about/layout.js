import { getSettings, buildPageMeta } from '@/lib/server/settings';

export async function generateMetadata() {
  const s = await getSettings();
  const m = buildPageMeta(s, 'about');
  return {
    title: m.title,
    description: m.description,
    keywords: m.keywords,
    robots: m.robots,
    openGraph: { title: m.title, description: m.description, images: m.image ? [{ url: m.image }] : undefined },
    alternates: { canonical: '/about' },
  };
}

export default function AboutLayout({ children }) { return children; }
