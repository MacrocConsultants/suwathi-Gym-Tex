import { v4 as uuidv4 } from 'uuid';
import { NextResponse } from 'next/server';
import { PRODUCTS, CATEGORIES } from '@/lib/data';
import { getDb } from '@/lib/server/db';
import { getSettings, saveSettings, DEFAULT_SETTINGS } from '@/lib/server/settings';

async function connect() { return getDb(); }

function cors(res) {
  res.headers.set('Access-Control-Allow-Origin', '*');
  res.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  return res;
}
export async function OPTIONS() { return cors(new NextResponse(null, { status: 200 })); }

// Admin token (simple) - configurable via env
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'swathi-admin-2025';

async function handleRoute(request, { params }) {
  const { path = [] } = await params;
  const route = `/${path.join('/')}`;
  const method = request.method;
  const url = new URL(request.url);

  try {
    const dbi = await connect();

    // Hello
    if ((route === '/' || route === '/root') && method === 'GET') {
      return cors(NextResponse.json({ message: 'Swathi Gudiyattam Textiles API', version: '1.0.0' }));
    }

    // ===== CATEGORIES =====
    // GET /categories?include_inactive=1 for admin
    if (route === '/categories' && method === 'GET') {
      const includeInactive = url.searchParams.get('include_inactive') === '1';
      // Pull overrides from DB (active flag + custom image)
      const overrides = await dbi.collection('category_state').find({}).toArray();
      const map = Object.fromEntries(overrides.map(o => [o.slug, o]));
      const dbCustomCats = (await dbi.collection('categories').find({}).toArray()).map(({ _id, ...r }) => r);
      // Merge seed + custom
      const all = [...CATEGORIES.map(c => ({ ...c })), ...dbCustomCats];
      const seen = new Set();
      const merged = [];
      for (const c of all) {
        if (seen.has(c.slug)) continue;
        seen.add(c.slug);
        const ov = map[c.slug];
        merged.push({
          ...c,
          active: ov ? !!ov.active : true,
          image: ov?.image || c.image,
        });
      }
      const filtered = includeInactive ? merged : merged.filter(c => c.active !== false);
      return cors(NextResponse.json(filtered));
    }

    // POST /categories - admin creates a new custom category
    if (route === '/categories' && method === 'POST') {
      const auth = request.headers.get('authorization');
      if (auth !== `Bearer ${ADMIN_TOKEN}`) return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }));
      const body = await request.json();
      if (!body.name) return cors(NextResponse.json({ error: 'Name required' }, { status: 400 }));
      const slug = body.slug || body.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
      const cat = { slug, name: body.name, image: body.image || '', created_at: new Date().toISOString() };
      // Upsert custom category
      await dbi.collection('categories').updateOne({ slug }, { $set: cat }, { upsert: true });
      await dbi.collection('category_state').updateOne({ slug }, { $set: { slug, active: true } }, { upsert: true });
      return cors(NextResponse.json(cat));
    }

    // PUT /categories/:slug - toggle active or update image
    if (route.startsWith('/categories/') && method === 'PUT') {
      const auth = request.headers.get('authorization');
      if (auth !== `Bearer ${ADMIN_TOKEN}`) return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }));
      const slug = path[1];
      const body = await request.json();
      const update = { slug };
      if (typeof body.active === 'boolean') update.active = body.active;
      if (typeof body.image === 'string') update.image = body.image;
      if (typeof body.name === 'string') update.name = body.name;
      await dbi.collection('category_state').updateOne({ slug }, { $set: update }, { upsert: true });
      if (body.name || body.image) {
        // Update custom category if exists
        await dbi.collection('categories').updateOne({ slug }, { $set: { ...(body.name ? { name: body.name } : {}), ...(body.image ? { image: body.image } : {}) } });
      }
      return cors(NextResponse.json({ ok: true }));
    }

    // DELETE /categories/:slug - only for custom (non-seed) categories
    if (route.startsWith('/categories/') && method === 'DELETE') {
      const auth = request.headers.get('authorization');
      if (auth !== `Bearer ${ADMIN_TOKEN}`) return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }));
      const slug = path[1];
      const isSeed = CATEGORIES.some(c => c.slug === slug);
      if (isSeed) return cors(NextResponse.json({ error: 'Cannot delete built-in category. Mark inactive instead.' }, { status: 400 }));
      await dbi.collection('categories').deleteOne({ slug });
      await dbi.collection('category_state').deleteOne({ slug });
      return cors(NextResponse.json({ ok: true }));
    }

    // ===== PRODUCTS =====
    if (route === '/products' && method === 'GET') {
      const cat = url.searchParams.get('category');
      const q = url.searchParams.get('q');
      // Merge seed + db products
      const dbProds = await dbi.collection('products').find({}).toArray();
      const dbClean = dbProds.map(({ _id, ...rest }) => rest);
      let merged = [...PRODUCTS, ...dbClean];
      // Filter out products in inactive categories (unless admin)
      const isAdmin = request.headers.get('authorization') === `Bearer ${ADMIN_TOKEN}`;
      if (!isAdmin) {
        const inactives = await dbi.collection('category_state').find({ active: false }).toArray();
        const inactiveSet = new Set(inactives.map(c => c.slug));
        merged = merged.filter(p => !inactiveSet.has(p.category));
      }
      if (cat) merged = merged.filter(p => p.category === cat);
      if (q) merged = merged.filter(p => p.title.toLowerCase().includes(q.toLowerCase()));
      return cors(NextResponse.json(merged));
    }

    if (route === '/products' && method === 'POST') {
      const auth = request.headers.get('authorization');
      if (auth !== `Bearer ${ADMIN_TOKEN}`) return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }));
      const body = await request.json();
      const product = {
        id: 'p-' + uuidv4().slice(0, 8),
        slug: (body.title || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        rating: 4.5, reviews: 0, badges: body.badges || [], featured: !!body.featured, newArrival: true,
        ...body,
        created_at: new Date().toISOString(),
      };
      await dbi.collection('products').insertOne(product);
      const { _id, ...rest } = product;
      return cors(NextResponse.json(rest));
    }

    if (route.startsWith('/products/') && method === 'DELETE') {
      const auth = request.headers.get('authorization');
      if (auth !== `Bearer ${ADMIN_TOKEN}`) return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }));
      const id = path[1];
      await dbi.collection('products').deleteOne({ id });
      return cors(NextResponse.json({ ok: true }));
    }

    // ===== ORDERS =====
    if (route === '/orders' && method === 'POST') {
      const body = await request.json();
      const order = {
        id: uuidv4(),
        items: body.items || [],
        customer: body.customer || {},
        payment_method: body.payment_method || 'cod',
        subtotal: body.subtotal || 0,
        shipping: body.shipping || 0,
        total: body.total || 0,
        status: 'pending',
        created_at: new Date().toISOString(),
      };
      await dbi.collection('orders').insertOne(order);
      return cors(NextResponse.json({ order_id: order.id, ...order }));
    }

    if (route === '/orders' && method === 'GET') {
      const auth = request.headers.get('authorization');
      if (auth !== `Bearer ${ADMIN_TOKEN}`) return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }));
      const orders = await dbi.collection('orders').find({}).sort({ created_at: -1 }).limit(500).toArray();
      return cors(NextResponse.json(orders.map(({ _id, ...r }) => r)));
    }

    if (route.startsWith('/orders/') && method === 'GET') {
      const id = path[1];
      const o = await dbi.collection('orders').findOne({ id });
      if (!o) return cors(NextResponse.json({ error: 'Not found' }, { status: 404 }));
      const { _id, ...rest } = o;
      return cors(NextResponse.json(rest));
    }

    if (route.startsWith('/orders/') && method === 'PUT') {
      const auth = request.headers.get('authorization');
      if (auth !== `Bearer ${ADMIN_TOKEN}`) return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }));
      const id = path[1];
      const body = await request.json();
      await dbi.collection('orders').updateOne({ id }, { $set: { status: body.status, updated_at: new Date().toISOString() } });
      return cors(NextResponse.json({ ok: true }));
    }

    // ===== SETTINGS =====
    if (route === '/settings' && method === 'GET') {
      const s = await getSettings({ force: true });
      // Strip internal _id if present
      const { _id, ...clean } = s;
      return cors(NextResponse.json(clean));
    }

    if (route === '/settings' && method === 'PUT') {
      const auth = request.headers.get('authorization');
      if (auth !== `Bearer ${ADMIN_TOKEN}`) return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }));
      const body = await request.json();
      const saved = await saveSettings(body);
      const { _id, ...clean } = saved;
      return cors(NextResponse.json(clean));
    }

    if (route === '/settings/reset' && method === 'POST') {
      const auth = request.headers.get('authorization');
      if (auth !== `Bearer ${ADMIN_TOKEN}`) return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }));
      // Wipe and restore defaults
      const dbi = await connect();
      await dbi.collection('settings').deleteOne({ _id: 'site' });
      const saved = await getSettings({ force: true });
      const { _id, ...clean } = saved;
      return cors(NextResponse.json(clean));
    }

    // ===== ADMIN AUTH =====
    if (route === '/admin/login' && method === 'POST') {
      const body = await request.json();
      const pwd = body.password;
      // default admin password (env override)
      const ADMIN_PWD = process.env.ADMIN_PASSWORD || 'swathi@2025';
      if (pwd === ADMIN_PWD) {
        return cors(NextResponse.json({ token: ADMIN_TOKEN }));
      }
      return cors(NextResponse.json({ error: 'Invalid password' }, { status: 401 }));
    }

    // ===== ADMIN STATS =====
    if (route === '/admin/stats' && method === 'GET') {
      const auth = request.headers.get('authorization');
      if (auth !== `Bearer ${ADMIN_TOKEN}`) return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }));
      const orders = await dbi.collection('orders').find({}).toArray();
      const dbProdCount = await dbi.collection('products').countDocuments();
      const totalRevenue = orders.reduce((s, o) => s + (o.total || 0), 0);
      const statusBreak = orders.reduce((acc, o) => { acc[o.status] = (acc[o.status]||0)+1; return acc; }, {});
      return cors(NextResponse.json({
        total_orders: orders.length,
        total_revenue: totalRevenue,
        products: PRODUCTS.length + dbProdCount,
        categories: CATEGORIES.length,
        status_breakdown: statusBreak,
        recent_orders: orders.sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).slice(0,5).map(({_id,...r})=>r),
      }));
    }

    return cors(NextResponse.json({ error: `Route ${route} not found` }, { status: 404 }));
  } catch (err) {
    console.error('API Error:', err);
    return cors(NextResponse.json({ error: err.message || 'Internal error' }, { status: 500 }));
  }
}

export const GET = handleRoute;
export const POST = handleRoute;
export const PUT = handleRoute;
export const DELETE = handleRoute;
export const PATCH = handleRoute;
