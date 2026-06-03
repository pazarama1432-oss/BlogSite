import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';

interface CacheEntry {
  data: any;
  timestamp: number;
  ttl: number; // Time to live in milliseconds
}

// In-memory cache (production'da Redis kullanın)
const cache = new Map<string, CacheEntry>();

// Cache temizleme
const cleanupOldCache = () => {
  const now = Date.now();
  for (const [key, entry] of cache.entries()) {
    if (now - entry.timestamp > entry.ttl) {
      cache.delete(key);
    }
  }
};

// Cache key oluştur
const generateCacheKey = (req: Request): string => {
  const path = req.path;
  const query = JSON.stringify(req.query);
  const user = (req as any).user?.id || 'anonymous';
  
  return crypto
    .createHash('sha256')
    .update(`${path}:${query}:${user}`)
    .digest('hex');
};

// Cache Middleware
const cacheMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Sadece GET isteklerini cache et
  if (req.method !== 'GET') {
    return next();
  }

  // Cache'i temizle
  cleanupOldCache();

  const cacheKey = generateCacheKey(req);
  const cachedEntry = cache.get(cacheKey);

  // Cache varsa ve geçerli ise, kullan
  if (cachedEntry && Date.now() - cachedEntry.timestamp < cachedEntry.ttl) {
    res.setHeader('X-Cache', 'HIT');
    res.setHeader('X-Cache-Key', cacheKey);
    return res.json(cachedEntry.data);
  }

  // Cache middleware'ini response'a ekle
  const originalJson = res.json.bind(res);

  res.json = function (data: any) {
    // Başarılı yanıtları (200-299) cache et
    if (res.statusCode >= 200 && res.statusCode < 300) {
      // Cache süresi: GET parametresine göre ayarlanabilir
      const ttl = parseInt(req.query.cacheTtl as string) || 5 * 60 * 1000; // Default 5 dakika

      cache.set(cacheKey, {
        data,
        timestamp: Date.now(),
        ttl,
      });

      res.setHeader('X-Cache', 'MISS');
      res.setHeader('X-Cache-Key', cacheKey);
      res.setHeader('Cache-Control', `max-age=${ttl / 1000}`);
    }

    return originalJson(data);
  };

  next();
};

// Cache sil (admin işlemleri sonrası)
export const clearCache = () => {
  cache.clear();
};

// Belirli pattern'i cache'den sil
export const clearCachePattern = (pattern: string) => {
  for (const key of cache.keys()) {
    if (key.includes(pattern)) {
      cache.delete(key);
    }
  }
};

export default cacheMiddleware;
