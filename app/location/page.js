import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { getSettings } from '@/lib/server/settings';

export default async function Location() {
  const s = await getSettings();
  return (
    <div>
      <section className="gradient-hero py-12">
        <div className="container text-center">
          <p className="text-gold text-sm tracking-[0.3em] uppercase">Visit Us</p>
          <h1 className="font-display text-4xl md:text-5xl text-maroon mt-2">Our Store Location</h1>
          <div className="gold-divider w-32 mx-auto mt-3" />
        </div>
      </section>
      <section className="container py-10 grid lg:grid-cols-2 gap-8">
        <div className="space-y-5">
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="font-display text-2xl text-maroon">{s.business_name}</h2>
            <div className="gold-divider w-16 mt-2 mb-4" />
            <div className="space-y-3 text-sm">
              <div className="flex gap-3"><MapPin className="h-5 w-5 text-maroon shrink-0" /><span>{s.address_line}<br/>{s.address_city}, {s.address_state} {s.address_pincode}<br/>{s.address_country}</span></div>
              <div className="flex gap-3"><Phone className="h-5 w-5 text-maroon shrink-0" /><a href={`tel:${s.business_phone}`} className="hover:text-maroon">{s.business_phone}</a></div>
              <div className="flex gap-3"><Mail className="h-5 w-5 text-maroon shrink-0" /><a href={`mailto:${s.business_email}`} className="hover:text-maroon">{s.business_email}</a></div>
              <div className="flex gap-3"><Clock className="h-5 w-5 text-maroon shrink-0" /><span>{s.open_hours}</span></div>
            </div>
          </div>
          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="font-display text-xl text-maroon">How to reach us</h3>
            <p className="text-sm text-muted-foreground mt-2">We're located on Main Bazaar Road in Gudiyattam town. Easy to find with ample parking. WhatsApp us on <a href={`https://wa.me/${s.whatsapp_phone}`} target="_blank" className="text-green-700 underline">{s.business_phone}</a> for directions.</p>
          </div>
        </div>
        <div className="relative aspect-square lg:aspect-auto lg:min-h-[500px] rounded-xl overflow-hidden border border-border">
          <iframe src={s.map_embed_url} className="absolute inset-0 w-full h-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen></iframe>
        </div>
      </section>
    </div>
  );
}
