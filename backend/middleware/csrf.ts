import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';

const CSRF_SECRET =
  process.env.CSRF_SECRET ||
  crypto.randomBytes(32).toString('hex');

const createCsrfToken = (): string => {
  return crypto
    .createHmac('sha256', CSRF_SECRET)
    .update('csrf-token')
    .digest('hex');
};

const csrfMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const method = req.method.toUpperCase();

  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const token = createCsrfToken();
    res.setHeader('X-CSRF-Token', token);
    return next();
  }

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const csrfToken =
      (req.headers['x-csrf-token'] as string) ||
      (req.body?.csrfToken as string) ||
      (req.query?.csrfToken as string);

    if (!csrfToken) {
      return res.status(403).json({
        error: 'CSRF token eksik',
        code: 'CSRF_MISSING',
      });
    }

    const expectedToken = createCsrfToken();
    if (csrfToken !== expectedToken) {
      return res.status(403).json({
        error: 'CSRF token geçersiz',
        code: 'CSRF_INVALID',
      });
    }

    return next();
  }

  return next();
};

export default csrfMiddleware;
