'use client';

import { useEffect, useState } from 'react';
import { CATEGORIES as SEED } from '@/lib/data';

// Hook to fetch live (active) categories from the API.
// Falls back to seed list during loading.
export function useCategories({ includeInactive = false } = {}) {
  const [cats, setCats] = useState(SEED);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const url = includeInactive ? '/api/categories?include_inactive=1' : '/api/categories';
    fetch(url).then(r => r.json()).then(d => {
      if (mounted && Array.isArray(d)) setCats(d);
    }).catch(() => {}).finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, [includeInactive]);

  return { categories: cats, loading };
}
