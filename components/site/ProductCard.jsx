'use client';

import Link from 'next/link';
import { Heart, ShoppingBag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/lib/cart-context';
import { formatINR, discountPct } from '@/lib/format';
import OptimizedImage from '@/components/site/OptimizedImage';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlist } = useCart();
  const wished = wishlist.includes(product.id);
  const off = discountPct(product.price, product.mrp);

  return (
    <div className="group bg-card rounded-lg overflow-hidden border border-border card-hover relative">
      <Link href={`/products/${product.slug}`} className="block relative aspect-[3/4] overflow-hidden bg-muted">
        <OptimizedImage src={product.images[0]} alt={product.title} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
        {product.badges?.length > 0 && (
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {product.badges.map(b => (
              <Badge key={b} className="bg-maroon text-primary-foreground border-0 text-[10px]">{b}</Badge>
            ))}
          </div>
        )}
        {off > 0 && (
          <Badge className="absolute top-2 right-2 bg-secondary text-secondary-foreground border-0">{off}% OFF</Badge>
        )}
      </Link>
      <button
        onClick={() => toggleWishlist(product.id)}
        className={`absolute top-3 right-3 h-8 w-8 grid place-items-center rounded-full bg-white/95 shadow opacity-0 group-hover:opacity-100 transition ${wished ? '!opacity-100' : ''}`}
        aria-label="Wishlist"
      >
        <Heart className={`h-4 w-4 ${wished ? 'fill-maroon text-maroon' : 'text-maroon'}`} />
      </button>
      <div className="p-3">
        <Link href={`/products/${product.slug}`}>
          <h3 className="text-sm font-medium line-clamp-2 min-h-[2.5rem] hover:text-maroon">{product.title}</h3>
        </Link>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-semibold text-maroon">{formatINR(product.price)}</span>
          {product.mrp > product.price && (
            <span className="text-xs line-through text-muted-foreground">{formatINR(product.mrp)}</span>
          )}
        </div>
        <div className="mt-1 flex items-center justify-between">
          <div className="text-xs text-muted-foreground">★ {product.rating} ({product.reviews})</div>
          <button onClick={() => addToCart(product, { color: product.colors?.[0], size: product.sizes?.[0] })} className="text-maroon hover:text-secondary transition" aria-label="Add to cart">
            <ShoppingBag className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
