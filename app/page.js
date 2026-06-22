'use client';

import Link from 'next/link';
import Image from 'next/image';
import OptimizedImage from '@/components/site/OptimizedImage';
import { ArrowRight, Truck, ShieldCheck, RefreshCw, Award, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import ProductCard from '@/components/site/ProductCard';
import { PRODUCTS } from '@/lib/data';
import { useCategories } from '@/lib/use-categories';

const TESTIMONIALS = [
  { name: 'Priya R.', city: 'Chennai', text: 'Bought my wedding Kanchipuram saree here — the quality and zari work is unmatched. Got compliments throughout the wedding!', rating: 5 },
  { name: 'Lakshmi S.', city: 'Bangalore', text: 'Their cotton sarees are perfect for daily wear. Authentic handloom and fair prices. My new favorite store.', rating: 5 },
  { name: 'Anitha M.', city: 'Vellore', text: 'Festival shopping done in one trip! Loved the bridal collection. The team is so helpful on WhatsApp too.', rating: 5 },
];

function Home() {
  const { categories: CATEGORIES } = useCategories();
  const activeSlugs = new Set(CATEGORIES.map(c => c.slug));
  const visibleProducts = PRODUCTS.filter(p => activeSlugs.has(p.category));
  const featured = visibleProducts.filter(p => p.featured).slice(0, 8);
  const newArrivals = visibleProducts.filter(p => p.newArrival).slice(0, 4);
  const bestSellers = visibleProducts.filter(p => p.badges?.includes('Best Seller')).slice(0, 4);

  return (
    <div>
      {/* HERO */}
      <section className="relative gradient-hero overflow-hidden">
        <div className="container grid lg:grid-cols-2 gap-10 items-center py-12 lg:py-20">
          <div className="space-y-6">
            <Badge className="bg-secondary text-secondary-foreground border-0">✨ Festival Collection 2025</Badge>
            <h1 className="font-display text-4xl md:text-6xl text-maroon leading-[1.05]">
              Timeless Elegance,<br />
              <span className="text-gold">Woven for You.</span>
            </h1>
            <div className="gold-divider w-32" />
            <p className="text-lg text-muted-foreground max-w-lg">
              Discover handpicked Kanchipuram silks, Banarasi heirlooms, bridal couture and everyday traditional wear — straight from master weavers of South India.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/products"><Button size="lg" className="bg-maroon hover:bg-maroon/90 text-primary-foreground">Shop Collection <ArrowRight className="ml-2 h-4 w-4" /></Button></Link>
              <Link href="/products?category=bridal-collection"><Button size="lg" variant="outline" className="border-maroon text-maroon hover:bg-maroon hover:text-primary-foreground">Bridal Edit</Button></Link>
            </div>
            <div className="flex flex-wrap items-center gap-6 pt-2 text-sm">
              <div className="flex items-center gap-2"><Award className="h-5 w-5 text-gold" /><span>Since 1985</span></div>
              <div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-gold" /><span>100% Authentic</span></div>
              <div className="flex items-center gap-2"><Truck className="h-5 w-5 text-gold" /><span>Free shipping over ₹2000</span></div>
            </div>
          </div>
          <div className="relative">
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl shadow-maroon/30">
              <OptimizedImage src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200" alt="Premium silk saree" fill sizes="(max-width: 1024px) 100vw, 50vw" priority className="object-cover" />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-card rounded-xl shadow-xl p-4 border border-border max-w-[200px] hidden md:block">
              <div className="flex items-center gap-1 text-secondary"><Star className="h-4 w-4 fill-current" /><Star className="h-4 w-4 fill-current" /><Star className="h-4 w-4 fill-current" /><Star className="h-4 w-4 fill-current" /><Star className="h-4 w-4 fill-current" /></div>
              <p className="text-xs mt-1 text-muted-foreground">"Best textile store in Gudiyattam!"</p>
            </div>
            <div className="absolute -top-4 -right-4 bg-secondary text-secondary-foreground rounded-full h-24 w-24 grid place-items-center font-display text-center text-sm shadow-xl border-4 border-card rotate-12">
              Upto<br /><span className="text-xl font-bold">40%</span><br />OFF
            </div>
          </div>
        </div>
      </section>

      {/* TRUST BAR */}
      <section className="border-y border-border bg-card">
        <div className="container grid grid-cols-2 md:grid-cols-4 gap-4 py-6 text-sm">
          {[
            { i: <Truck className="h-5 w-5" />, t: 'Free Shipping', s: 'Above ₹2,000' },
            { i: <ShieldCheck className="h-5 w-5" />, t: '100% Authentic', s: 'Direct from weavers' },
            { i: <RefreshCw className="h-5 w-5" />, t: 'Easy Returns', s: '7-day exchange' },
            { i: <Award className="h-5 w-5" />, t: 'Trusted Since 1985', s: 'Family heritage' },
          ].map((it, k) => (
            <div key={k} className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-accent text-maroon grid place-items-center">{it.i}</div>
              <div><div className="font-semibold">{it.t}</div><div className="text-xs text-muted-foreground">{it.s}</div></div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container py-14">
        <div className="text-center mb-10">
          <p className="text-gold text-sm tracking-[0.3em] uppercase">Shop by</p>
          <h2 className="font-display text-3xl md:text-4xl text-maroon mt-1">Our Collections</h2>
          <div className="gold-divider w-24 mx-auto mt-3" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {CATEGORIES.map(c => (
            <Link key={c.slug} href={`/products?category=${c.slug}`} className="group block">
              <div className="relative aspect-square rounded-full overflow-hidden border-4 border-secondary/30 group-hover:border-secondary transition">
                <OptimizedImage src={c.image} alt={c.name} fill className="object-cover group-hover:scale-110 transition duration-500" sizes="(max-width: 640px) 40vw, 200px" />
              </div>
              <p className="text-center font-medium mt-3 group-hover:text-maroon">{c.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* FESTIVAL BANNER */}
      <section className="container my-10">
        <div className="gradient-maroon rounded-2xl overflow-hidden grid md:grid-cols-2 items-center">
          <div className="p-8 md:p-12 text-primary-foreground">
            <Badge className="bg-secondary text-secondary-foreground border-0 mb-4">Limited Time</Badge>
            <h3 className="font-display text-3xl md:text-4xl text-secondary">Festival Sale</h3>
            <p className="mt-3 text-primary-foreground/85">Up to 40% off on selected silk sarees, lehengas and dress materials. Bring home the festive sparkle.</p>
            <Link href="/products?category=festival" className="inline-block mt-5">
              <Button className="bg-secondary hover:bg-secondary/90 text-secondary-foreground">Shop Sale <ArrowRight className="ml-2 h-4 w-4" /></Button>
            </Link>
          </div>
          <div className="relative aspect-video md:aspect-square">
            <OptimizedImage src="https://images.pexels.com/photos/37054322/pexels-photo-37054322.jpeg?auto=compress&cs=tinysrgb&dpr=2&w=900" alt="Festival" fill className="object-cover" sizes="(max-width:768px) 100vw, 600px" />
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="container py-12">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-gold text-sm tracking-[0.3em] uppercase">Handpicked</p>
            <h2 className="font-display text-3xl md:text-4xl text-maroon">Featured Collection</h2>
          </div>
          <Link href="/products" className="text-maroon hover:text-secondary text-sm font-medium hidden md:inline-flex items-center">View All <ArrowRight className="ml-1 h-4 w-4" /></Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {featured.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="container py-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-gold text-sm tracking-[0.3em] uppercase">Fresh in store</p>
            <h2 className="font-display text-3xl md:text-4xl text-maroon">New Arrivals</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {newArrivals.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="container py-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-gold text-sm tracking-[0.3em] uppercase">Loved by all</p>
            <h2 className="font-display text-3xl md:text-4xl text-maroon">Best Sellers</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {bestSellers.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-accent/40 py-16 mt-10">
        <div className="container">
          <div className="text-center mb-10">
            <p className="text-gold text-sm tracking-[0.3em] uppercase">Customer Love</p>
            <h2 className="font-display text-3xl md:text-4xl text-maroon">What Our Customers Say</h2>
            <div className="gold-divider w-24 mx-auto mt-3" />
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="bg-card border border-border rounded-xl p-6 shadow-sm">
                <div className="flex gap-0.5 text-secondary">
                  {Array.from({ length: t.rating }).map((_, j) => <Star key={j} className="h-4 w-4 fill-current" />)}
                </div>
                <p className="text-sm mt-3 leading-relaxed text-foreground/85">“{t.text}”</p>
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="font-semibold">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.city}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="container py-16">
        <div className="bg-card border border-border rounded-2xl p-8 md:p-12 text-center max-w-3xl mx-auto">
          <h3 className="font-display text-2xl md:text-3xl text-maroon">Join the Swathi Family</h3>
          <p className="text-muted-foreground mt-2">Get exclusive offers, new arrival alerts and festival drops.</p>
          <form className="mt-5 flex flex-col sm:flex-row gap-2 max-w-md mx-auto" onSubmit={(e)=>{e.preventDefault();}}>
            <input type="email" required placeholder="your@email.com" className="flex-1 px-4 py-2 rounded-md border border-border bg-background" />
            <Button type="submit" className="bg-maroon hover:bg-maroon/90 text-primary-foreground">Subscribe</Button>
          </form>
        </div>
      </section>
    </div>
  );
}

function App() {
  return <Home />;
}

export default App;
