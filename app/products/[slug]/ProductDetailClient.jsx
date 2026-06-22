'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PRODUCTS } from '@/lib/data';
import { formatINR, discountPct } from '@/lib/format';
import { useCart } from '@/lib/cart-context';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import ProductCard from '@/components/site/ProductCard';
import { Star, Heart, ShoppingBag, Share2, Truck, ShieldCheck, RefreshCw, MessageCircle, Check } from 'lucide-react';
import MobileStickyAddToCart from '@/components/site/MobileStickyAddToCart';
import SizeGuide from '@/components/site/SizeGuide';

export default function ProductDetailClient({ product, slug }) {
  if (!product) notFound();
  const { addToCart, toggleWishlist, wishlist } = useCart();
  const wished = wishlist.includes(product.id);
  const [activeImg, setActiveImg] = useState(0);
  const [color, setColor] = useState(product.colors?.[0]);
  const [size, setSize] = useState(product.sizes?.[0]);
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState(false);
  const off = discountPct(product.price, product.mrp);

  const related = useMemo(() => PRODUCTS.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4), [product]);

  const onAdd = () => addToCart(product, { color, size, qty });
  const onBuy = () => { addToCart(product, { color, size, qty }); window.location.href = '/checkout'; };
  const onShareWA = () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const msg = `Check this out at Swathi Gudiyattam Textiles: ${product.title} — ${formatINR(product.price)}\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
  };
  const onOrderWA = () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const msg = `Hello, I'd like to order:\n\n*${product.title}*\nColor: ${color}\nSize: ${size}\nQty: ${qty}\nPrice: ${formatINR(product.price)}\n\nLink: ${url}`;
    window.open(`https://wa.me/919876543210?text=${encodeURIComponent(msg)}`, '_blank');
  };

  // Product JSON-LD schema
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    image: product.images,
    description: product.description,
    sku: product.id,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: product.price,
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
    aggregateRating: product.rating ? {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      reviewCount: product.reviews,
    } : undefined,
  };

  return (
    <div className="container py-6 pb-32 lg:pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-xs text-muted-foreground mb-4">
        <Link href="/" className="hover:text-maroon">Home</Link> / <Link href="/products" className="hover:text-maroon">Products</Link> / <span className="text-foreground">{product.title}</span>
      </nav>

      <div className="grid lg:grid-cols-2 gap-8">
        <div>
          <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-border bg-muted cursor-zoom-in" onClick={()=>setZoom(true)}>
            <Image src={product.images[activeImg]} alt={product.title} fill className="object-cover" sizes="(max-width:768px) 100vw, 50vw" priority />
            {off > 0 && <Badge className="absolute top-3 right-3 bg-secondary text-secondary-foreground border-0">{off}% OFF</Badge>}
          </div>
          <div className="grid grid-cols-5 gap-2 mt-3">
            {product.images.map((img, i) => (
              <button key={i} onClick={()=>setActiveImg(i)} className={`relative aspect-square rounded-md overflow-hidden border-2 ${activeImg===i ? 'border-maroon':'border-border'}`}>
                <Image src={img} alt="" fill className="object-cover" sizes="100px" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex gap-2 mb-2">
            {product.badges?.map(b => <Badge key={b} className="bg-maroon text-primary-foreground border-0">{b}</Badge>)}
          </div>
          <h1 className="font-display text-2xl md:text-3xl text-maroon">{product.title}</h1>
          <div className="flex items-center gap-3 mt-2 text-sm">
            <div className="flex items-center gap-1 text-secondary">
              {Array.from({length:5}).map((_,i)=><Star key={i} className={`h-4 w-4 ${i < Math.round(product.rating) ? 'fill-current':''}`} />)}
              <span className="text-foreground ml-1 font-medium">{product.rating}</span>
            </div>
            <span className="text-muted-foreground">({product.reviews} reviews)</span>
            <span className="text-muted-foreground">•</span>
            <span className={product.stock > 5 ? 'text-green-700' : 'text-orange-600'}>{product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</span>
          </div>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-maroon">{formatINR(product.price)}</span>
            {product.mrp > product.price && <>
              <span className="text-lg line-through text-muted-foreground">{formatINR(product.mrp)}</span>
              <Badge className="bg-green-100 text-green-800 border-0">{off}% OFF</Badge>
            </>}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Inclusive of all taxes • Free shipping above ₹2,000</p>

          <div className="my-5 gold-divider w-full" />

          {product.colors?.length > 0 && (
            <div className="mb-4">
              <div className="text-sm font-medium mb-2">Color: <span className="text-maroon">{color}</span></div>
              <div className="flex flex-wrap gap-2">
                {product.colors.map(c => (
                  <button key={c} onClick={()=>setColor(c)} className={`px-3 py-1.5 rounded-full text-sm border ${color===c ? 'border-maroon bg-maroon text-primary-foreground':'border-border hover:border-maroon'}`}>
                    {color===c && <Check className="inline h-3 w-3 mr-1" />}{c}
                  </button>
                ))}
              </div>
            </div>
          )}
          {product.sizes?.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-medium">Size: <span className="text-maroon">{size}</span></div>
                <SizeGuide sizes={product.sizes} />
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map(s => (
                  <button key={s} onClick={()=>setSize(s)} className={`px-4 py-1.5 rounded-md text-sm border ${size===s ? 'border-maroon bg-maroon text-primary-foreground':'border-border hover:border-maroon'}`}>{s}</button>
                ))}
              </div>
            </div>
          )}

          <div className="mb-5">
            <div className="text-sm font-medium mb-2">Quantity</div>
            <div className="inline-flex items-center border border-border rounded-md">
              <button onClick={()=>setQty(Math.max(1, qty-1))} className="px-3 py-2 hover:bg-accent">−</button>
              <span className="px-4 py-2 min-w-[40px] text-center">{qty}</span>
              <button onClick={()=>setQty(qty+1)} className="px-3 py-2 hover:bg-accent">+</button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button onClick={onAdd} size="lg" className="flex-1 bg-maroon hover:bg-maroon/90 text-primary-foreground"><ShoppingBag className="mr-2 h-5 w-5" /> Add to Cart</Button>
            <Button onClick={onBuy} size="lg" className="flex-1 bg-secondary hover:bg-secondary/90 text-secondary-foreground">Buy Now</Button>
            <Button onClick={()=>toggleWishlist(product.id)} size="lg" variant="outline" className="border-maroon"><Heart className={`h-5 w-5 ${wished?'fill-maroon text-maroon':'text-maroon'}`} /></Button>
          </div>
          <div className="flex gap-3 mt-3">
            <Button onClick={onOrderWA} variant="outline" className="flex-1 border-green-600 text-green-700 hover:bg-green-600 hover:text-white"><MessageCircle className="mr-2 h-4 w-4" /> Order via WhatsApp</Button>
            <Button onClick={onShareWA} variant="outline" className="border-border"><Share2 className="h-4 w-4" /></Button>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-2 text-xs text-center">
            <div className="p-3 rounded-lg bg-accent/40"><Truck className="h-5 w-5 mx-auto text-maroon mb-1" />Free Shipping</div>
            <div className="p-3 rounded-lg bg-accent/40"><ShieldCheck className="h-5 w-5 mx-auto text-maroon mb-1" />Authentic</div>
            <div className="p-3 rounded-lg bg-accent/40"><RefreshCw className="h-5 w-5 mx-auto text-maroon mb-1" />7-day Return</div>
          </div>
        </div>
      </div>

      <div className="mt-12">
        <Tabs defaultValue="desc">
          <TabsList>
            <TabsTrigger value="desc">Description</TabsTrigger>
            <TabsTrigger value="fabric">Fabric & Care</TabsTrigger>
            <TabsTrigger value="reviews">Reviews ({product.reviews})</TabsTrigger>
          </TabsList>
          <TabsContent value="desc" className="mt-4 text-sm leading-relaxed text-foreground/85">{product.description}</TabsContent>
          <TabsContent value="fabric" className="mt-4 text-sm leading-relaxed text-foreground/85">
            <div className="grid sm:grid-cols-2 gap-3">
              <div><span className="font-semibold text-maroon">Fabric:</span> {product.fabric}</div>
              <div><span className="font-semibold text-maroon">Length:</span> {product.length}</div>
              <div className="sm:col-span-2"><span className="font-semibold text-maroon">Care:</span> {product.care}</div>
            </div>
          </TabsContent>
          <TabsContent value="reviews" className="mt-4 text-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="text-4xl font-bold text-maroon">{product.rating}</div>
              <div>
                <div className="flex text-secondary">{Array.from({length:5}).map((_,i)=><Star key={i} className={`h-4 w-4 ${i<Math.round(product.rating)?'fill-current':''}`} />)}</div>
                <div className="text-xs text-muted-foreground">{product.reviews} verified reviews</div>
              </div>
            </div>
            <p className="text-muted-foreground">Reviews coming soon. Be the first to write a review!</p>
          </TabsContent>
        </Tabs>
      </div>

      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="font-display text-2xl text-maroon mb-6">You may also like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {related.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}

      {zoom && (
        <div onClick={()=>setZoom(false)} className="fixed inset-0 bg-black/90 z-50 grid place-items-center p-4 cursor-zoom-out">
          <Image src={product.images[activeImg]} alt={product.title} width={1200} height={1600} className="object-contain max-h-[90vh] w-auto" />
        </div>
      )}

      <MobileStickyAddToCart product={product} color={color} size={size} qty={qty} onWhatsApp={onOrderWA} />
    </div>
  );
}
