'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';

const CartContext = createContext(null);
const STORAGE_KEY = 'sgt_cart_v1';
const WISH_KEY = 'sgt_wishlist_v1';

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
      const w = localStorage.getItem(WISH_KEY);
      if (w) setWishlist(JSON.parse(w));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);
  useEffect(() => {
    if (ready) localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
  }, [wishlist, ready]);

  const addToCart = useCallback((product, opts = {}) => {
    const { color, size, qty = 1 } = opts;
    const key = `${product.id}::${color || ''}::${size || ''}`;
    setItems(prev => {
      const ex = prev.find(i => i.key === key);
      if (ex) return prev.map(i => i.key === key ? { ...i, qty: i.qty + qty } : i);
      return [...prev, {
        key,
        id: product.id,
        slug: product.slug,
        title: product.title,
        price: product.price,
        image: product.images[0],
        color, size, qty,
      }];
    });
    toast.success('Added to cart', { description: product.title });
  }, []);

  const updateQty = (key, qty) => setItems(prev => prev.map(i => i.key === key ? { ...i, qty: Math.max(1, qty) } : i));
  const removeItem = (key) => setItems(prev => prev.filter(i => i.key !== key));
  const clearCart = () => setItems([]);

  const toggleWishlist = (productId) => {
    setWishlist(prev => {
      if (prev.includes(productId)) {
        toast('Removed from wishlist');
        return prev.filter(i => i !== productId);
      }
      toast.success('Added to wishlist');
      return [...prev, productId];
    });
  };

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const count = items.reduce((s, i) => s + i.qty, 0);

  return (
    <CartContext.Provider value={{ items, wishlist, addToCart, updateQty, removeItem, clearCart, toggleWishlist, subtotal, count, ready }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be inside CartProvider');
  return ctx;
}
