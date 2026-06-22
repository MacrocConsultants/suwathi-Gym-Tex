'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useCart } from '@/lib/cart-context';
import { PRODUCTS } from '@/lib/data';
import { formatINR } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Heart, Package, MapPin, User } from 'lucide-react';

function Account() {
  const params = useSearchParams();
  const initTab = params.get('tab') || 'profile';
  const [tab, setTab] = useState(initTab);
  const { wishlist } = useCart();
  const wishProducts = PRODUCTS.filter(p => wishlist.includes(p.id));
  const [orders, setOrders] = useState([]);
  const [orderId, setOrderId] = useState('');

  const trackOrder = async () => {
    if (!orderId) return;
    const r = await fetch(`/api/orders/${orderId}`);
    if (r.ok) {
      const o = await r.json();
      setOrders([o]);
    } else {
      setOrders([]);
    }
  };

  return (
    <div className="container py-8">
      <h1 className="font-display text-3xl text-maroon mb-6">My Account</h1>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="profile"><User className="h-4 w-4 mr-2" /> Profile</TabsTrigger>
          <TabsTrigger value="orders"><Package className="h-4 w-4 mr-2" /> Track Order</TabsTrigger>
          <TabsTrigger value="wishlist"><Heart className="h-4 w-4 mr-2" /> Wishlist ({wishlist.length})</TabsTrigger>
          <TabsTrigger value="addresses"><MapPin className="h-4 w-4 mr-2" /> Addresses</TabsTrigger>
        </TabsList>
        <TabsContent value="profile" className="mt-6">
          <Card><CardHeader><CardTitle className="font-display text-maroon">Welcome</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Customer accounts are powered by Supabase. After your Supabase keys are added to .env, sign in/sign up will be enabled here.</p>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="orders" className="mt-6">
          <Card><CardHeader><CardTitle className="font-display text-maroon">Track Your Order</CardTitle></CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <input className="flex-1 px-3 py-2 border rounded-md" placeholder="Enter Order ID" value={orderId} onChange={e=>setOrderId(e.target.value)} />
                <Button onClick={trackOrder} className="bg-maroon text-primary-foreground">Track</Button>
              </div>
              <div className="mt-4 space-y-3">
                {orders.map(o => (
                  <Card key={o.id}><CardContent className="p-4">
                    <div className="flex justify-between"><span className="font-mono text-sm">#{o.id.slice(0,8).toUpperCase()}</span><Badge>{o.status}</Badge></div>
                    <div className="text-sm text-muted-foreground mt-1">Placed: {new Date(o.created_at).toLocaleString()}</div>
                    <div className="mt-2 space-y-1 text-sm">
                      {o.items?.map((i,k)=><div key={k} className="flex justify-between"><span>{i.title} x{i.qty}</span><span>{formatINR(i.price*i.qty)}</span></div>)}
                    </div>
                    <div className="flex justify-between border-t pt-2 mt-2 font-semibold text-maroon"><span>Total</span><span>{formatINR(o.total)}</span></div>
                  </CardContent></Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="wishlist" className="mt-6">
          {wishProducts.length === 0 ? <p className="text-muted-foreground">Your wishlist is empty.</p> : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {wishProducts.map(p => (
                <Link key={p.id} href={`/products/${p.slug}`} className="block group">
                  <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-muted"><Image src={p.images[0]} alt={p.title} fill className="object-cover" sizes="200px" unoptimized /></div>
                  <div className="text-sm mt-2 line-clamp-2 group-hover:text-maroon">{p.title}</div>
                  <div className="font-semibold text-maroon">{formatINR(p.price)}</div>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="addresses" className="mt-6">
          <Card><CardContent className="p-6 text-sm text-muted-foreground">Saved addresses will appear here once you sign in.</CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function App() { return <Suspense fallback={<div className="container py-20 text-center">Loading...</div>}><Account /></Suspense>; }
export default App;
