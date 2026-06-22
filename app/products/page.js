'use client';

import { useMemo, useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import ProductCard from '@/components/site/ProductCard';
import { PRODUCTS, CATEGORIES } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { SlidersHorizontal, X } from 'lucide-react';

function ProductsInner() {
  const params = useSearchParams();
  const router = useRouter();
  const cat = params.get('category') || '';
  const q = params.get('q') || '';
  const [search, setSearch] = useState(q);
  const [sort, setSort] = useState('featured');
  const [maxPrice, setMaxPrice] = useState(40000);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => { setSearch(q); }, [q]);

  const filtered = useMemo(() => {
    let list = [...PRODUCTS];
    if (cat) list = list.filter(p => p.category === cat);
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(p => p.title.toLowerCase().includes(s) || p.description.toLowerCase().includes(s));
    }
    list = list.filter(p => p.price <= maxPrice);
    switch (sort) {
      case 'price-asc': list.sort((a,b)=>a.price-b.price); break;
      case 'price-desc': list.sort((a,b)=>b.price-a.price); break;
      case 'newest': list.sort((a,b)=>Number(b.newArrival)-Number(a.newArrival)); break;
      case 'rating': list.sort((a,b)=>b.rating-a.rating); break;
      default: list.sort((a,b)=>Number(b.featured)-Number(a.featured));
    }
    return list;
  }, [cat, search, sort, maxPrice]);

  const currentCat = CATEGORIES.find(c => c.slug === cat);

  return (
    <div className="container py-8">
      <div className="text-center mb-8">
        <p className="text-gold text-sm tracking-[0.3em] uppercase">Browse</p>
        <h1 className="font-display text-3xl md:text-4xl text-maroon">{currentCat ? currentCat.name : 'All Products'}</h1>
        <div className="gold-divider w-24 mx-auto mt-3" />
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <Link href="/products"><Button variant={!cat ? 'default':'outline'} size="sm" className={!cat ? 'bg-maroon hover:bg-maroon/90 text-primary-foreground':'border-maroon text-maroon hover:bg-maroon hover:text-primary-foreground'}>All</Button></Link>
        {CATEGORIES.map(c => (
          <Link key={c.slug} href={`/products?category=${c.slug}`}>
            <Button variant={cat===c.slug ? 'default':'outline'} size="sm" className={cat===c.slug ? 'bg-maroon hover:bg-maroon/90 text-primary-foreground':'border-maroon text-maroon hover:bg-maroon hover:text-primary-foreground'}>{c.name}</Button>
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <form onSubmit={(e)=>{e.preventDefault(); router.push(`/products?${cat?`category=${cat}&`:''}q=${encodeURIComponent(search)}`);}} className="flex-1 min-w-[200px] max-w-md">
          <Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products..." />
        </form>
        <Button variant="outline" size="sm" onClick={()=>setShowFilters(!showFilters)} className="border-border"><SlidersHorizontal className="h-4 w-4 mr-2" /> Filters</Button>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="featured">Sort: Featured</SelectItem>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="price-asc">Price: Low to High</SelectItem>
            <SelectItem value="price-desc">Price: High to Low</SelectItem>
            <SelectItem value="rating">Top Rated</SelectItem>
          </SelectContent>
        </Select>
        <div className="text-sm text-muted-foreground ml-auto">{filtered.length} products</div>
      </div>

      {showFilters && (
        <div className="bg-card border border-border rounded-lg p-4 mb-6 flex items-center gap-6 flex-wrap">
          <div className="flex-1 min-w-[250px]">
            <div className="flex justify-between text-sm mb-2"><span>Max Price</span><span className="font-semibold text-maroon">₹{maxPrice.toLocaleString('en-IN')}</span></div>
            <Slider value={[maxPrice]} max={40000} min={500} step={500} onValueChange={(v)=>setMaxPrice(v[0])} />
          </div>
          <Button variant="ghost" size="sm" onClick={()=>{setMaxPrice(40000); setSearch(''); setSort('featured');}}><X className="h-4 w-4 mr-1" /> Clear</Button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">No products match your search.</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filtered.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <Suspense fallback={<div className="container py-20 text-center">Loading…</div>}>
      <ProductsInner />
    </Suspense>
  );
}

export default App;
