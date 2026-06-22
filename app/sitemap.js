import { getSettings } from '@/lib/server/settings';
import { PRODUCTS, CATEGORIES } from '@/lib/data';
import { getDb } from '@/lib/server/db';

export default async function sitemap() {
  const s = await getSettings();
  const base = s.canonical_base || process.env.NEXT_PUBLIC_BASE_URL || '';
  if (!base) return [];

  const now = new Date();
  const entries = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${base}/products`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/location`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/login`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/signup`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  // Categories
  let cats = CATEGORIES;
  try {
    const db = await getDb();
    const inactives = await db.collection('category_state').find({ active: false }).toArray();
    const inactiveSet = new Set(inactives.map(c => c.slug));
    cats = CATEGORIES.filter(c => !inactiveSet.has(c.slug));
    for (const c of cats) {
      entries.push({ url: `${base}/products?category=${c.slug}`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 });
    }
    // Products: seed + db, filter inactive cats
    const dbProds = await db.collection('products').find({}).toArray();
    const all = [...PRODUCTS, ...dbProds].filter(p => !inactiveSet.has(p.category));
    for (const p of all) {
      entries.push({ url: `${base}/products/${p.slug}`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 });
    }
  } catch (e) {
    // Fallback to seed only
    for (const c of cats) entries.push({ url: `${base}/products?category=${c.slug}`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 });
    for (const p of PRODUCTS) entries.push({ url: `${base}/products/${p.slug}`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 });
  }

  return entries;
}
