'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, ShoppingBag, Heart, User, LayoutGrid } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { cn } from '@/lib/utils';

const ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/products', label: 'Shop', icon: LayoutGrid },
  { href: '/account?tab=wishlist', label: 'Wishlist', icon: Heart, key: 'wishlist' },
  { href: '/cart', label: 'Cart', icon: ShoppingBag, key: 'cart' },
  { href: '/account', label: 'Account', icon: User },
];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { count, wishlist } = useCart();

  // Hide on admin routes
  if (pathname?.startsWith('/admin')) return null;

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card border-t border-border shadow-[0_-6px_20px_-12px_rgba(122,31,46,0.25)]">
      <ul className="flex items-stretch justify-around safe-bottom">
        {ITEMS.map(({ href, label, icon: Icon, key }) => {
          const base = href.split('?')[0];
          const active = pathname === base || (base !== '/' && pathname?.startsWith(base));
          const badge = key === 'cart' ? count : key === 'wishlist' ? wishlist.length : 0;
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 py-2.5 text-[10px] min-h-[52px] relative',
                  active ? 'text-maroon' : 'text-muted-foreground hover:text-maroon transition'
                )}
              >
                <span className="relative">
                  <Icon className={cn('h-5 w-5', active && 'fill-maroon/10')} />
                  {badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 bg-maroon text-primary-foreground text-[9px] rounded-full h-4 min-w-4 px-1 grid place-items-center font-semibold">{badge}</span>
                  )}
                </span>
                <span className={cn('font-medium', active && 'text-maroon')}>{label}</span>
                {active && <span className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-8 bg-maroon rounded-b" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
