'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ShoppingBag, Heart, User, Search, Menu, Phone, MapPin } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useCart } from '@/lib/cart-context';
import { useCategories } from '@/lib/use-categories';
import {
  Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle,
} from '@/components/ui/sheet';

export default function Header() {
  const { count, wishlist } = useCart();
  const { categories: CATEGORIES } = useCategories();
  const [q, setQ] = useState('');

  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border">
      <div className="bg-maroon text-primary-foreground text-xs">
        <div className="container flex items-center justify-between py-2">
          <div className="flex items-center gap-4">
            <span className="hidden sm:flex items-center gap-1"><MapPin className="h-3 w-3" /> Gudiyattam, Tamil Nadu</span>
            <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> +91 98765 43210</span>
          </div>
          <div className="hidden md:block">Free shipping on orders above ₹2,000 • COD available</div>
        </div>
      </div>

      <div className="container flex items-center gap-4 py-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden"><Menu className="h-5 w-5" /></Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80">
            <SheetHeader><SheetTitle className="text-maroon font-display">Categories</SheetTitle></SheetHeader>
            <nav className="mt-4 flex flex-col gap-1">
              <Link href="/products" className="px-3 py-2 rounded-md hover:bg-accent">All Products</Link>
              {CATEGORIES.map(c => (
                <Link key={c.slug} href={`/products?category=${c.slug}`} className="px-3 py-2 rounded-md hover:bg-accent">{c.name}</Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>

        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="h-10 w-10 rounded-full gradient-maroon grid place-items-center text-secondary font-display text-lg">S</div>
          <div className="leading-tight">
            <div className="font-display text-maroon text-lg font-bold">Swathi</div>
            <div className="text-[10px] tracking-[0.25em] text-gold -mt-1">GUDIYATTAM TEXTILES</div>
          </div>
        </Link>

        <form action="/products" className="hidden md:flex flex-1 max-w-xl mx-4 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input name="q" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search sarees, kurtis, dress materials..." className="pl-9 border-border" />
        </form>

        <div className="ml-auto flex items-center gap-1">
          <Link href="/account" className="hidden sm:inline-flex">
            <Button variant="ghost" size="icon"><User className="h-5 w-5" /></Button>
          </Link>
          <Link href="/account?tab=wishlist" className="relative">
            <Button variant="ghost" size="icon"><Heart className="h-5 w-5" /></Button>
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-secondary text-secondary-foreground text-[10px] rounded-full h-4 min-w-4 px-1 grid place-items-center font-semibold">{wishlist.length}</span>
            )}
          </Link>
          <Link href="/cart" className="relative">
            <Button variant="ghost" size="icon"><ShoppingBag className="h-5 w-5" /></Button>
            {count > 0 && (
              <span className="absolute -top-1 -right-1 bg-maroon text-primary-foreground text-[10px] rounded-full h-4 min-w-4 px-1 grid place-items-center font-semibold">{count}</span>
            )}
          </Link>
        </div>
      </div>

      <div className="hidden lg:block border-t border-border bg-card">
        <div className="container flex items-center gap-1 py-2 text-sm">
          <Link href="/products" className="px-3 py-1.5 rounded-md hover:bg-accent text-maroon font-medium">All</Link>
          {CATEGORIES.map(c => (
            <Link key={c.slug} href={`/products?category=${c.slug}`} className="px-3 py-1.5 rounded-md hover:bg-accent">{c.name}</Link>
          ))}
          <Link href="/admin" className="ml-auto text-xs text-muted-foreground hover:text-maroon">Admin</Link>
        </div>
      </div>
    </header>
  );
}
