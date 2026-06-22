'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CartProvider } from '@/lib/cart-context';
import { Toaster } from '@/components/ui/sonner';
import { createContext, useContext } from 'react';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, refetchOnWindowFocus: false } },
});

const SettingsContext = createContext({});
export function useSettings() { return useContext(SettingsContext); }

export function Providers({ children, settings = {} }) {
  return (
    <QueryClientProvider client={queryClient}>
      <SettingsContext.Provider value={settings}>
        <CartProvider>
          {children}
          <Toaster position="top-center" richColors />
        </CartProvider>
      </SettingsContext.Provider>
    </QueryClientProvider>
  );
}
