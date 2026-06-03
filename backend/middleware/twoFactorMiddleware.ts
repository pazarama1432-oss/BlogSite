import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';

/**
 * 2FA Middleware - Admin için
 * JWT + 2FA doğrulama kontrol eder
 */

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Genişletilmiş Request interface
declare global {
  namespace Express {
    interface Request {
      userId?: string;
      role?: string;
      require2FA?: boolean;
      has2FA?: boolean; // Admin'se true, 2FA verified olup olmadığı
    }
  }
}

/**
 * Brute force koruması - 2FA kod girişi (5 dakika içinde 5 hatalı deneme)
 */
export const twoFactorRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 dakika
  max: 5, // 5 hatalı deneme
  message: '2FA deneme sınırına ulaştınız. 5 dakika sonra tekrar deneyin.',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res, _next, options) => {
    const msg = typeof options.message === 'string' ? options.message : 'Çok fazla deneme. Lütfen daha sonra tekrar deneyin.';
    res.status(options.statusCode).json({ error: msg });
  },
  keyGenerator: (req) => {
    // User ID veya IP'ye göre limitle
    if ((req as any).userId) {
      return String((req as any).userId);
    }
    return ipKeyGenerator(req);
  },
  skip: (req) => {
    // GET istekleri limitle değil
    return req.method === 'GET';
  },
});

/**
 * JWT Middleware - Token doğrula ve user bilgisini extract et
 */
export function authenticateJWT(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'Token gerekli' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'Geçersiz token formatı' });
    }

    // JWT doğrula
    const decoded: any = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    req.role = decoded.role;

    next();
  } catch (error) {
    console.error('JWT doğrulama hatası:', error);
    res.status(401).json({ error: 'Token geçersiz' });
  }
}

/**
 * Admin kontrolü - Sadece admin kullanıcılar
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.role !== 'admin') {
    return res.status(403).json({ error: 'Admin yetkisi gerekli' });
  }
  next();
}

/**
 * 2FA Middleware - Admin için zorunlu
 * Sadece admin ise ve 2FA verified değilse engelle
 */
export function require2FA(req: Request, res: Response, next: NextFunction) {
  // Admin değilse devam et
  if (req.role !== 'admin') {
    return next();
  }

  // Admin'se 2FA doğrulanmış mı kontrol et
  // İleride 2FA session'ı implement edersek burada kontrol yapacağız
  // Şimdilik: Header'da 2FA token varsa doğrula
  const twoFAToken = req.headers['x-2fa-verified'];

  if (!twoFAToken) {
    return res.status(403).json({
      error: '2FA doğrulama gerekli',
      require2FA: true,
    });
  }

  // 2FA token'ı basit kontrol (üretildiği zamanı kontrol et)
  try {
    const decoded: any = jwt.verify(twoFAToken as string, JWT_SECRET);
    if (decoded.userId !== req.userId) {
      throw new Error('2FA token user mismatch');
    }
    next();
  } catch (error) {
    return res.status(403).json({
      error: '2FA doğrulama başarısız',
      require2FA: true,
    });
  }
}

/**
 * Combined Middleware - Admin Panel için
 * JWT + Admin role + 2FA kontrol
 */
export function requireAdminWith2FA(req: Request, res: Response, next: NextFunction) {
  authenticateJWT(req, res, () => {
    requireAdmin(req, res, () => {
      require2FA(req, res, next);
    });
  });
}
