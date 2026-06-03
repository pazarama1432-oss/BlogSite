import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import http from 'http';
import { WebSocketServer } from 'ws';
import csrfMiddleware from './backend/middleware/csrf.js';
import cacheMiddleware from './backend/middleware/cache.js';
import authRoutes from './backend/routes/auth.js';
import userRoutes from './backend/routes/users.js';
import messageRoutes from './backend/routes/messages.js';
import twoFactorRoutes from './backend/routes/twoFactorAuth.js';
import { initializeDatabase, listTables, getTableData } from './backend/utils/dataStore.js';
import { getCertificateInfo, getShortCertificateInfo } from './backend/utils/certificateUtils.js';

dotenv.config();

const app: Express = express();
const PORT = process.env.BACKEND_PORT || 5000;

// CORS Configuration - Allow all origins
const corsOptions = {
  origin: '*',
  credentials: false,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Requested-With'],
  exposedHeaders: ['X-CSRF-Token'],
};

// Middleware
app.use(cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CSRF Koruması
app.use(csrfMiddleware);

// Cache Middleware
app.use(cacheMiddleware);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/v1/messages', messageRoutes);
app.use('/api/admin/2fa', twoFactorRoutes);
app.use('/api/v1/admin/2fa', twoFactorRoutes);

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'Backend server is running!', timestamp: new Date() });
});

app.get('/api/v1/health', (req: Request, res: Response) => {
  res.json({ status: 'Backend server is running!', timestamp: new Date() });
});

// SSL Sertifikası Bilgisi Endpoint
app.get('/api/ssl/certificate', async (req: Request, res: Response) => {
  try {
    const certInfo = await getCertificateInfo();
    if (!certInfo) {
      return res.status(404).json({ error: 'Sertifika dosyası bulunamadı' });
    }
    const shortInfo = getShortCertificateInfo(certInfo);
    res.json(shortInfo);
  } catch (error: any) {
    console.error('Sertifika bilgisi alınırken hata:', error);
    res.status(500).json({ error: error.message || 'Sertifika bilgisi alınamadı' });
  }
});

// SSL Sertifikası Dosyası Download
app.get('/api/ssl/certificate/download', (req: Request, res: Response) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const certPath = path.join(process.cwd(), 'public', 'sertifika.cer');
    
    if (!fs.existsSync(certPath)) {
      return res.status(404).json({ error: 'Sertifika dosyası bulunamadı' });
    }
    
    res.download(certPath, 'sertifika.cer', (err: any) => {
      if (err) {
        console.error('Download hatası:', err);
        res.status(500).json({ error: 'Dosya indirilemedi' });
      }
    });
  } catch (error: any) {
    console.error('Sertifika indirme hatası:', error);
    res.status(500).json({ error: error.message || 'Sertifika indirilemedi' });
  }
});

app.get('/api/db/tables', async (req: Request, res: Response) => {
  try {
    const tables = await listTables();
    res.json({ tables });
  } catch (error: any) {
    console.error('DB schema listeleme hatası:', error);
    res.status(500).json({ error: error.message || 'Veritabanı tabloları alınamadı' });
  }
});

app.get('/api/db/:table', async (req: Request, res: Response) => {
  try {
    const tableName = req.params.table;
    const page = Math.max(parseInt(req.query.page as string) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit as string) || 25, 1), 100);
    const search = (req.query.search as string) || undefined;

    const result = await getTableData(tableName, page, limit, search);
    res.json(result);
  } catch (error: any) {
    console.error('DB tablo verisi hatası:', error);
    if (error.message === 'Tablo bulunamadı') {
      return res.status(404).json({ error: 'Tablo bulunamadı' });
    }
    res.status(500).json({ error: error.message || 'Tablo verisi alınamadı' });
  }
});

app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Endpoint bulunamadı' });
});

// Error handling
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

// WebSocket sunucusu
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// Admin istemcileri için set
const adminClients = new Set<any>();

// WebSocket bağlantısı
wss.on('connection', (ws: any) => {
  console.log('🔌 WebSocket client bağlandı');
  
  ws.on('message', (message: string) => {
    try {
      const data = JSON.parse(message);
      if (data.type === 'admin') {
        adminClients.add(ws);
        console.log(`👨‍💼 Admin client bağlandı. Toplam: ${adminClients.size}`);
        ws.send(JSON.stringify({ type: 'connected', message: 'Admin paneline bağlandı' }));
      }
    } catch (err) {
      console.error('WebSocket mesaj hatası:', err);
    }
  });

  ws.on('close', () => {
    adminClients.delete(ws);
    console.log(`❌ WebSocket client ayrıldı. Kalan: ${adminClients.size}`);
  });

  ws.on('error', (error: any) => {
    console.error('WebSocket hatası:', error);
    adminClients.delete(ws);
  });
});

// Global olarak broadcast fonksiyonu erişilebilir hale getir
(global as any).broadcastToAdmins = (data: any) => {
  const message = JSON.stringify(data);
  adminClients.forEach((client: any) => {
    if (client.readyState === 1) { // WebSocket.OPEN = 1
      client.send(message);
    }
  });
};

server.listen(PORT, async () => {
  console.log(`🚀 Backend server running on port ${PORT}`);
  console.log(`📊 CSRF protection active`);
  console.log(`🔌 WebSocket server running on ws://localhost:${PORT}`);
  await initializeDatabase();
});

export default app;
