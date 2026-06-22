'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { formatINR } from '@/lib/format';
import { CATEGORIES, SIZE_TEMPLATES } from '@/lib/data';
import { Switch } from '@/components/ui/switch';
import { Loader2, Plus, Trash2, Upload, Package, ShoppingBag, IndianRupee, TrendingUp, X, Tag, Power, Settings as SettingsIcon, Save, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import Image from 'next/image';

function Admin() {
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const t = localStorage.getItem('sgt_admin_token');
    if (t) setToken(t);
  }, []);

  const login = async () => {
    setLoading(true);
    try {
      const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Login failed');
      setToken(d.token); localStorage.setItem('sgt_admin_token', d.token);
      toast.success('Welcome, Admin!');
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  if (!token) {
    return (
      <div className="container py-20 max-w-md">
        <Card className="border-maroon/20">
          <CardHeader><CardTitle className="font-display text-maroon">Admin Login</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div><Label>Password</Label><Input type="password" value={password} onChange={e=>setPassword(e.target.value)} onKeyDown={e=>e.key==='Enter'&&login()} /></div>
              <Button onClick={login} disabled={loading} className="w-full bg-maroon text-primary-foreground">{loading?'Signing in...':'Sign In'}</Button>
              <p className="text-xs text-muted-foreground">Default password: <span className="font-mono">swathi@2025</span> (configurable via ADMIN_PASSWORD env)</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
  return <AdminDash token={token} onLogout={()=>{ localStorage.removeItem('sgt_admin_token'); setToken(''); }} />;
}

function AdminDash({ token, onLogout }) {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tab, setTab] = useState('overview');

  const auth = { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } };

  const loadAll = async () => {
    const [s, o, p, c] = await Promise.all([
      fetch('/api/admin/stats', auth).then(r=>r.json()),
      fetch('/api/orders', auth).then(r=>r.json()),
      fetch('/api/products', auth).then(r=>r.json()),
      fetch('/api/categories?include_inactive=1').then(r=>r.json()),
    ]);
    setStats(s); setOrders(Array.isArray(o)?o:[]); setProducts(Array.isArray(p)?p:[]); setCategories(Array.isArray(c)?c:[]);
  };

  useEffect(() => { loadAll(); }, []);

  const updateStatus = async (id, status) => {
    await fetch(`/api/orders/${id}`, { method: 'PUT', ...auth, body: JSON.stringify({ status }) });
    toast.success('Order updated');
    loadAll();
  };

  const deleteProduct = async (id) => {
    if (!confirm('Delete this product?')) return;
    await fetch(`/api/products/${id}`, { method: 'DELETE', ...auth });
    toast.success('Deleted');
    loadAll();
  };

  return (
    <div className="container py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl text-maroon">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground">Swathi Gudiyattam Textiles · Manage your store</p>
        </div>
        <Button variant="outline" onClick={onLogout}>Logout</Button>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="orders">Orders ({orders.length})</TabsTrigger>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="categories">Categories ({categories.length})</TabsTrigger>
          <TabsTrigger value="settings"><SettingsIcon className="h-4 w-4 mr-1" /> Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard icon={<ShoppingBag />} label="Total Orders" value={stats?.total_orders ?? '—'} />
            <StatCard icon={<IndianRupee />} label="Revenue" value={stats?.total_revenue != null ? formatINR(stats.total_revenue) : '—'} />
            <StatCard icon={<Package />} label="Products" value={stats?.products ?? '—'} />
            <StatCard icon={<TrendingUp />} label="Categories" value={stats?.categories ?? '—'} />
          </div>
          <Card className="mt-6">
            <CardHeader><CardTitle className="font-display text-maroon text-lg">Recent Orders</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {(stats?.recent_orders || []).map(o => (
                  <div key={o.id} className="flex items-center justify-between p-3 rounded-md border border-border">
                    <div>
                      <div className="font-semibold">#{o.id.slice(0,8).toUpperCase()}</div>
                      <div className="text-xs text-muted-foreground">{o.customer?.name} • {new Date(o.created_at).toLocaleString()}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-maroon">{formatINR(o.total)}</div>
                      <Badge variant="outline">{o.status}</Badge>
                    </div>
                  </div>
                ))}
                {(stats?.recent_orders || []).length === 0 && <p className="text-sm text-muted-foreground">No orders yet.</p>}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders" className="mt-6">
          <div className="space-y-3">
            {orders.map(o => (
              <Card key={o.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <div className="font-semibold">#{o.id.slice(0,8).toUpperCase()}</div>
                      <div className="text-sm text-muted-foreground">{o.customer?.name} · {o.customer?.phone}</div>
                      <div className="text-xs text-muted-foreground mt-1">{o.customer?.line1}, {o.customer?.city}, {o.customer?.state} - {o.customer?.pincode}</div>
                      <div className="text-xs mt-1">{new Date(o.created_at).toLocaleString()} · {o.payment_method?.toUpperCase()}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-maroon text-lg">{formatINR(o.total)}</div>
                      <Select value={o.status} onValueChange={(v)=>updateStatus(o.id, v)}>
                        <SelectTrigger className="w-[140px] mt-1"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {['pending','confirmed','shipped','delivered','cancelled'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="mt-3 text-sm space-y-1 border-t pt-2">
                    {o.items?.map((i,k) => (
                      <div key={k} className="flex justify-between">
                        <span>{i.title} {i.color && `(${i.color}`} {i.size && `${i.color?', ':'('}${i.size})`} x{i.qty}</span>
                        <span>{formatINR(i.price*i.qty)}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
            {orders.length === 0 && <p className="text-center text-muted-foreground py-10">No orders yet.</p>}
          </div>
        </TabsContent>

        <TabsContent value="products" className="mt-6">
          <ProductForm token={token} onSaved={loadAll} />
          <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map(p => (
              <Card key={p.id}>
                <div className="relative aspect-[3/4] bg-muted rounded-t-lg overflow-hidden">
                  <Image src={p.images?.[0]} alt={p.title} fill className="object-cover" sizes="250px" />
                  <button onClick={()=>deleteProduct(p.id)} className="absolute top-2 right-2 bg-white/95 rounded-full p-1.5 shadow hover:bg-destructive hover:text-white"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
                <CardContent className="p-3">
                  <div className="text-sm font-medium line-clamp-2">{p.title}</div>
                  <div className="text-xs text-muted-foreground">{p.category}</div>
                  <div className="text-maroon font-semibold mt-1">{formatINR(p.price)}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="categories" className="mt-6">
          <CategoriesManager token={token} categories={categories} onChange={loadAll} />
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <SettingsManager token={token} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <Card>
      <CardContent className="p-5 flex items-center gap-4">
        <div className="h-12 w-12 rounded-full bg-accent text-maroon grid place-items-center">{icon}</div>
        <div>
          <div className="text-xs text-muted-foreground">{label}</div>
          <div className="text-xl font-bold text-maroon">{value}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function ProductForm({ token, onSaved }) {
  const [form, setForm] = useState({ title:'', category:'silk-sarees', price:'', mrp:'', stock:'10', description:'', fabric:'', length:'', care:'', colors:'', sizeTemplate:'free', sizes:['Free Size'], customSize:'', images:[] });
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  const cloudReady = cloudName && preset;

  const onChange = (k) => (e) => setForm(s => ({ ...s, [k]: e.target.value }));

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    if (!cloudReady) { toast.error('Cloudinary not configured. Add NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET to .env'); return; }
    setUploading(true);
    try {
      const fd = new FormData(); fd.append('file', file); fd.append('upload_preset', preset);
      const r = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method:'POST', body: fd });
      const d = await r.json();
      if (!d.secure_url) throw new Error(d.error?.message || 'Upload failed');
      setForm(s => ({ ...s, images: [...s.images, d.secure_url] }));
      toast.success('Uploaded');
    } catch (err) { toast.error(err.message); }
    finally { setUploading(false); e.target.value=''; }
  };

  const save = async () => {
    if (!form.title || !form.price) { toast.error('Title and Price required'); return; }
    if (form.images.length === 0) { toast.error('Add at least one image'); return; }
    setBusy(true);
    try {
      const body = {
        title: form.title, category: form.category,
        price: Number(form.price), mrp: Number(form.mrp || form.price),
        stock: Number(form.stock || 0),
        description: form.description, fabric: form.fabric, length: form.length, care: form.care,
        colors: form.colors ? form.colors.split(',').map(s=>s.trim()).filter(Boolean) : [],
        sizes: form.sizes.length ? form.sizes : ['Free Size'],
        size_template: form.sizeTemplate,
        images: form.images,
        featured: false,
      };
      const r = await fetch('/api/products', { method:'POST', headers: { 'Content-Type':'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error('Save failed');
      toast.success('Product created');
      setForm({ title:'', category:'silk-sarees', price:'', mrp:'', stock:'10', description:'', fabric:'', length:'', care:'', colors:'', sizeTemplate:'free', sizes:['Free Size'], customSize:'', images:[] });
      onSaved();
    } catch (e) { toast.error(e.message); }
    finally { setBusy(false); }
  };

  return (
    <Card>
      <CardHeader><CardTitle className="font-display text-maroon text-lg flex items-center gap-2"><Plus className="h-5 w-5" /> Add New Product</CardTitle></CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-3">
          <div><Label>Title *</Label><Input value={form.title} onChange={onChange('title')} /></div>
          <div><Label>Category</Label>
            <Select value={form.category} onValueChange={(v)=>setForm(s=>({...s,category:v}))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{CATEGORIES.map(c => <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Price (₹) *</Label><Input type="number" value={form.price} onChange={onChange('price')} /></div>
          <div><Label>MRP (₹)</Label><Input type="number" value={form.mrp} onChange={onChange('mrp')} /></div>
          <div><Label>Stock</Label><Input type="number" value={form.stock} onChange={onChange('stock')} /></div>
          <div><Label>Fabric</Label><Input value={form.fabric} onChange={onChange('fabric')} /></div>
          <div><Label>Length</Label><Input value={form.length} onChange={onChange('length')} /></div>
          <div><Label>Care</Label><Input value={form.care} onChange={onChange('care')} /></div>
          <div><Label>Colors (comma sep)</Label><Input value={form.colors} onChange={onChange('colors')} placeholder="Red, Blue, Green" /></div>
          <div>
            <Label>Size Template</Label>
            <Select value={form.sizeTemplate} onValueChange={(v)=>setForm(s=>({ ...s, sizeTemplate: v, sizes: [...SIZE_TEMPLATES[v].sizes] }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(SIZE_TEMPLATES).map(([k, t]) => <SelectItem key={k} value={k}>{t.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="md:col-span-2">
            <Label>Available Sizes <span className="text-xs text-muted-foreground">(click chips to toggle; add custom below)</span></Label>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {SIZE_TEMPLATES[form.sizeTemplate].sizes.map(sz => {
                const active = form.sizes.includes(sz);
                return (
                  <button key={sz} type="button" onClick={()=>setForm(s=>({ ...s, sizes: active ? s.sizes.filter(x=>x!==sz) : [...s.sizes, sz] }))} className={`px-3 py-1 rounded-md text-xs border ${active ? 'bg-maroon text-primary-foreground border-maroon':'bg-card border-border hover:border-maroon'}`}>{sz}</button>
                );
              })}
              {form.sizes.filter(sz => !SIZE_TEMPLATES[form.sizeTemplate].sizes.includes(sz)).map(sz => (
                <button key={sz} type="button" onClick={()=>setForm(s=>({ ...s, sizes: s.sizes.filter(x=>x!==sz) }))} className="px-3 py-1 rounded-md text-xs border bg-secondary/30 border-secondary text-secondary-foreground flex items-center gap-1">{sz}<X className="h-3 w-3" /></button>
              ))}
            </div>
            <div className="flex gap-2 mt-2">
              <Input value={form.customSize} onChange={(e)=>setForm(s=>({...s,customSize:e.target.value}))} placeholder="Add a custom size (e.g. 42, XS, 6Y)" className="flex-1" />
              <Button type="button" variant="outline" size="sm" onClick={()=>{ const v=(form.customSize||'').trim(); if(!v) return; setForm(s=>({ ...s, sizes: s.sizes.includes(v)?s.sizes:[...s.sizes,v], customSize:'' })); }}>Add</Button>
            </div>
            {form.sizes.length === 0 && <p className="text-xs text-orange-600 mt-1">Pick at least one size or it will default to "Free Size".</p>}
          </div>
          <div className="md:col-span-2"><Label>Description</Label><Textarea value={form.description} onChange={onChange('description')} rows={3} /></div>
          <div className="md:col-span-2">
            <Label>Images {cloudReady ? '' : <span className="text-orange-600 text-xs">(Cloudinary not configured)</span>}</Label>
            <div className="flex flex-wrap gap-2 mt-1">
              {form.images.map((u,i)=>(
                <div key={i} className="relative h-20 w-20 rounded overflow-hidden border border-border">
                  <Image src={u} alt="" fill className="object-cover" sizes="80px" />
                  <button onClick={()=>setForm(s=>({...s,images:s.images.filter((_,j)=>j!==i)}))} className="absolute top-0 right-0 bg-white/90 p-0.5"><X className="h-3 w-3" /></button>
                </div>
              ))}
              <label className="h-20 w-20 grid place-items-center border-2 border-dashed border-border rounded cursor-pointer hover:border-maroon">
                {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5 text-muted-foreground" />}
                <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading || !cloudReady} />
              </label>
            </div>
          </div>
        </div>
        <Button onClick={save} disabled={busy} className="mt-4 bg-maroon hover:bg-maroon/90 text-primary-foreground">{busy?'Saving...':'Save Product'}</Button>
      </CardContent>
    </Card>
  );
}

function CategoriesManager({ token, categories, onChange }) {
  const [newName, setNewName] = useState('');
  const [newImg, setNewImg] = useState('');
  const [busy, setBusy] = useState(false);
  const [uploadingFor, setUploadingFor] = useState(null);

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  const cloudReady = cloudName && preset;

  const auth = { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } };

  const uploadImage = async (file) => {
    if (!cloudReady) { toast.error('Cloudinary not configured'); return null; }
    const fd = new FormData(); fd.append('file', file); fd.append('upload_preset', preset);
    const r = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: 'POST', body: fd });
    const d = await r.json();
    if (!d.secure_url) throw new Error(d.error?.message || 'Upload failed');
    return d.secure_url;
  };

  const onToggle = async (slug, active) => {
    await fetch(`/api/categories/${slug}`, { method: 'PUT', ...auth, body: JSON.stringify({ active }) });
    toast.success(active ? 'Category activated' : 'Category deactivated');
    onChange();
  };

  const onImageChange = async (slug, e) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploadingFor(slug);
    try {
      const url = await uploadImage(file);
      if (!url) return;
      await fetch(`/api/categories/${slug}`, { method: 'PUT', ...auth, body: JSON.stringify({ image: url }) });
      toast.success('Image updated');
      onChange();
    } catch (err) { toast.error(err.message); }
    finally { setUploadingFor(null); e.target.value = ''; }
  };

  const onNewUpload = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    setBusy(true);
    try { const url = await uploadImage(file); if (url) setNewImg(url); }
    catch (err) { toast.error(err.message); }
    finally { setBusy(false); e.target.value=''; }
  };

  const addCategory = async () => {
    if (!newName) { toast.error('Name required'); return; }
    setBusy(true);
    try {
      const r = await fetch('/api/categories', { method: 'POST', ...auth, body: JSON.stringify({ name: newName, image: newImg }) });
      if (!r.ok) throw new Error('Failed');
      toast.success('Category added');
      setNewName(''); setNewImg('');
      onChange();
    } catch (e) { toast.error(e.message); }
    finally { setBusy(false); }
  };

  const isSeed = (slug) => CATEGORIES.some(c => c.slug === slug);

  const deleteCustom = async (slug) => {
    if (!confirm('Delete this custom category?')) return;
    const r = await fetch(`/api/categories/${slug}`, { method: 'DELETE', ...auth });
    const d = await r.json();
    if (!r.ok) { toast.error(d.error || 'Failed'); return; }
    toast.success('Deleted');
    onChange();
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle className="font-display text-maroon text-lg flex items-center gap-2"><Plus className="h-5 w-5" /> Add Custom Category</CardTitle></CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-3 gap-3 items-end">
            <div className="sm:col-span-2"><Label>Name</Label><Input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="e.g. Half Sarees" /></div>
            <div>
              <Label>Image</Label>
              <div className="flex items-center gap-2 mt-1">
                {newImg ? <div className="relative h-10 w-10 rounded overflow-hidden border"><Image src={newImg} alt="" fill className="object-cover" sizes="50px" /></div> : null}
                <label className="px-3 py-2 rounded-md border border-dashed text-sm cursor-pointer hover:border-maroon flex items-center gap-1">
                  <Upload className="h-4 w-4" /> {busy?'Uploading...':'Upload'}
                  <input type="file" accept="image/*" className="hidden" onChange={onNewUpload} disabled={busy || !cloudReady} />
                </label>
              </div>
              {!cloudReady && <p className="text-xs text-orange-600 mt-1">Cloudinary not configured</p>}
            </div>
          </div>
          <Button onClick={addCategory} disabled={busy} className="mt-4 bg-maroon text-primary-foreground">Add Category</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="font-display text-maroon text-lg flex items-center gap-2"><Tag className="h-5 w-5" /> Manage Categories</CardTitle></CardHeader>
        <CardContent>
          <p className="text-xs text-muted-foreground mb-3">Toggle to activate/deactivate. Inactive categories are hidden from the storefront and their products are not displayed.</p>
          <div className="space-y-2">
            {categories.map(c => (
              <div key={c.slug} className={`flex items-center gap-4 p-3 rounded-lg border ${c.active === false ? 'bg-muted/50 opacity-70' : 'bg-card'}`}>
                <div className="relative h-14 w-14 rounded-md overflow-hidden bg-muted shrink-0">
                  {c.image && <Image src={c.image} alt={c.name} fill className="object-cover" sizes="60px" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium">{c.name}</div>
                  <div className="text-xs text-muted-foreground">/{c.slug} {isSeed(c.slug) && <span className="ml-1 px-1.5 py-0.5 rounded bg-accent text-[10px]">built-in</span>}</div>
                </div>
                <label className="px-3 py-1.5 rounded-md border border-dashed text-xs cursor-pointer hover:border-maroon flex items-center gap-1">
                  {uploadingFor === c.slug ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />} Change Image
                  <input type="file" accept="image/*" className="hidden" onChange={(e)=>onImageChange(c.slug, e)} disabled={uploadingFor===c.slug || !cloudReady} />
                </label>
                <div className="flex items-center gap-2">
                  <Power className={`h-4 w-4 ${c.active === false ? 'text-muted-foreground' : 'text-green-700'}`} />
                  <Switch checked={c.active !== false} onCheckedChange={(v)=>onToggle(c.slug, v)} />
                  <span className={`text-xs font-medium ${c.active === false ? 'text-muted-foreground' : 'text-green-700'}`}>{c.active === false ? 'Inactive' : 'Active'}</span>
                </div>
                {!isSeed(c.slug) && (
                  <Button variant="ghost" size="icon" onClick={()=>deleteCustom(c.slug)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SettingsManager({ token }) {
  const [s, setS] = useState(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(null);
  const auth = { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } };
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  const cloudReady = cloudName && preset;

  useEffect(() => { fetch('/api/settings').then(r=>r.json()).then(setS).catch(()=>{}); }, []);

  if (!s) return <div className="text-center py-10"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></div>;

  const set = (key, val) => setS(prev => ({ ...prev, [key]: val }));
  const setPage = (page, key, val) => setS(prev => ({ ...prev, pages: { ...prev.pages, [page]: { ...prev.pages?.[page], [key]: val } } }));

  const uploadTo = async (key, file) => {
    if (!cloudReady) { toast.error('Cloudinary not configured'); return; }
    setUploading(key);
    try {
      const fd = new FormData(); fd.append('file', file); fd.append('upload_preset', preset);
      const r = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: 'POST', body: fd });
      const d = await r.json();
      if (!d.secure_url) throw new Error(d.error?.message || 'Upload failed');
      set(key, d.secure_url);
      toast.success('Uploaded');
    } catch (e) { toast.error(e.message); }
    finally { setUploading(null); }
  };

  const save = async () => {
    setBusy(true);
    try {
      const r = await fetch('/api/settings', { method: 'PUT', ...auth, body: JSON.stringify(s) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Failed');
      setS(d);
      toast.success('Settings saved \u2014 changes are live across all pages');
    } catch (e) { toast.error(e.message); }
    finally { setBusy(false); }
  };

  const reset = async () => {
    if (!confirm('Reset all settings to defaults? This cannot be undone.')) return;
    setBusy(true);
    try {
      const r = await fetch('/api/settings/reset', { method: 'POST', ...auth });
      const d = await r.json();
      setS(d);
      toast.success('Settings reset to defaults');
    } catch (e) { toast.error(e.message); }
    finally { setBusy(false); }
  };

  const pageKeys = [
    { key: 'home', label: 'Home Page' },
    { key: 'products', label: 'Products / Categories' },
    { key: 'about', label: 'About Us' },
    { key: 'location', label: 'Location' },
    { key: 'login', label: 'Sign In' },
    { key: 'signup', label: 'Sign Up' },
    { key: 'cart', label: 'Cart' },
    { key: 'checkout', label: 'Checkout' },
    { key: 'account', label: 'Account' },
  ];

  const ImageField = ({ field, label }) => (
    <div>
      <Label>{label}</Label>
      <div className="flex items-center gap-2 mt-1">
        <Input value={s[field] || ''} onChange={(e)=>set(field, e.target.value)} placeholder="Image URL or upload" className="flex-1" />
        <label className="px-3 py-2 rounded-md border text-sm cursor-pointer hover:border-maroon flex items-center gap-1 shrink-0">
          {uploading === field ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Upload
          <input type="file" accept="image/*" className="hidden" onChange={(e)=>{const f=e.target.files?.[0]; if(f) uploadTo(field, f); e.target.value='';}} disabled={uploading || !cloudReady} />
        </label>
        {s[field] && <div className="relative h-10 w-10 rounded overflow-hidden border shrink-0"><Image src={s[field]} alt="" fill className="object-cover" sizes="50px" /></div>}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 pb-20">
      <div className="sticky top-0 z-10 bg-background py-2 -mx-2 px-2 border-b flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl text-maroon">Site Settings</h2>
          <p className="text-xs text-muted-foreground">Edit SEO, branding, contact details and per-page meta. Changes take effect immediately.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={reset} disabled={busy}><RotateCcw className="h-4 w-4 mr-1" /> Reset</Button>
          <Button onClick={save} disabled={busy} className="bg-maroon text-primary-foreground"><Save className="h-4 w-4 mr-1" />{busy?'Saving...':'Save Changes'}</Button>
        </div>
      </div>

      <Tabs defaultValue="branding">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="branding">Branding</TabsTrigger>
          <TabsTrigger value="seo">Default SEO</TabsTrigger>
          <TabsTrigger value="pages">Per-Page Meta</TabsTrigger>
          <TabsTrigger value="business">Business Info</TabsTrigger>
          <TabsTrigger value="social">Social & Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="branding" className="mt-5">
          <Card><CardContent className="p-5 grid md:grid-cols-2 gap-4">
            <div><Label>Site Name</Label><Input value={s.site_name||''} onChange={e=>set('site_name', e.target.value)} /></div>
            <div><Label>Tagline</Label><Input value={s.tagline||''} onChange={e=>set('tagline', e.target.value)} /></div>
            <ImageField field="favicon_url" label="Favicon (.ico / .png 32x32)" />
            <ImageField field="logo_url" label="Logo (square)" />
            <div className="md:col-span-2"><ImageField field="og_image" label="Default OG Image (1200x630 recommended)" /></div>
            <div><Label>Primary Color (hex)</Label><Input value={s.primary_color||''} onChange={e=>set('primary_color', e.target.value)} placeholder="#7a1f2e" /></div>
            <div><Label>Canonical Base URL (optional)</Label><Input value={s.canonical_base||''} onChange={e=>set('canonical_base', e.target.value)} placeholder="https://swathitextiles.com" /></div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="seo" className="mt-5">
          <Card><CardContent className="p-5 space-y-4">
            <p className="text-xs text-muted-foreground">These defaults are used as fallback for every page that doesn't have its own meta.</p>
            <div><Label>Default Page Title</Label><Input value={s.default_title||''} onChange={e=>set('default_title', e.target.value)} /></div>
            <div><Label>Default Description (max 160 chars)</Label><Textarea rows={3} value={s.default_description||''} onChange={e=>set('default_description', e.target.value)} /><div className="text-xs text-muted-foreground mt-1">{(s.default_description||'').length} chars</div></div>
            <div><Label>Default Keywords (comma separated)</Label><Input value={s.default_keywords||''} onChange={e=>set('default_keywords', e.target.value)} /></div>
            <div>
              <Label>Default Robots Directive</Label>
              <Select value={s.default_robots||'index, follow'} onValueChange={(v)=>set('default_robots', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="index, follow">index, follow (recommended)</SelectItem>
                  <SelectItem value="noindex, follow">noindex, follow</SelectItem>
                  <SelectItem value="index, nofollow">index, nofollow</SelectItem>
                  <SelectItem value="noindex, nofollow">noindex, nofollow</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Schema.org Type</Label>
              <Select value={s.schema_type||'Store'} onValueChange={(v)=>set('schema_type', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Store">Store</SelectItem>
                  <SelectItem value="ClothingStore">ClothingStore</SelectItem>
                  <SelectItem value="LocalBusiness">LocalBusiness</SelectItem>
                  <SelectItem value="Organization">Organization</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="pages" className="mt-5">
          <div className="space-y-3">
            {pageKeys.map(({ key, label }) => (
              <Card key={key}>
                <CardHeader className="pb-2"><CardTitle className="font-display text-maroon text-base">{label} <span className="text-xs font-normal text-muted-foreground">/{key === 'home' ? '' : key}</span></CardTitle></CardHeader>
                <CardContent className="pt-2 grid md:grid-cols-2 gap-3">
                  <div className="md:col-span-2"><Label>Title</Label><Input value={s.pages?.[key]?.title || ''} onChange={(e)=>setPage(key, 'title', e.target.value)} placeholder="(uses default if empty)" /></div>
                  <div className="md:col-span-2"><Label>Description</Label><Textarea rows={2} value={s.pages?.[key]?.description || ''} onChange={(e)=>setPage(key, 'description', e.target.value)} placeholder="(uses default if empty)" /></div>
                  <div><Label>Keywords</Label><Input value={s.pages?.[key]?.keywords || ''} onChange={(e)=>setPage(key, 'keywords', e.target.value)} /></div>
                  <div>
                    <Label>Robots</Label>
                    <Select value={s.pages?.[key]?.robots || 'index, follow'} onValueChange={(v)=>setPage(key, 'robots', v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="index, follow">index, follow</SelectItem>
                        <SelectItem value="noindex, follow">noindex, follow</SelectItem>
                        <SelectItem value="index, nofollow">index, nofollow</SelectItem>
                        <SelectItem value="noindex, nofollow">noindex, nofollow</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="business" className="mt-5">
          <Card><CardContent className="p-5 grid md:grid-cols-2 gap-4">
            <div><Label>Business Name</Label><Input value={s.business_name||''} onChange={e=>set('business_name', e.target.value)} /></div>
            <div><Label>Phone (display)</Label><Input value={s.business_phone||''} onChange={e=>set('business_phone', e.target.value)} /></div>
            <div><Label>WhatsApp Number (digits + country code)</Label><Input value={s.whatsapp_phone||''} onChange={e=>set('whatsapp_phone', e.target.value)} placeholder="919876543210" /></div>
            <div><Label>Email</Label><Input type="email" value={s.business_email||''} onChange={e=>set('business_email', e.target.value)} /></div>
            <div className="md:col-span-2"><Label>Address Line</Label><Input value={s.address_line||''} onChange={e=>set('address_line', e.target.value)} /></div>
            <div><Label>City</Label><Input value={s.address_city||''} onChange={e=>set('address_city', e.target.value)} /></div>
            <div><Label>State</Label><Input value={s.address_state||''} onChange={e=>set('address_state', e.target.value)} /></div>
            <div><Label>Pincode</Label><Input value={s.address_pincode||''} onChange={e=>set('address_pincode', e.target.value)} /></div>
            <div><Label>Country</Label><Input value={s.address_country||''} onChange={e=>set('address_country', e.target.value)} /></div>
            <div className="md:col-span-2"><Label>Open Hours</Label><Input value={s.open_hours||''} onChange={e=>set('open_hours', e.target.value)} /></div>
            <div className="md:col-span-2"><Label>Google Map Embed URL</Label><Input value={s.map_embed_url||''} onChange={e=>set('map_embed_url', e.target.value)} placeholder="https://www.google.com/maps?q=...&output=embed" /></div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="social" className="mt-5">
          <Card><CardContent className="p-5 grid md:grid-cols-2 gap-4">
            <div><Label>Instagram URL</Label><Input value={s.social_instagram||''} onChange={e=>set('social_instagram', e.target.value)} /></div>
            <div><Label>Facebook URL</Label><Input value={s.social_facebook||''} onChange={e=>set('social_facebook', e.target.value)} /></div>
            <div><Label>YouTube URL</Label><Input value={s.social_youtube||''} onChange={e=>set('social_youtube', e.target.value)} /></div>
            <div></div>
            <div><Label>Google Analytics ID (G-XXXX or UA-XXXX)</Label><Input value={s.google_analytics_id||''} onChange={e=>set('google_analytics_id', e.target.value)} /></div>
            <div><Label>Google Site Verification Token</Label><Input value={s.google_site_verification||''} onChange={e=>set('google_site_verification', e.target.value)} /></div>
          </CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function App() { return <Admin />; }
export default App;
