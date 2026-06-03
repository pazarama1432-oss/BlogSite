import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { findUserById, updateUserById } from '../utils/dataStore.js';
import {
  generateTwoFactorSecret,
  encryptTwoFactorSecret,
  decryptTwoFactorSecret,
  verifyTwoFactorToken,
  verifyBackupCode,
  generateBackupCodes,
  encryptBackupCodes,
  decryptBackupCodes,
  generateRecoveryCode,
  hashRecoveryCode,
  verifyRecoveryCode,
  RECOVERY_CODE_TTL_MS,
} from '../utils/twoFactorAuth.js';
import { authenticateJWT, requireAdmin, twoFactorRateLimiter } from '../middleware/twoFactorMiddleware.js';

/**
 * 2FA Routes - Admin için
 * /api/admin/2fa/*
 */

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

/**
 * POST /api/admin/2fa/setup
 * Admin için 2FA setup'ını başlat - QR code üret
 * 
 * Response:
 * {
 *   secret: "JBSWY3DPEHPK3PXP",
 *   qrCode: "data:image/png;base64,...",
 *   backupCodes: ["ABC12345", ...]
 * }
 */
router.post(
  '/setup',
  authenticateJWT,
  requireAdmin,
  async (req: Request, res: Response) => {
    try {
      const userId = req.userId;
      if (!userId) {
        return res.status(401).json({ error: 'User ID bulunamadı' });
      }

      const user = await findUserById(userId);
      if (!user) {
        return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
      }

      // 2FA secret oluştur
      const { secret, qrCode } = await generateTwoFactorSecret(userId, user.email);

      // Backup codes oluştur
      const backupCodes = generateBackupCodes();

      // Henüz database'e kaydetme! Yalnızca verified olunca kaydedeceğiz
      // Bu endpoint sadece setup QR code'u göstermek için

      res.status(200).json({
        message: '2FA setup başladı',
        secret, // Frontend'de şifrelenmiş şekilde tutulacak
        qrCode, // QR code image
        backupCodes, // Backup codes (user tarafında saklanacak)
      });

      console.log(`✅ 2FA Setup başladı - User: ${user.email}`);
    } catch (error: any) {
      console.error('❌ 2FA Setup hatası:', error);
      res.status(500).json({ error: error.message || '2FA Setup hatası' });
    }
  }
);

router.get(
  '/recovery-code',
  authenticateJWT,
  requireAdmin,
  async (req: Request, res: Response) => {
    try {
      const userId = req.userId;
      if (!userId) {
        return res.status(401).json({ error: 'User ID bulunamadı' });
      }

      const user = await findUserById(userId);
      if (!user) {
        return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
      }

      const refresh = String(req.query.refresh || '') === '1';
      const existing = (user as any).twoFactorAuth || null;
      const existingRecovery = existing?.recovery;
      const exp = existingRecovery?.expiresAt ? new Date(existingRecovery.expiresAt) : null;
      const isExpired = !exp || Number.isNaN(exp.getTime()) || Date.now() > exp.getTime();

      if (!refresh && existingRecovery?.hash && exp && !isExpired) {
        return res.status(200).json({
          expiresAt: exp.toISOString(),
          ttlSeconds: Math.max(0, Math.floor((exp.getTime() - Date.now()) / 1000)),
        });
      }

      const code = generateRecoveryCode(8);
      const expiresAt = new Date(Date.now() + RECOVERY_CODE_TTL_MS);
      const recovery = {
        hash: hashRecoveryCode(code),
        expiresAt: expiresAt.toISOString(),
      };

      const nextTwoFactorAuth = existing
        ? {
            ...existing,
            recovery,
          }
        : {
            enabled: false,
            secret: '',
            backupCodes: encryptBackupCodes([]),
            createdAt: new Date(),
            verified: false,
            recovery,
          };

      await updateUserById(userId, {
        twoFactorAuth: nextTwoFactorAuth,
      });

      res.status(200).json({
        code,
        expiresAt: expiresAt.toISOString(),
        ttlSeconds: Math.floor(RECOVERY_CODE_TTL_MS / 1000),
      });
    } catch (error: any) {
      console.error('❌ 2FA Recovery Code hatası:', error);
      res.status(500).json({ error: error.message || 'Recovery code hatası' });
    }
  }
);

router.post(
  '/verify-recovery-code',
  authenticateJWT,
  requireAdmin,
  twoFactorRateLimiter,
  async (req: Request, res: Response) => {
    try {
      const userId = req.userId;
      const { code } = req.body;

      if (!userId || !code) {
        return res.status(400).json({ error: 'User ID ve kod gerekli' });
      }

      const user = await findUserById(userId);
      if (!user || !(user as any).twoFactorAuth?.recovery?.hash) {
        return res.status(404).json({ error: 'Recovery code bulunamadı' });
      }

      const recovery = (user as any).twoFactorAuth.recovery;
      const isValid = verifyRecoveryCode({
        storedHash: recovery.hash,
        expiresAt: recovery.expiresAt,
        inputCode: String(code),
      });

      if (!isValid) {
        return res.status(400).json({ error: 'Geçersiz recovery kodu' });
      }

      const twoFAToken = jwt.sign(
        { userId, twoFAVerified: true },
        JWT_SECRET,
        { expiresIn: '1h' }
      );

      res.status(200).json({
        message: 'Recovery code ile doğrulama başarılı',
        twoFAToken,
      });
    } catch (error: any) {
      console.error('❌ 2FA Verify Recovery hatası:', error);
      res.status(500).json({ error: 'Doğrulama hatası' });
    }
  }
);

router.post(
  '/verify-with-recovery',
  authenticateJWT,
  requireAdmin,
  twoFactorRateLimiter,
  async (req: Request, res: Response) => {
    try {
      const userId = req.userId;
      const { secret, recoveryCode, backupCodes } = req.body;

      if (!userId || !secret || !recoveryCode) {
        return res.status(400).json({ error: 'User ID, secret ve recoveryCode gerekli' });
      }

      const user = await findUserById(userId);
      if (!user || !(user as any).twoFactorAuth?.recovery?.hash) {
        return res.status(404).json({ error: 'Recovery code bulunamadı' });
      }

      const recovery = (user as any).twoFactorAuth.recovery;
      const isValid = verifyRecoveryCode({
        storedHash: recovery.hash,
        expiresAt: recovery.expiresAt,
        inputCode: String(recoveryCode),
      });

      if (!isValid) {
        return res.status(400).json({ error: 'Geçersiz recovery kodu' });
      }

      const encryptedSecret = encryptTwoFactorSecret(secret);
      const encryptedBackupCodes = encryptBackupCodes(backupCodes || []);

      await updateUserById(userId, {
        twoFactorAuth: {
          enabled: true,
          secret: encryptedSecret,
          backupCodes: encryptedBackupCodes,
          createdAt: new Date(),
          verified: true,
          recovery: (user as any).twoFactorAuth.recovery,
        },
      });

      const twoFAToken = jwt.sign(
        { userId, twoFAVerified: true },
        JWT_SECRET,
        { expiresIn: '1h' }
      );

      res.status(200).json({
        message: '2FA başarıyla aktifleştirildi',
        twoFAToken,
      });
    } catch (error: any) {
      console.error('❌ 2FA Verify With Recovery hatası:', error);
      res.status(500).json({ error: error.message || 'Doğrulama hatası' });
    }
  }
);

/**
 * POST /api/admin/2fa/verify
 * 2FA kodunu doğrula ve aktifleştir
 * 
 * Body:
 * {
 *   secret: "JBSWY3DPEHPK3PXP",
 *   token: "123456",
 *   backupCodes: ["ABC12345", ...]
 * }
 * 
 * Response:
 * {
 *   message: "2FA aktifleştirildi",
 *   twoFAToken: "jwt-token"
 * }
 */
router.post(
  '/verify',
  authenticateJWT,
  requireAdmin,
  twoFactorRateLimiter, // Brute force koruması
  async (req: Request, res: Response) => {
    try {
      const userId = req.userId;
      const { secret, token, backupCodes } = req.body;

      if (!userId) {
        return res.status(401).json({ error: 'User ID bulunamadı' });
      }

      if (!secret || !token) {
        return res.status(400).json({ error: 'Secret ve token gerekli' });
      }

      // 2FA kodunu doğrula
      if (!verifyTwoFactorToken(secret, token)) {
        return res.status(400).json({ error: '2FA kodu yanlış' });
      }

      const user = await findUserById(userId);
      if (!user) {
        return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
      }

      // Secret'ı şifrele ve database'e kaydet
      const encryptedSecret = encryptTwoFactorSecret(secret);
      const encryptedBackupCodes = encryptBackupCodes(backupCodes || []);

      // User'ı güncelle
      await updateUserById(userId, {
        twoFactorAuth: {
          enabled: true,
          secret: encryptedSecret,
          backupCodes: encryptedBackupCodes,
          createdAt: new Date(),
          verified: true,
        },
      });

      // 2FA verified JWT token oluştur (1 saat geçerli)
      const twoFAToken = jwt.sign(
        { userId, twoFAVerified: true },
        JWT_SECRET,
        { expiresIn: '1h' }
      );

      res.status(200).json({
        message: '2FA başarıyla aktifleştirildi',
        twoFAToken,
      });

      console.log(`✅ 2FA Aktifleştirildi - User: ${user.email}`);
    } catch (error: any) {
      console.error('❌ 2FA Verify hatası:', error);
      res.status(500).json({ error: error.message || '2FA Verify hatası' });
    }
  }
);

/**
 * POST /api/admin/2fa/check
 * Mevcut 2FA durumunu kontrol et
 * 
 * Response:
 * {
 *   enabled: true,
 *   verified: true,
 *   backupCodesCount: 8
 * }
 */
router.get(
  '/check',
  authenticateJWT,
  requireAdmin,
  async (req: Request, res: Response) => {
    try {
      const userId = req.userId;
      if (!userId) {
        return res.status(401).json({ error: 'User ID bulunamadı' });
      }

      const user = await findUserById(userId);
      if (!user) {
        return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
      }

      const twoFactorAuth = (user as any).twoFactorAuth;

      res.status(200).json({
        enabled: twoFactorAuth?.enabled || false,
        verified: twoFactorAuth?.verified || false,
        backupCodesCount: twoFactorAuth?.backupCodes ? 
          decryptBackupCodes(twoFactorAuth.backupCodes).length : 0,
      });
    } catch (error: any) {
      console.error('❌ 2FA Check hatası:', error);
      res.status(500).json({ error: error.message || '2FA Check hatası' });
    }
  }
);

/**
 * POST /api/admin/2fa/disable
 * 2FA'yı deaktif et (eski password gerekli)
 * 
 * Body:
 * {
 *   password: "user-password"
 * }
 */
router.post(
  '/disable',
  authenticateJWT,
  requireAdmin,
  async (req: Request, res: Response) => {
    try {
      const userId = req.userId;
      const { password } = req.body;

      if (!userId || !password) {
        return res.status(400).json({ error: 'User ID ve password gerekli' });
      }

      const user = await findUserById(userId);
      if (!user) {
        return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
      }

      // Password doğrula
      const bcrypt = require('bcryptjs');
      const isPasswordValid = await bcrypt.compare(password, (user as any).password);
      if (!isPasswordValid) {
        return res.status(401).json({ error: 'Şifre yanlış' });
      }

      // 2FA'yı deaktif et
      await updateUserById(userId, {
        twoFactorAuth: null,
      });

      res.status(200).json({
        message: '2FA deaktif edildi',
      });

      console.log(`⚠️ 2FA Deaktif - User: ${user.email}`);
    } catch (error: any) {
      console.error('❌ 2FA Disable hatası:', error);
      res.status(500).json({ error: error.message || '2FA Disable hatası' });
    }
  }
);

/**
 * POST /api/admin/2fa/verify-code
 * Login sonrası 2FA kodunu doğrula
 */
router.post(
  '/verify-code',
  authenticateJWT,
  requireAdmin,
  twoFactorRateLimiter,
  async (req: Request, res: Response) => {
    try {
      const userId = req.userId;
      const { code } = req.body;

      if (!userId || !code) {
        return res.status(400).json({ error: 'User ID ve kod gerekli' });
      }

      const user = await findUserById(userId);
      if (!user || !user.twoFactorAuth || !user.twoFactorAuth.secret) {
        return res.status(404).json({ error: '2FA kurulumu bulunamadı' });
      }

      // Secret'ı çöz
      const secret = decryptTwoFactorSecret(user.twoFactorAuth.secret);

      // Kodu doğrula
      if (!verifyTwoFactorToken(secret, code)) {
        return res.status(400).json({ error: 'Geçersiz 2FA kodu' });
      }

      // 2FA verified JWT token oluştur
      const twoFAToken = jwt.sign(
        { userId, twoFAVerified: true },
        JWT_SECRET,
        { expiresIn: '1h' }
      );

      res.status(200).json({
        message: 'Doğrulama başarılı',
        twoFAToken,
      });

      console.log(`✅ 2FA Verified - User: ${user.email}`);
    } catch (error: any) {
      console.error('❌ 2FA Verify Code hatası:', error);
      res.status(500).json({ error: 'Doğrulama hatası' });
    }
  }
);

/**
 * POST /api/admin/2fa/verify-backup-code
 * Backup code ile doğrula
 */
router.post(
  '/verify-backup-code',
  authenticateJWT,
  requireAdmin,
  twoFactorRateLimiter,
  async (req: Request, res: Response) => {
    try {
      const userId = req.userId;
      const { code } = req.body;

      if (!userId || !code) {
        return res.status(400).json({ error: 'User ID ve kod gerekli' });
      }

      const user = await findUserById(userId);
      if (!user || !user.twoFactorAuth || !user.twoFactorAuth.backupCodes) {
        return res.status(404).json({ error: '2FA kurulumu bulunamadı' });
      }

      // Backup codes'ı çöz
      const backupCodes = decryptBackupCodes(user.twoFactorAuth.backupCodes);

      // Kodu doğrula ve listeyi güncelle
      const { isValid, updatedCodes } = verifyBackupCode(backupCodes, code);

      if (!isValid) {
        return res.status(400).json({ error: 'Geçersiz backup kodu' });
      }

      // Güncellenmiş backup codes'ı kaydet
      const encryptedBackupCodes = encryptBackupCodes(updatedCodes);
      await updateUserById(userId, {
        twoFactorAuth: {
          ...user.twoFactorAuth,
          backupCodes: encryptedBackupCodes,
        },
      });

      // 2FA verified JWT token oluştur
      const twoFAToken = jwt.sign(
        { userId, twoFAVerified: true },
        JWT_SECRET,
        { expiresIn: '1h' }
      );

      res.status(200).json({
        message: 'Backup code ile doğrulama başarılı',
        twoFAToken,
      });

      console.log(`✅ 2FA Backup Verified - User: ${user.email}`);
    } catch (error: any) {
      console.error('❌ 2FA Verify Backup hatası:', error);
      res.status(500).json({ error: 'Doğrulama hatası' });
    }
  }
);

export default router;
