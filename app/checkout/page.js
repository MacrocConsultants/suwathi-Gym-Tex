'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/lib/cart-context';
import { formatINR } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Truck, MessageCircle, ShieldCheck, CreditCard } from 'lucide-react';
import { toast } from 'sonner';

function Checkout() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [payment, setPayment] = useState('cod');
  const [form, setForm] = useState({
    name: '', email: '', phone: '', line1: '', line2: '', city: 'Gudiyattam', state: 'Tamil Nadu', pincode: '', notes: ''
  });

  const shipping = subtotal >= 2000 ? 0 : 99;
  const total = subtotal + shipping;

  const onChange = (k) => (e) => setForm(s => ({ ...s, [k]: e.target.value }));

  const placeOrder = async () => {
    if (!form.name || !form.phone || !form.line1 || !form.pincode) {
      toast.error('Please fill all required fields');
      return;
    }
    if (items.length === 0) return;
    setLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(i => ({ id: i.id, title: i.title, price: i.price, qty: i.qty, color: i.color, size: i.size, image: i.image })),
          customer: form,
          payment_method: payment,
          subtotal, shipping, total,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to place order');
      clearCart();
      router.push(`/checkout/success?order=${data.order_id}`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  const orderViaWhatsApp = () => {
    const lines = items.map(i => `- ${i.title} (${i.color||''} ${i.size||''}) x${i.qty} — ${formatINR(i.price*i.qty)}`).join('\n');
    const msg = `*New Order Inquiry*\n\nCustomer: ${form.name}\nPhone: ${form.phone}\n\nItems:\n${lines}\n\nSubtotal: ${formatINR(subtotal)}\nShipping: ${formatINR(shipping)}\nTotal: ${formatINR(total)}\n\nAddress: ${form.line1}, ${form.city}, ${form.state} - ${form.pincode}`;
    window.open(`https://wa.me/919876543210?text=${encodeURIComponent(msg)}`, '_blank');
  };

  if (items.length === 0) {
    return (
      <div className="container py-20 text-center">
        <h1 className="font-display text-3xl text-maroon">Cart is empty</h1>
        <Link href="/products"><Button className="mt-4 bg-maroon text-primary-foreground">Shop now</Button></Link>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <h1 className="font-display text-3xl text-maroon mb-6">Checkout</h1>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border rounded-lg p-5">
            <h2 className="font-display text-xl text-maroon mb-4">Shipping Information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><Label>Full Name *</Label><Input value={form.name} onChange={onChange('name')} required /></div>
              <div><Label>Phone *</Label><Input value={form.phone} onChange={onChange('phone')} required /></div>
              <div className="sm:col-span-2"><Label>Email</Label><Input type="email" value={form.email} onChange={onChange('email')} /></div>
              <div className="sm:col-span-2"><Label>Address Line 1 *</Label><Input value={form.line1} onChange={onChange('line1')} required /></div>
              <div className="sm:col-span-2"><Label>Address Line 2</Label><Input value={form.line2} onChange={onChange('line2')} /></div>
              <div><Label>City</Label><Input value={form.city} onChange={onChange('city')} /></div>
              <div><Label>State</Label><Input value={form.state} onChange={onChange('state')} /></div>
              <div><Label>Pincode *</Label><Input value={form.pincode} onChange={onChange('pincode')} required /></div>
              <div className="sm:col-span-2"><Label>Order Notes (optional)</Label><Textarea value={form.notes} onChange={onChange('notes')} /></div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-lg p-5">
            <h2 className="font-display text-xl text-maroon mb-4">Payment Method</h2>
            <RadioGroup value={payment} onValueChange={setPayment}>
              <label className="flex items-start gap-3 p-3 rounded-md border border-border cursor-pointer hover:bg-accent/30">
                <RadioGroupItem value="cod" id="cod" className="mt-1" />
                <div className="flex-1">
                  <div className="font-medium flex items-center gap-2"><Truck className="h-4 w-4 text-maroon" /> Cash on Delivery</div>
                  <div className="text-xs text-muted-foreground">Pay in cash when your order arrives.</div>
                </div>
              </label>
              <label className="flex items-start gap-3 p-3 rounded-md border border-border cursor-not-allowed opacity-60">
                <RadioGroupItem value="razorpay" id="razorpay" disabled className="mt-1" />
                <div className="flex-1">
                  <div className="font-medium flex items-center gap-2"><CreditCard className="h-4 w-4 text-maroon" /> Razorpay (Cards, UPI, Netbanking)</div>
                  <div className="text-xs text-muted-foreground">Coming soon — will be enabled after Razorpay keys are configured.</div>
                </div>
              </label>
              <label className="flex items-start gap-3 p-3 rounded-md border border-border cursor-pointer hover:bg-accent/30">
                <RadioGroupItem value="whatsapp" id="whatsapp" className="mt-1" />
                <div className="flex-1">
                  <div className="font-medium flex items-center gap-2"><MessageCircle className="h-4 w-4 text-green-700" /> Order via WhatsApp</div>
                  <div className="text-xs text-muted-foreground">Continue ordering directly with our team on WhatsApp.</div>
                </div>
              </label>
            </RadioGroup>
          </div>
        </div>

        <div>
          <div className="bg-card border border-border rounded-lg p-5 sticky top-24">
            <h3 className="font-display text-xl text-maroon mb-3">Order Summary</h3>
            <div className="space-y-2 max-h-64 overflow-auto pr-1">
              {items.map(i => (
                <div key={i.key} className="flex gap-3 items-center text-sm">
                  <div className="relative h-12 w-12 rounded overflow-hidden bg-muted shrink-0"><Image src={i.image} alt="" fill className="object-cover" sizes="50px" unoptimized /></div>
                  <div className="flex-1 min-w-0"><div className="truncate">{i.title}</div><div className="text-xs text-muted-foreground">x{i.qty}</div></div>
                  <div className="text-sm font-medium">{formatINR(i.price*i.qty)}</div>
                </div>
              ))}
            </div>
            <div className="my-3 gold-divider" />
            <div className="text-sm space-y-1">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatINR(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{shipping===0?<span className="text-green-700">FREE</span>:formatINR(shipping)}</span></div>
              <div className="flex justify-between font-semibold text-lg text-maroon pt-2 border-t"><span>Total</span><span>{formatINR(total)}</span></div>
            </div>
            {payment === 'whatsapp' ? (
              <Button onClick={orderViaWhatsApp} size="lg" className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white"><MessageCircle className="mr-2 h-4 w-4" /> Send Order on WhatsApp</Button>
            ) : (
              <Button onClick={placeOrder} disabled={loading} size="lg" className="w-full mt-4 bg-maroon hover:bg-maroon/90 text-primary-foreground">{loading?'Placing...':'Place Order'}</Button>
            )}
            <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 text-green-700" /> Secure checkout</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function App() { return <Checkout />; }
export default App;
