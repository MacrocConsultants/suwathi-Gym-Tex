import { getDb } from '@/lib/server/db';

export const DEFAULT_SETTINGS = {
  // Branding
  site_name: 'Swathi Gudiyattam Textiles',
  tagline: 'Premium South Indian Sarees & Traditional Wear',
  favicon_url: '',
  logo_url: '',
  og_image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200',
  primary_color: '#7a1f2e',
  // Default SEO (used as fallback for all pages)
  default_title: 'Swathi Gudiyattam Textiles – Premium South Indian Sarees & Traditional Wear',
  default_description: 'Shop authentic Kanchipuram silks, Banarasi sarees, designer wear, bridal collections, and traditional textiles from Gudiyattam, Tamil Nadu. Free shipping over ₹2000.',
  default_keywords: 'sarees, silk saree, kanchipuram, banarasi, bridal saree, kurtis, gudiyattam, tamil nadu textiles',
  default_robots: 'index, follow',
  canonical_base: '',
  // Per-page meta overrides
  pages: {
    home: { title: '', description: '', keywords: '', robots: 'index, follow' },
    products: { title: 'Shop All Sarees & Textiles – Swathi Gudiyattam', description: 'Browse our full collection of Kanchipuram silks, cotton sarees, bridal lehengas, kurtis, salwar suits and more.', keywords: 'sarees online, buy silk saree, bridal saree, kurtis india', robots: 'index, follow' },
    about: { title: 'About Swathi Gudiyattam Textiles – Heritage Since 1985', description: 'Family-run textile boutique in Gudiyattam, Tamil Nadu, curating premium South Indian textiles since 1985.', keywords: 'about swathi textiles, gudiyattam textile store, family textile shop', robots: 'index, follow' },
    location: { title: 'Visit Our Store – Swathi Gudiyattam Textiles', description: 'Find us at Main Bazaar Road, Gudiyattam, Vellore District, Tamil Nadu. Open Daily 10 AM – 9 PM.', keywords: 'gudiyattam textile shop, sarees vellore, swathi address', robots: 'index, follow' },
    login: { title: 'Sign In – Swathi Gudiyattam Textiles', description: 'Sign in to your Swathi Gudiyattam Textiles account to view orders and track shipments.', keywords: '', robots: 'index, follow' },
    signup: { title: 'Create Account – Swathi Gudiyattam Textiles', description: 'Create a free account at Swathi Gudiyattam Textiles for faster checkout, wishlist and exclusive offers.', keywords: '', robots: 'index, follow' },
    cart: { title: 'Cart – Swathi Gudiyattam Textiles', description: 'Your shopping cart.', keywords: '', robots: 'noindex, follow' },
    checkout: { title: 'Checkout – Swathi Gudiyattam Textiles', description: 'Secure checkout.', keywords: '', robots: 'noindex, nofollow' },
    account: { title: 'My Account – Swathi Gudiyattam Textiles', description: 'Manage your account.', keywords: '', robots: 'noindex, nofollow' },
  },
  // Business
  business_name: 'Swathi Gudiyattam Textiles',
  business_phone: '+91 98765 43210',
  whatsapp_phone: '919876543210',
  business_email: 'hello@swathitextiles.in',
  address_line: 'Main Bazaar Road, Gudiyattam',
  address_city: 'Vellore District',
  address_state: 'Tamil Nadu',
  address_pincode: '632602',
  address_country: 'India',
  open_hours: 'Open Daily 10:00 AM – 9:00 PM',
  map_embed_url: 'https://www.google.com/maps?q=Gudiyattam,Tamil+Nadu&output=embed',
  // Social
  social_instagram: 'https://instagram.com/',
  social_facebook: 'https://facebook.com/',
  social_youtube: '',
  // Analytics
  google_analytics_id: '',
  google_site_verification: '',
  // Schema
  schema_type: 'Store',
};

// Cache settings for 30 seconds
let _cache = null;
let _cacheAt = 0;

export async function getSettings({ force = false } = {}) {
  if (!force && _cache && (Date.now() - _cacheAt) < 30_000) return _cache;
  try {
    const db = await getDb();
    const row = await db.collection('settings').findOne({ _id: 'site' });
    const merged = mergeSettings(DEFAULT_SETTINGS, row || {});
    _cache = merged; _cacheAt = Date.now();
    return merged;
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(patch) {
  const db = await getDb();
  // Load FULL current state (DEFAULT_SETTINGS + DB overrides) so we preserve every field
  const current = await getSettings({ force: true });
  const next = mergeSettings(current, patch || {});
  const { _id, ...persist } = next;
  persist._id = 'site';
  await db.collection('settings').updateOne({ _id: 'site' }, { $set: persist }, { upsert: true });
  _cache = null; _cacheAt = 0;
  return next;
}

function mergeSettings(a, b) {
  // Shallow merge with nested pages deep-merged
  const out = { ...a, ...b };
  if (b && b.pages) {
    out.pages = { ...(a.pages || {}) };
    for (const k of Object.keys(b.pages || {})) {
      out.pages[k] = { ...(out.pages[k] || {}), ...(b.pages[k] || {}) };
    }
  }
  return out;
}

export function buildPageMeta(settings, pageKey, overrides = {}) {
  const pg = settings.pages?.[pageKey] || {};
  const title = overrides.title || pg.title || settings.default_title;
  const description = overrides.description || pg.description || settings.default_description;
  const keywords = overrides.keywords || pg.keywords || settings.default_keywords;
  const robots = overrides.robots || pg.robots || settings.default_robots;
  const image = overrides.image || settings.og_image;
  const url = overrides.url || '';
  return { title, description, keywords, robots, image, url };
}
