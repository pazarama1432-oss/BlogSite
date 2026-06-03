import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import {
  createMessage,
  deleteMessageById,
  findMessageById,
  getMessageStats,
  listMessages,
  updateMessageById,
} from '../utils/dataStore.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

const verifyToken = (req: any, res: Response, next: any) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Token bulunamadı' });
  }

  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Geçersiz token' });
  }
};

router.post('/send', async (req: Request, res: Response) => {
  try {
    const { name, email, subject, message, priority, tags } = req.body;
    if (!email || !subject || !message) {
      return res.status(400).json({ error: 'Email, konu ve mesaj gereklidir' });
    }

    const newMessage = await createMessage({
      name: name || 'Isimsiz',
      email,
      subject,
      message,
      priority: priority || 'medium',
      tags: tags || [],
    });

    res.status(201).json({
      message: 'Mesaj başarıyla gönderildi',
      messageId: newMessage._id,
      status: newMessage.status,
    });

    console.log(`? Yeni mesaj alındı: ${email} - ${subject}`);
  } catch (error: any) {
    console.error('? Mesaj gönderme hatası:', error);
    res.status(500).json({ error: 'Mesaj gönderme hatası' });
  }
});

router.get('/', verifyToken, async (req: any, res: Response) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Yetkisiz erişim. Admin yetkilendirmesi gereklidir.' });
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string | undefined;
    const priority = req.query.priority as string | undefined;
    const { messages, total } = await listMessages(page, limit, {
      status: status as any,
      priority: priority as any,
    });

    res.json({
      messages,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });

    console.log(`? Admin t�m mesajlar� g�r�nt�ledi (${total} adet)`);
  } catch (error: any) {
    res.status(500).json({ error: 'Mesaj listesi hatas�' });
  }
});

router.get('/:id', verifyToken, async (req: any, res: Response) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Yetkisiz erişim. Admin yetkilendirmesi gereklidir.' });
    }

    const message = await findMessageById(req.params.id);
    if (!message) {
      return res.status(404).json({ error: 'Mesaj bulunamadı' });
    }

    const updated = await updateMessageById(req.params.id, { status: 'read' });

    res.json({ message: updated });
  } catch (error: any) {
    res.status(500).json({ error: 'Mesaj getirme hatas�' });
  }
});

router.post('/:id/reply', verifyToken, async (req: any, res: Response) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Yetkisiz eri�im. Admin yetkilendirmesi gereklidir.' });
    }

    const { reply } = req.body;
    if (!reply) {
      return res.status(400).json({ error: 'Cevap metni gereklidir' });
    }

    const updated = await updateMessageById(req.params.id, {
      status: 'replied',
      reply: {
        text: reply,
        repliedBy: req.userId,
        repliedAt: new Date(),
      },
    });

    if (!updated) {
      return res.status(404).json({ error: 'Mesaj bulunamad�' });
    }

    res.json({ message: 'Cevap ba�ar�yla g�nderildi', messageData: updated });
    console.log(`? Mesaja cevap verildi: ${updated.email}`);
  } catch (error: any) {
    res.status(500).json({ error: 'Mesaj cevaplama hatas�' });
  }
});

router.put('/:id/status', verifyToken, async (req: any, res: Response) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Yetkisiz eri�im. Admin yetkilendirmesi gereklidir.' });
    }

    const { status, priority } = req.body;
    const validStatuses = ['new', 'read', 'replied', 'archived'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Ge�ersiz durum' });
    }

    const updated = await updateMessageById(req.params.id, {
      status: status || undefined,
      priority: priority || undefined,
    });

    if (!updated) {
      return res.status(404).json({ error: 'Mesaj bulunamad�' });
    }

    res.json({ message: 'Mesaj durumu g�ncellendi', messageData: updated });
    console.log(`? Mesaj durumu g�ncellendi: ${updated.email} - ${status}`);
  } catch (error: any) {
    res.status(500).json({ error: 'Mesaj durumu g�ncelleme hatas�' });
  }
});

router.delete('/:id', verifyToken, async (req: any, res: Response) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Yetkisiz eri�im. Admin yetkilendirmesi gereklidir.' });
    }

    const deleted = await deleteMessageById(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Mesaj bulunamad�' });
    }

    res.json({
      message: 'Mesaj silindi',
      deletedMessage: {
        id: deleted._id,
        email: deleted.email,
        subject: deleted.subject,
      },
    });
    console.log(`? Mesaj silindi: ${deleted.email}`);
  } catch (error: any) {
    res.status(500).json({ error: 'Mesaj silme hatas�' });
  }
});

router.get('/stats/overview', verifyToken, async (req: any, res: Response) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Yetkisiz eri�im. Admin yetkilendirmesi gereklidir.' });
    }

    const stats = await getMessageStats();
    res.json({ stats });
  } catch (error: any) {
    res.status(500).json({ error: '�statistik getirme hatas�' });
  }
});

export default router;
