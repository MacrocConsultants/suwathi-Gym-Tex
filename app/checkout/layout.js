import { getSettings, buildPageMeta } from '@/lib/server/settings';
export async function generateMetadata() { const s = await getSettings(); const m = buildPageMeta(s, 'checkout'); return { title: m.title, description: m.description, robots: m.robots }; }
export default function L({ children }) { return children; }
