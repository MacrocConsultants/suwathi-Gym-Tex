import { getSettings, buildPageMeta } from '@/lib/server/settings';
export async function generateMetadata() {
  const s = await getSettings();
  const m = buildPageMeta(s, 'signup');
  return { title: m.title, description: m.description, keywords: m.keywords, robots: m.robots, alternates: { canonical: '/signup' } };
}
export default function L({ children }) { return children; }
