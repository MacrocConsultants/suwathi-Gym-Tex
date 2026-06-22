import Link from 'next/link';
import { MapPin, Phone, Mail, Instagram, Facebook, Youtube } from 'lucide-react';

export default function Footer({ settings = {} }) {
  const name = settings.site_name || 'Swathi Gudiyattam Textiles';
  const [first, ...rest] = name.split(' ');
  const sub = rest.join(' ') || 'Gudiyattam Textiles';
  return (
    <footer className="mt-20 gradient-maroon text-primary-foreground">
      <div className="container py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div>
          <div className="font-display text-2xl text-secondary">{first}</div>
          <div className="text-xs tracking-[0.3em] text-secondary mb-3 uppercase">{sub}</div>
          <p className="text-sm text-primary-foreground/80">{settings.tagline || 'Curating premium South Indian textiles since 1985. Handpicked sarees, lehengas and traditional wear from master weavers.'}</p>
          <div className="flex gap-3 mt-4">
            {settings.social_instagram && <a className="hover:text-secondary" href={settings.social_instagram} target="_blank" rel="noopener"><Instagram className="h-5 w-5" /></a>}
            {settings.social_facebook && <a className="hover:text-secondary" href={settings.social_facebook} target="_blank" rel="noopener"><Facebook className="h-5 w-5" /></a>}
            {settings.social_youtube && <a className="hover:text-secondary" href={settings.social_youtube} target="_blank" rel="noopener"><Youtube className="h-5 w-5" /></a>}
          </div>
        </div>
        <div>
          <h4 className="font-display text-lg text-secondary mb-3">Shop</h4>
          <ul className="space-y-2 text-sm text-primary-foreground/80">
            <li><Link href="/products?category=silk-sarees">Silk Sarees</Link></li>
            <li><Link href="/products?category=cotton-sarees">Cotton Sarees</Link></li>
            <li><Link href="/products?category=bridal-collection">Bridal Collection</Link></li>
            <li><Link href="/products?category=kurtis">Kurtis</Link></li>
            <li><Link href="/products?category=mens-traditional">Men's Traditional</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display text-lg text-secondary mb-3">Company</h4>
          <ul className="space-y-2 text-sm text-primary-foreground/80">
            <li><Link href="/about">About Us</Link></li>
            <li><Link href="/location">Visit Our Store</Link></li>
            <li><Link href="/account">My Account</Link></li>
            <li><Link href="/account?tab=orders">Track Order</Link></li>
            <li><Link href="/login">Sign In</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display text-lg text-secondary mb-3">Visit Our Store</h4>
          <ul className="space-y-2 text-sm text-primary-foreground/80">
            <li className="flex gap-2"><MapPin className="h-4 w-4 mt-0.5 text-secondary shrink-0" /> {settings.address_line || 'Main Bazaar Road, Gudiyattam'}, {settings.address_city || 'Vellore Dist.'}, {settings.address_state || 'Tamil Nadu'} {settings.address_pincode || '632602'}</li>
            <li className="flex gap-2"><Phone className="h-4 w-4 mt-0.5 text-secondary" /> {settings.business_phone || '+91 98765 43210'}</li>
            <li className="flex gap-2"><Mail className="h-4 w-4 mt-0.5 text-secondary" /> {settings.business_email || 'hello@swathitextiles.in'}</li>
            <li className="text-xs mt-3">{settings.open_hours || 'Open Daily: 10:00 AM – 9:00 PM'}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container py-4 text-xs flex flex-col md:flex-row justify-between gap-2 text-primary-foreground/70">
          <div>© {new Date().getFullYear()} {name}. All rights reserved.</div>
          <div>Crafted with ❤ in Tamil Nadu</div>
        </div>
      </div>
    </footer>
  );
}
