import { Router, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcryptjs from 'bcryptjs';
import {
  deleteUserById,
  findUserById,
  listUsers,
  updateUserById,
  updateUserPassword,
} from '../utils/dataStore.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

const verifyToken = (req: any, res: Response, next: any) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Token bulunamad�' });
  }

  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    // Backend ve frontend JWT formatlarını destekle
    req.userRole = decoded.role || (decoded.isAdmin ? 'admin' : 'user');
    next();
  } catch (error) {
    res.status(401).json({ error: 'Ge�ersiz token' });
  }
};

router.get('/profile', verifyToken, async (req: any, res: Response) => {
  try {
    const user = await findUserById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'Kullan�c� bulunamad�' });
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
        createdAt: user.createdAt,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Profil getirme hatas�' });
  }
});

router.put('/profile', verifyToken, async (req: any, res: Response) => {
  try {
    const { name, phone, location, bio, avatar } = req.body;
    const user = await findUserById(req.userId);

    if (!user) {
      return res.status(404).json({ error: 'Kullan�c� bulunamad�' });
    }

    const updated = await updateUserById(req.userId, {
      name: name || user.name,
      profile: {
        ...user.profile,
        phone,
        location,
        bio,
        avatar,
      },
    });

    if (!updated) {
      return res.status(404).json({ error: 'Kullan�c� bulunamad�' });
    }

    res.json({
      message: 'Profil g�ncellendi',
      user: {
        id: updated._id,
        name: updated.name,
        email: updated.email,
        profile: updated.profile,
      },
    });

    console.log(`? Profil g�ncellendi: ${updated.email}`);
  } catch (error: any) {
    res.status(500).json({ error: 'Profil g�ncelleme hatas�' });
  }
});

router.put('/settings', verifyToken, async (req: any, res: Response) => {
  try {
    const { emailNotifications, darkMode, twoFactorAuth } = req.body;
    const user = await findUserById(req.userId);

    if (!user) {
      return res.status(404).json({ error: 'Kullan�c� bulunamad�' });
    }

    const updated = await updateUserById(req.userId, {
      settings: {
        emailNotifications: emailNotifications ?? user.settings.emailNotifications,
        darkMode: darkMode ?? user.settings.darkMode,
        twoFactorAuth: twoFactorAuth ?? user.settings.twoFactorAuth,
      },
    });

    if (!updated) {
      return res.status(404).json({ error: 'Kullan�c� bulunamad�' });
    }

    res.json({ message: 'Ayarlar g�ncellendi', settings: updated.settings });
  } catch (error: any) {
    res.status(500).json({ error: 'Ayarlar g�ncelleme hatas�' });
  }
});

router.post('/change-password', verifyToken, async (req: any, res: Response) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ error: 'Eski ve yeni �ifre gereklidir' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Yeni �ifre en az 6 karakter olmal�d�r' });
    }

    const user = await findUserById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'Kullan�c� bulunamad�' });
    }

    const isPasswordValid = await bcryptjs.compare(oldPassword, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Eski �ifre hatal�' });
    }

    const updated = await updateUserPassword(req.userId, newPassword);
    if (!updated) {
      return res.status(404).json({ error: 'Kullan�c� bulunamad�' });
    }

    res.json({ message: '�ifre ba�ar�yla de�i�tirildi' });
    console.log(`? �ifre de�i�tirildi: ${updated.email}`);
  } catch (error: any) {
    res.status(500).json({ error: '�ifre de�i�tirim hatas�' });
  }
});

router.get('/', verifyToken, async (req: any, res: Response) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Yetkisiz eri�im. Admin yetkilendirmesi gereklidir.' });
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const { users, total } = await listUsers(page, limit);

    res.json({
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Kullan�c� listesi hatas�' });
  }
});

router.get('/:id', verifyToken, async (req: any, res: Response) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Yetkisiz eri�im. Admin yetkilendirmesi gereklidir.' });
    }

    const user = await findUserById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'Kullan�c� bulunamad�' });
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
        createdAt: user.createdAt,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Kullan�c� getirme hatas�' });
  }
});

router.put('/:id', verifyToken, async (req: any, res: Response) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Yetkisiz eri�im. Admin yetkilendirmesi gereklidir.' });
    }

    const { name, role, isActive } = req.body;
    const user = await findUserById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'Kullan�c� bulunamad�' });
    }

    const updated = await updateUserById(req.params.id, {
      name: name || user.name,
      role: role || user.role,
      status: {
        ...user.status,
        isActive: isActive !== undefined ? isActive : user.status.isActive,
      },
    });

    if (!updated) {
      return res.status(404).json({ error: 'Kullan�c� bulunamad�' });
    }

    res.json({ message: 'Kullan�c� g�ncellendi', user: updated });
    console.log(`? Admin taraf�ndan kullan�c� g�ncellendi: ${updated.email}`);
  } catch (error: any) {
    res.status(500).json({ error: 'Kullan�c� g�ncelleme hatas�' });
  }
});

router.delete('/:id', verifyToken, async (req: any, res: Response) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Yetkisiz eri�im. Admin yetkilendirmesi gereklidir.' });
    }

    const deleted = await deleteUserById(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Kullan�c� bulunamad�' });
    }

    res.json({ message: 'Kullan�c� silindi', deletedUser: deleted.email });
    console.log(`? Admin taraf�ndan kullan�c� silindi: ${deleted.email}`);
  } catch (error: any) {
    res.status(500).json({ error: 'Kullan�c� silme hatas�' });
  }
});

router.put('/:id/admin-privileges', verifyToken, async (req: any, res: Response) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Yetkisiz eri�im. Admin yetkilendirmesi gereklidir.' });
    }

    const {
      canModerateUsers,
      canDeletePosts,
      canManageMessages,
      canAccessAnalytics,
      canEditSystem,
    } = req.body;

    const user = await findUserById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'Kullan�c� bulunamad�' });
    }

    const updated = await updateUserById(req.params.id, {
      adminPrivileges: {
        canModerateUsers: canModerateUsers ?? user.adminPrivileges.canModerateUsers,
        canDeletePosts: canDeletePosts ?? user.adminPrivileges.canDeletePosts,
        canManageMessages: canManageMessages ?? user.adminPrivileges.canManageMessages,
        canAccessAnalytics: canAccessAnalytics ?? user.adminPrivileges.canAccessAnalytics,
        canEditSystem: canEditSystem ?? user.adminPrivileges.canEditSystem,
      },
    });

    if (!updated) {
      return res.status(404).json({ error: 'Kullan�c� bulunamad�' });
    }

    res.json({ message: 'Admin yetkileri g�ncellendi', user: updated });
  } catch (error: any) {
    res.status(500).json({ error: 'Admin yetkisi g�ncelleme hatas�' });
  }
});

export default router;
