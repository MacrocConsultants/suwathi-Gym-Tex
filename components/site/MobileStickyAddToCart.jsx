'use client';

import { useCart } from '@/lib/cart-context';
import { Button } from '@/components/ui/button';
import { ShoppingBag, MessageCircle } from 'lucide-react';
import { formatINR } from '@/lib/format';

/**
 * Sticky bottom add-to-cart bar shown only on mobile/tablet for the product detail page.
 */
export default function MobileStickyAddToCart({ product, color, size, qty, onWhatsApp }) {
  const { addToCart } = useCart();
  return (
    <div className="lg:hidden fixed bottom-[60px] inset-x-0 z-30 bg-card/95 backdrop-blur border-t border-border px-3 py-2 shadow-[0_-8px_24px_-12px_rgba(122,31,46,0.3)]">
      <div className="flex items-center gap-2">
        <div className="shrink-0">
          <div className="text-[10px] text-muted-foreground leading-tight">Total</div>
          <div className="font-bold text-maroon">{formatINR(product.price * qty)}</div>
        </div>
        <Button onClick={onWhatsApp} variant="outline" size="icon" className="shrink-0 border-green-600 text-green-700 h-11 w-11" aria-label="Order via WhatsApp">
          <MessageCircle className="h-5 w-5" />
        </Button>
        <Button
          onClick={() => addToCart(product, { color, size, qty })}
          size="lg"
          className="flex-1 bg-maroon hover:bg-maroon/90 text-primary-foreground h-11"
        >
          <ShoppingBag className="mr-2 h-5 w-5" /> Add to Cart
        </Button>
        <Button
          onClick={() => { addToCart(product, { color, size, qty }); window.location.href = '/checkout'; }}
          size="lg"
          className="flex-1 bg-secondary hover:bg-secondary/90 text-secondary-foreground h-11"
        >
          Buy Now
        </Button>
      </div>
    </div>
  );
}
