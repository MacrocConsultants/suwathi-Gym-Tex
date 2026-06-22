'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { useCart } from '@/lib/cart-context';
import { formatINR } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2, Plus, Minus, Tag, ShoppingBag, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

const COUPONS = { SWATHI10: 0.10, FESTIVE20: 0.20, NEW100: 100 }; // pct or fixed

function Cart() {
  const { items, updateQty, removeItem, subtotal } = useCart();
  const [coupon, setCoupon] = useState('');
  const [applied, setApplied] = useState(null);

  const apply = () => {
    const c = COUPONS[coupon.toUpperCase()];
    if (!c) { toast.error('Invalid coupon'); return; }
    const discount = c < 1 ? subtotal * c : c;
    setApplied({ code: coupon.toUpperCase(), discount });
    toast.success(`Coupon applied: -${formatINR(discount)}`);
  };

  const shipping = subtotal === 0 ? 0 : subtotal >= 2000 ? 0 : 99;
  const discount = applied?.discount || 0;
  const total = Math.max(0, subtotal - discount + shipping);

  if (items.length === 0) {
    return (
      <div className="container py-20 text-center">
        <ShoppingBag className="h-16 w-16 text-maroon mx-auto mb-4" />
        <h1 className="font-display text-3xl text-maroon">Your cart is empty</h1>
        <p className="text-muted-foreground mt-2">Browse our beautiful collection and find your perfect piece.</p>
        <Link href="/products"><Button className="mt-6 bg-maroon hover:bg-maroon/90 text-primary-foreground">Continue Shopping</Button></Link>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <h1 className="font-display text-3xl text-maroon mb-6">Your Cart ({items.length} items)</h1>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {items.map(it => (
            <div key={it.key} className="flex gap-4 bg-card border border-border rounded-lg p-3">
              <Link href={`/products/${it.slug}`} className="relative h-28 w-24 shrink-0 rounded-md overflow-hidden bg-muted">
                <Image src={it.image} alt={it.title} fill className="object-cover" sizes="100px" unoptimized />
              </Link>
              <div className="flex-1 min-w-0">
                <Link href={`/products/${it.slug}`}><h3 className="font-medium hover:text-maroon line-clamp-2">{it.title}</h3></Link>
                <div className="text-xs text-muted-foreground mt-1">{it.color && <>Color: {it.color}</>} {it.size && <> • Size: {it.size}</>}</div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="inline-flex items-center border border-border rounded-md">
                    <button onClick={()=>updateQty(it.key, it.qty-1)} className="px-2 py-1 hover:bg-accent"><Minus className="h-3 w-3" /></button>
                    <span className="px-3 text-sm min-w-[32px] text-center">{it.qty}</span>
                    <button onClick={()=>updateQty(it.key, it.qty+1)} className="px-2 py-1 hover:bg-accent"><Plus className="h-3 w-3" /></button>
                  </div>
                  <button onClick={()=>removeItem(it.key)} className="text-destructive text-sm flex items-center gap-1 hover:underline"><Trash2 className="h-3 w-3" /> Remove</button>
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-maroon">{formatINR(it.price * it.qty)}</div>
                <div className="text-xs text-muted-foreground">{formatINR(it.price)} each</div>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-card border border-border rounded-lg p-5 sticky top-24">
            <h3 className="font-display text-xl text-maroon mb-4">Order Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatINR(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{shipping === 0 ? <span className="text-green-700">FREE</span> : formatINR(shipping)}</span></div>
              {applied && <div className="flex justify-between text-green-700"><span>Discount ({applied.code})</span><span>-{formatINR(discount)}</span></div>}
              <div className="border-t pt-2 flex justify-between font-semibold text-lg text-maroon"><span>Total</span><span>{formatINR(total)}</span></div>
            </div>
            <div className="mt-4 flex gap-2">
              <Input value={coupon} onChange={e=>setCoupon(e.target.value)} placeholder="Coupon code" />
              <Button onClick={apply} variant="outline" className="border-maroon text-maroon"><Tag className="h-4 w-4" /></Button>
            </div>
            <div className="text-xs text-muted-foreground mt-1">Try: SWATHI10, FESTIVE20, NEW100</div>
            <Link href="/checkout"><Button size="lg" className="w-full mt-5 bg-maroon hover:bg-maroon/90 text-primary-foreground">Checkout <ArrowRight className="ml-2 h-4 w-4" /></Button></Link>
            <Link href="/products"><Button variant="ghost" size="sm" className="w-full mt-2 text-maroon">Continue Shopping</Button></Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function App() { return <Cart />; }
export default App;
