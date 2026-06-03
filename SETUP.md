# 🚀 MongoDB, Cache, CSRF Entegrasyonu - Setup Rehberi

## ⚙️ Gerekli Kurulumlar

### 1. **MongoDB Kurulu Mu?**
```bash
# Windows: MongoDB Community Edition
# https://www.mongodb.com/try/download/community

# MongoDB başlatma (Windows):
# Services'ten MongoDB'yi başlat veya:
mongod --dbpath "C:\data\db"

# Kontrol et
mongo --eval "db.adminCommand('ping')"
```

### 2. **Bağımlılıkları Yükle**
```bash
npm install
```

### 3. **Backend ve Frontend'i Çalıştır**

#### Seçenek A: Ayrı Terminal'lerde (Tavsiye edilen)
```bash
# Terminal 1 - Frontend (Port 5174)
npm run dev

# Terminal 2 - Backend (Port 5000)
npm run dev:backend
```

#### Seçenek B: Bir komutla ikisini de başlat
```bash
npm run dev:all
```

---

## 📋 Kurulum Kontrol Listesi

- [ ] MongoDB kurulu ve çalışıyor mu?
- [ ] `npm install` tamamlandı mı?
- [ ] `.env` dosyasında ayarlar doğru mu?
- [ ] Frontend http://localhost:5174 de çalışıyor mu?
- [ ] Backend http://localhost:5000/api/health yanıt veriyor mu?

---

## 🔍 Test Et

### Backend Health Check
```bash
curl http://localhost:5000/api/health
```

### CSRF Token Al
```bash
curl -i http://localhost:5000/api/health
# X-CSRF-Token header'ında token göreceksin
```

---

## 🛡️ Uygulanmış Güvenlik Özellikleri

### 1. **CSRF Koruması** ✅
- Her GET isteğinde otomatik token oluşturulur
- POST/PUT/DELETE istekleri token kontrolü yapılır
- Header: `X-CSRF-Token`

### 2. **Sayfaları Cache Etme** ✅
- Tüm GET isteğinden otomatik cache'lenir
- Default TTL: 5 dakika
- Custom TTL: `?cacheTtl=300000` ile ayarlanabilir
- Response Headers: `X-Cache: HIT/MISS`

### 3. **MongoDB Entegrasyonu** ✅
- Mongoose ORM bağlantısı
- Otomatik connection management
- Disconnect handling

---

## 📁 Dosya Yapısı

```
Blog Sitesi/
├── server.ts                      # Express server
├── .env                          # Environment config
├── package.json                  # Dependencies (güncellenmiş)
├── vite.config.ts              # Port 5174 ayarı
├── backend/
│   ├── middleware/
│   │   ├── csrf.ts             # CSRF koruması
│   │   └── cache.ts            # Response caching
│   ├── routes/
│   │   ├── auth.ts             # Kimlik doğrulama
│   │   ├── users.ts            # Kullanıcı işlemleri
│   │   └── messages.ts         # Mesaj yönetimi
│   └── utils/
│       └── mongodb.ts          # MongoDB bağlantısı
└── src/
    └── app/
        ├── lib/
        │   ├── apiClient.ts    # Frontend API client
        │   └── csrfManager.ts  # CSRF token yönetimi
        └── hooks/
            └── useCache.ts     # Cache hook
```

---

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - Giriş
- `POST /api/auth/register` - Kayıt
- `POST /api/auth/logout` - Çıkış

### Users
- `GET /api/users/profile` - Profil bilgisi
- `PUT /api/users/profile` - Profil güncelle
- `POST /api/users/change-password` - Şifre değiştir
- `POST /api/users/enable-2fa` - 2FA etkinleştir
- `POST /api/users/verify-2fa` - 2FA doğrula

### Messages
- `POST /api/messages/send` - Mesaj gönder
- `GET /api/messages` - Tüm mesajlar (Admin only)
- `POST /api/messages/:id/reply` - Cevap ver (Admin only)

---

## ⚠️ Önemli Notlar

1. **Production Hazırlığı**:
   - `JWT_SECRET` güvenli bir key ile değiştir
   - MongoDB connection URI prod server'a göre ayarla
   - CORS_ORIGIN sadece izin verilen domainleri içersin

2. **Cache Yönetimi**:
   - Cache middleware otomatik eski verileri temizler
   - Custom TTL isterse `?cacheTtl=ms` kullan

3. **CSRF Token**:
   - Token otomatik 1 saat de geçerliliğini yitir
   - Token yenilenmesi gerekirse: `csrfManager.refreshToken()`

---

## 🐛 Sorun Gidericisi

### "MongoDB connection refused"
```bash
# MongoDB servisini başlat
net start MongoDB
# veya services.msc'den başlat
```

### "Port 5174 already in use"
```bash
# Procesi öldür
netstat -ano | findstr :5174
taskkill /PID <PID> /F
```

### "CSRF token missing"
- Backend'in çalışıp çalışmadığını kontrol et
- Browser console'da hata var mı bak

---

## 📚 Sonraki Adımlar

1. **Models Oluştur**: `backend/models/User.ts`, `backend/models/Message.ts`
2. **Database Bağlantıları**: Routes'lardaki TODO'ları tamamla
3. **Authentication Logic**: JWT oluşturma/doğrulama
4. **Frontend Entegrasyonu**: AuthContext'i apiClient ile bağla
5. **2FA**: Google Authenticator entegrasyonu (speakeasy kütüphanesi)

---

## 💡 İpuçları

- **Cache Testing**: Aynı isteği 2 kez gönder, ikincisinde "X-Cache: HIT" göreceksin
- **CSRF Testing**: CURL'de `X-CSRF-Token` header olmadan POST gönder, 403 yanı alacaksın
- **MongoDB Compass**: GUI ile database'yi görüntülemek için https://www.mongodb.com/products/compass

