import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcryptjs from 'bcryptjs';
import { createUser, findUserByEmail, findUserByGoogleId, findUserById, updateUserById } from '../utils/dataStore.js';

const router = Router();

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'your-refresh-secret-key';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '121126141319-4j5eohtvnbhf3eogssbccvj70h4qbkgn.apps.googleusercontent.com';

// Helper: JWT Token Oluştur
const generateTokens = (userId: string, role: string) => {
  const accessToken = jwt.sign({ userId, role }, JWT_SECRET, {
    expiresIn: '1h',
  });

  const refreshToken = jwt.sign({ userId }, REFRESH_TOKEN_SECRET, {
    expiresIn: '7d',
  });

  return { accessToken, refreshToken };
};

const verifyGoogleIdToken = async (idToken: string) => {
  if (!idToken || typeof idToken !== 'string') {
    throw new Error('Geçersiz Google kimlik doğrulama jetonu');
  }

  const response = await (globalThis as any).fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
  if (!response.ok) {
    throw new Error('Google token doğrulaması başarısız');
  }

  const payload = await response.json();
  if (payload.aud !== GOOGLE_CLIENT_ID) {
    throw new Error('Google client id eşleşmiyor');
  }

  if (payload.iss !== 'accounts.google.com' && payload.iss !== 'https://accounts.google.com') {
    throw new Error('Google issuer geçersiz');
  }

  if (!payload.email_verified) {
    throw new Error('Google e-posta doğrulanmadı');
  }

  return payload;
};

// POST /api/auth/register - Yeni Kullanıcı Kaydı
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, şifre ve isim gereklidir' });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ error: 'Bu email adresi zaten kayıtlı' });
    }

    const newUser = await createUser({ email, password, name, role: 'user' });
    const { accessToken, refreshToken } = generateTokens(newUser._id, newUser.role);

    res.status(201).json({
      message: 'Kayıt başarılı',
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        profile: newUser.profile,
      },
      accessToken,
      refreshToken,
    });

    // WebSocket aracılığıyla admin paneline canlı veri gönder
    try {
      const broadcast = (global as any).broadcastToAdmins;
      if (broadcast && typeof broadcast === 'function') {
        broadcast({
          type: 'new_user_registered',
          user: {
            id: newUser._id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
            profile: newUser.profile,
            createdAt: newUser.createdAt,
          },
          timestamp: new Date().toISOString(),
        });
        console.log(`📡 Yeni kullanıcı admin paneline broadcast edildi: ${email}`);
      }
    } catch (err) {
      console.error('Broadcast hatası:', err);
    }

    console.log(`✅ Yeni kullanıcı kaydedildi: ${email}`);
  } catch (error: any) {
    console.error('❌ Kayıt hatası:', error);
    res.status(500).json({ error: error.message || 'Kayıt hatası' });
  }
});

// POST /api/auth/google-register - Google ile Kayıt
router.post('/google-register', async (req: Request, res: Response) => {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(400).json({ error: 'Google token gereklidir' });
    }

    const tokenInfo: any = await verifyGoogleIdToken(idToken);
    const email = String(tokenInfo.email || '').toLowerCase();
    const name = String(tokenInfo.name || 'Google User');
    const googleId = String(tokenInfo.sub || '');
    const picture = String(tokenInfo.picture || '');

    if (!email || !googleId) {
      return res.status(400).json({ error: 'Google kimlik doğrulama bilgisi eksik' });
    }

    let user = await findUserByGoogleId(googleId);
    if (user) {
      const { accessToken, refreshToken } = generateTokens(user._id, user.role);
      return res.status(200).json({
        message: 'Google ile kayıtlı kullanıcı bulundu, giriş yapıldı',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        accessToken,
        refreshToken,
      });
    }

    const existingByEmail = await findUserByEmail(email);
    if (existingByEmail) {
      if (!existingByEmail.googleId) {
        user = await updateUserById(existingByEmail._id, { googleId });
      } else {
        return res.status(409).json({ error: 'Bu e-posta zaten kayıtlı. Lütfen giriş yapın.' });
      }
    }

    if (!user) {
      user = await createUser({
        email,
        name,
        role: 'user',
        googleId,
      });
    }

    if (!user) {
      return res.status(500).json({ error: 'Google ile kullanıcı oluşturulamadı' });
    }

    await updateUserById(user._id, {
      profile: {
        ...user.profile,
        avatar: picture || user.profile.avatar,
      },
    });

    const { accessToken, refreshToken } = generateTokens(user._id, user.role);
    res.status(201).json({
      message: 'Google ile kayıt başarılı',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      accessToken,
      refreshToken,
    });

    // WebSocket aracılığıyla admin paneline canlı veri gönder (yeni kullanıcı ise)
    try {
      const broadcast = (global as any).broadcastToAdmins;
      if (broadcast && typeof broadcast === 'function') {
        broadcast({
          type: 'new_user_registered',
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            profile: user.profile,
            createdAt: user.createdAt,
          },
          timestamp: new Date().toISOString(),
        });
        console.log(`📡 Yeni Google kullanıcı admin paneline broadcast edildi: ${email}`);
      }
    } catch (err) {
      console.error('Broadcast hatası:', err);
    }
  } catch (error: any) {
    console.error('❌ Google kayıt hatası:', error);
    res.status(500).json({ error: error.message || 'Google kayıt hatası' });
  }
});

// POST /api/auth/google-login - Google ile Giriş
router.post('/google-login', async (req: Request, res: Response) => {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(400).json({ error: 'Google token gereklidir' });
    }

    const tokenInfo: any = await verifyGoogleIdToken(idToken);
    const googleId = String(tokenInfo.sub || '');
    const email = String(tokenInfo.email || '').toLowerCase();
    const picture = String(tokenInfo.picture || '');

    const user = (await findUserByGoogleId(googleId)) || (await findUserByEmail(email));
    if (!user) {
      return res.status(404).json({ error: 'Bu Google hesabına bağlı kullanıcı bulunamadı' });
    }

    if (!user.googleId) {
      return res.status(403).json({ error: 'Bu e-posta normal kayıtlıdır. Lütfen parola ile giriş yapın.' });
    }

    if (!user.status.isActive) {
      return res.status(403).json({ error: 'Bu hesap deaktif edilmiştir' });
    }

    user.stats.lastLogin = new Date();
    user.stats.loginCount += 1;
    await updateUserById(user._id, {
      stats: user.stats,
      profile: {
        ...user.profile,
        avatar: picture || user.profile.avatar,
      },
    });

    const { accessToken, refreshToken } = generateTokens(user._id, user.role);

    res.json({
      message: 'Google ile giriş başarılı',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: {
          ...user.profile,
          avatar: picture || user.profile.avatar,
        },
        lastLogin: user.stats.lastLogin,
        loginCount: user.stats.loginCount,
      },
      accessToken,
      refreshToken,
    });

    console.log(`✅ Google ile giriş yapıldı: ${email}`);
  } catch (error: any) {
    console.error('❌ Google giriş hatası:', error);
    res.status(500).json({ error: error.message || 'Google giriş hatası' });
  }
});

// POST /api/auth/login - Kullanıcı Girişi
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email ve şifre gereklidir' });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Email veya şifre hatalı' });
    }

    const isPasswordValid = await bcryptjs.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Email veya şifre hatalı' });
    }

    if (!user.status.isActive) {
      return res.status(403).json({ error: 'Bu hesap deaktif edilmiştir' });
    }

    user.stats.lastLogin = new Date();
    user.stats.loginCount += 1;
    await updateUserById(user._id, { stats: user.stats });

    const { accessToken, refreshToken } = generateTokens(user._id, user.role);

    // Admin ise ve 2FA aktif edilmişse, verified mı kontrol et
    const twoFactorAuth = user.twoFactorAuth;
    const require2FA = user.role === 'admin' && twoFactorAuth?.enabled && !twoFactorAuth?.verified;

    res.json({
      message: 'Giriş başarılı',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
        lastLogin: user.stats.lastLogin,
        loginCount: user.stats.loginCount,
      },
      accessToken,
      refreshToken,
      require2FA, // Frontend'e gönder - eğer true ise /admin-2fa-setup'a yönlendir
    });

    console.log(`✅ Kullanıcı girişi yapıldı: ${email} (Giriş #${user.stats.loginCount})${require2FA ? ' - 2FA Setup gerekli' : ''}`);
  } catch (error: any) {
    console.error('❌ Giriş hatası:', error);
    res.status(500).json({ error: 'Giriş hatası' });
  }
});

// POST /api/auth/logout - Çıkış
router.post('/logout', (_req: Request, res: Response) => {
  try {
    res.json({ message: 'Çıkış başarılı' });
    console.log('✅ Kullanıcı çıkış yaptı');
  } catch (error: any) {
    res.status(500).json({ error: 'Çıkış hatası' });
  }
});

// POST /api/auth/refresh-token - Token Yenile
router.post('/refresh-token', (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token gereklidir' });
    }

    const decoded: any = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET);
    const userId = decoded.userId;

    const newAccessToken = jwt.sign({ userId }, JWT_SECRET, {
      expiresIn: '1h',
    });

    res.json({ accessToken: newAccessToken, message: 'Token yenilendi' });
  } catch (error: any) {
    console.error('❌ Token yenileme hatası:', error.message);
    res.status(401).json({ error: 'Geçersiz refresh token' });
  }
});

// GET /api/auth/me - Mevcut Kullanıcı Bilgisi
router.get('/me', async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'Token bulunamadı' });
    }

    const decoded: any = jwt.verify(token, JWT_SECRET);
    const user = await findUserById(decoded.userId);
    if (!user) {
      return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
    }

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
        settings: user.settings,
        stats: user.stats,
      },
    });
  } catch (error: any) {
    res.status(401).json({ error: 'Geçersiz token' });
  }
});

export default router;
