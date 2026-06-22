import { getSettings, buildPageMeta } from '@/lib/server/settings';
import { getProductBySlug } from '@/lib/data';
import { getDb } from '@/lib/server/db';
import ProductDetailClient from './ProductDetailClient';

async function loadProduct(slug) {
  let p = getProductBySlug(slug);
  if (p) return p;
  try {
    const db = await getDb();
    const r = await db.collection('products').findOne({ $or: [{ slug }, { id: slug }] });
    if (r) { const { _id, ...rest } = r; return rest; }
  } catch {}
  return null;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const s = await getSettings();
  const p = await loadProduct(slug);
  if (!p) return { title: 'Product not found' };
  const base = s.canonical_base || process.env.NEXT_PUBLIC_BASE_URL || '';
  const title = `${p.title} – ${s.site_name}`;
  const description = (p.description || s.default_description).slice(0, 200);
  const image = p.images?.[0] || s.og_image;
  return {
    title,
    description,
    keywords: `${p.title}, ${p.category}, ${s.default_keywords}`,
    robots: s.default_robots || 'index, follow',
    openGraph: {
      title, description, type: 'website',
      images: image ? [{ url: image }] : undefined,
      url: base ? `${base}/products/${p.slug}` : undefined,
    },
    twitter: { card: 'summary_large_image', title, description, images: image ? [image] : undefined },
    alternates: { canonical: `/products/${p.slug}` },
    other: {
      'product:price:amount': String(p.price),
      'product:price:currency': 'INR',
      'product:availability': p.stock > 0 ? 'in stock' : 'out of stock',
    },
  };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const product = await loadProduct(slug);
  return <ProductDetailClient product={product} slug={slug} />;
}
