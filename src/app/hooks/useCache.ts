import { useEffect, useState } from 'react';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

// In-memory cache
const cache = new Map<string, CacheEntry<any>>();

export const useCache = <T,>(
  key: string,
  fetcher: () => Promise<T>,
  ttl: number = 5 * 60 * 1000 // Default 5 minutes
): [T | null, boolean, Error | null] => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Cache'de var mı kontrol et
        const cached = cache.get(key);
        if (cached && Date.now() - cached.timestamp < cached.ttl) {
          setData(cached.data);
          setLoading(false);
          return;
        }

        // Fetch ver
        setLoading(true);
        const result = await fetcher();
        
        // Cache'e kaydet
        cache.set(key, {
          data: result,
          timestamp: Date.now(),
          ttl,
        });

        setData(result);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [key, ttl]);

  return [data, loading, error];
};

// Cache'i temizle
export const clearCache = (pattern?: string) => {
  if (!pattern) {
    cache.clear();
  } else {
    for (const key of cache.keys()) {
      if (key.includes(pattern)) {
        cache.delete(key);
      }
    }
  }
};
