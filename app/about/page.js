import Image from 'next/image';
import Link from 'next/link';
import { Award, Heart, Users, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getSettings } from '@/lib/server/settings';

export default async function About() {
  const s = await getSettings();
  return (
    <div>
      <section className="gradient-hero py-16">
        <div className="container text-center">
          <p className="text-gold text-sm tracking-[0.3em] uppercase">Our Heritage</p>
          <h1 className="font-display text-4xl md:text-5xl text-maroon mt-2">About {s.business_name}</h1>
          <div className="gold-divider w-32 mx-auto mt-3" />
          <p className="max-w-2xl mx-auto mt-5 text-muted-foreground">A family-run textile boutique in Gudiyattam, Tamil Nadu, curating premium South Indian textiles since 1985 — directly from master weavers, with love and reverence for tradition.</p>
        </div>
      </section>

      <section className="container py-12 grid md:grid-cols-2 gap-10 items-center">
        <div className="relative aspect-[4/5] rounded-xl overflow-hidden shadow-xl">
          <Image src="https://images.pexels.com/photos/10317127/pexels-photo-10317127.jpeg?auto=compress&cs=tinysrgb&dpr=2&w=900" alt="Authentic textiles" fill className="object-cover" sizes="600px" unoptimized />
        </div>
        <div>
          <h2 className="font-display text-3xl text-maroon">Crafted by hands, chosen with love.</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">For three generations, our family has travelled to Kanchipuram, Arani, Mysore and beyond to handpick the finest weaves — supporting weaving families and keeping ancient crafts alive. Every saree at Swathi tells a story: of zari that catches candle-light at weddings, of cotton that breathes through Tamil summers, of motifs passed down centuries.</p>
          <p className="mt-3 text-muted-foreground leading-relaxed">We believe luxury is in authenticity — not in glitter. That's why every piece is sourced directly from master weavers, ensuring fair prices for them and unmatched quality for you.</p>
        </div>
      </section>

      <section className="bg-accent/40 py-14">
        <div className="container grid md:grid-cols-4 gap-6 text-center">
          {[
            { i: <Award className="h-7 w-7" />, t: 'Since 1985', d: '4 decades of curated textiles' },
            { i: <Heart className="h-7 w-7" />, t: '10,000+', d: 'Happy customers across India' },
            { i: <Users className="h-7 w-7" />, t: '120+', d: 'Partner weaving families' },
            { i: <Sparkles className="h-7 w-7" />, t: '100%', d: 'Authentic & ethically sourced' },
          ].map((it, i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-6">
              <div className="h-12 w-12 mx-auto rounded-full bg-maroon text-primary-foreground grid place-items-center">{it.i}</div>
              <div className="font-display text-2xl text-maroon mt-3">{it.t}</div>
              <div className="text-sm text-muted-foreground">{it.d}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="container py-14 text-center">
        <h3 className="font-display text-2xl text-maroon">Come visit our showroom</h3>
        <p className="text-muted-foreground mt-2">{s.address_line}, {s.address_city}, {s.address_state} {s.address_pincode}</p>
        <div className="flex justify-center gap-3 mt-5">
          <Link href="/location"><Button className="bg-maroon hover:bg-maroon/90 text-primary-foreground">View Location</Button></Link>
          <Link href="/products"><Button variant="outline" className="border-maroon text-maroon hover:bg-maroon hover:text-primary-foreground">Shop Collection</Button></Link>
        </div>
      </section>
    </div>
  );
}
