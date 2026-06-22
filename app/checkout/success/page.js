'use client';

import Link from 'next/link';
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Package, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatINR } from '@/lib/format';

function Success() {
  const params = useSearchParams();
  const orderId = params.get('order');
  const [order, setOrder] = useState(null);

  useEffect(() => {
    if (!orderId) return;
    fetch(`/api/orders/${orderId}`).then(r => r.json()).then(setOrder).catch(() => {});
  }, [orderId]);

  return (
    <div className="container py-16 max-w-2xl text-center">
      <div className="h-20 w-20 rounded-full bg-green-100 grid place-items-center mx-auto mb-5">
        <CheckCircle2 className="h-12 w-12 text-green-700" />
      </div>
      <h1 className="font-display text-3xl md:text-4xl text-maroon">Thank you for your order!</h1>
      <p className="text-muted-foreground mt-2">We've received your order and will be in touch shortly.</p>
      {orderId && <div className="mt-4 text-sm">Order ID: <span className="font-mono font-semibold text-maroon">#{orderId.slice(0,8).toUpperCase()}</span></div>}
      {order && (
        <div className="mt-6 bg-card border border-border rounded-lg p-5 text-left">
          <h3 className="font-display text-lg text-maroon mb-3 flex items-center gap-2"><Package className="h-5 w-5" /> Order Summary</h3>
          <div className="space-y-2 text-sm">
            {order.items?.map((i, k) => (
              <div key={k} className="flex justify-between"><span>{i.title} x{i.qty}</span><span>{formatINR(i.price*i.qty)}</span></div>
            ))}
            <div className="border-t pt-2 flex justify-between font-semibold text-maroon"><span>Total</span><span>{formatINR(order.total)}</span></div>
            <div className="text-xs text-muted-foreground pt-2">Payment: {order.payment_method?.toUpperCase()} • Status: {order.status}</div>
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-3 justify-center mt-6">
        <Link href="/products"><Button className="bg-maroon hover:bg-maroon/90 text-primary-foreground">Continue Shopping</Button></Link>
        <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer"><Button variant="outline" className="border-green-600 text-green-700 hover:bg-green-600 hover:text-white"><MessageCircle className="h-4 w-4 mr-2" /> Chat with us</Button></a>
      </div>
    </div>
  );
}

function App() {
  return <Suspense fallback={<div className="container py-20 text-center">Loading...</div>}><Success /></Suspense>;
}
export default App;
