# ✅ Vercel Dağıtım Kontrol Listesi

## 🔍 Sistem Analiz Sonuçları

### Frontend Hazırlık
- [x] React + Vite yapılandırması mevcut
- [x] TypeScript kurulumu tamamlandı
- [x] Tailwind CSS entegre
- [x] Build script hazır (`npm run build`)
- [x] .env.example var (production values yok)

### Backend Yapısı (Dikkat ⚠️)
- [x] Express.js server kurulumu tamamlandı
- [x] API routes tanımlanmış
- [x] JWT authentication
- [x] CORS/CSRF middleware
- [⚠️] **SQLite database → Vercel'de desteklenmiyor**
- [⚠️] **Backend → Ayrı serviste çalışmalı**

### Bağımlılıklar
- [x] Tüm gerekli paketler package.json'da
- [x] devDependencies ayrılmış
- [x] TypeScript tipleri tanımlanmış

---

## 🛠️ Gerekli Düzenlemeler

### 1️⃣ Git Repository Hazırlama

```bash
# Eğer git yapılmamışsa
cd "c:\Users\PC1\Desktop\h.u\BlogSite"
git init
git add .
git commit -m "BlogSite - Vercel deployment ready"
git remote add origin https://github.com/YOUR-USERNAME/blogsite.git
git push -u origin main
```

### 2️⃣ Environment Variables

**Dosya: `.env.production` (zaten oluşturuldu)**
```env
VITE_API_URL=https://your-backend-url.railway.app/api
GOOGLE_OAUTH_CLIENT_ID=xxxxx
NODE_ENV=production
```

### 3️⃣ Vercel Configuration

**Dosya: `vercel.json` (zaten oluşturuldu)**
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables mapping

---

## 🚀 Deployment Seçenekleri

### Option 1: **Recommended** - Hybrid Deployment
```
Frontend: Vercel ✅ (Free)
Backend: Railway ✅ (Free tier available)
Database: Railway PostgreSQL (Free)
```

### Option 2: Full Vercel (Değişiklik gerekli)
```
Frontend: Vercel Serverless Functions
Backend: Vercel API Routes
Database: Neon/Supabase PostgreSQL
```

### Option 3: Docker Container
```
Frontend + Backend: Railway/Fly.io
Database: Container veya external service
```

---

## 📋 Adım Adım Dağıtım Planı

### **AŞAMA 1: Backend Dağıtımı (Railway)**
1. [ ] Railway.app'da hesap oluştur (GitHub ile)
2. [ ] New Project → GitHub repository seç
3. [ ] Configure variables ekle:
   - `JWT_SECRET=generate-strong-key`
   - `NODE_ENV=production`
   - `CORS_ORIGIN=https://your-vercel-domain.vercel.app`
4. [ ] Railway PostgreSQL veya SQLite seç
5. [ ] Deploy et
6. [ ] **Backend URL'sini kopyala**: `https://railway-app-name.up.railway.app`

### **AŞAMA 2: Frontend Dağıtımı (Vercel)**
1. [ ] vercel.com'da GitHub ile login
2. [ ] "New Project" → Repository seç
3. [ ] Framework: Vite (otomatik algılanmalı)
4. [ ] Environment variables ekle:
   - `VITE_API_URL=https://railroad-app-name.up.railway.app/api`
   - `GOOGLE_OAUTH_CLIENT_ID=your-client-id`
5. [ ] Deploy
6. [ ] **Frontend URL'sini kopyala**: `https://your-app.vercel.app`

### **AŞAMA 3: CORS Güncelle**
1. [ ] Railway Dashboard'a geri dön
2. [ ] `CORS_ORIGIN` değerini Vercel URL'si ile güncelle
3. [ ] Redeploy

### **AŞAMA 4: Testing**
1. [ ] Frontend açılıyor mu? → https://your-app.vercel.app
2. [ ] API sağlık kontrol → Browser console'da error var mı?
3. [ ] Login işlevi çalışıyor mu?
4. [ ] 2FA kurulum işlemi?
5. [ ] Database işlemleri?

---

## 🔐 Security Checklist

- [ ] `.env` dosyası `.gitignore`'da
- [ ] `JWT_SECRET` güçlü ve random
- [ ] `CORS_ORIGIN` sadece production domain
- [ ] Database backups ayarlanmış
- [ ] SSL/HTTPS aktif (otomatik Vercel/Railway)
- [ ] Sensitive veriler environment variables'ta

---

## 📊 Cost Estimation

| Service | Free Tier | Cost |
|---------|-----------|------|
| **Vercel** | 100 GB bandwidth | ✅ Free |
| **Railway** | $5 credits/month | $5/month |
| **PostgreSQL** | Included in Railway | Included |
| **Domain** | - | ~$10/year |
| **Total** | - | ~$60/year |

---

## 🔗 Faydalı Linkler

- **Vercel Vite Deployment**: https://vercel.com/docs/frameworks/vite
- **Railway Node.js**: https://docs.railway.app/guides/nodejs
- **Express in Production**: https://expressjs.com/en/advanced/best-practice-deployment.html
- **PostgreSQL vs SQLite**: https://www.prisma.io/dataguide/sqlite/

---

## ❓ Sık Sorulan Sorular

**S: Vercel'de backend çalıştırabilirim mi?**
A: Evet! Vercel API Routes veya Serverless Functions kullanabilir, fakat SQLite yerine PostgreSQL/MySQL gerekir.

**S: Domain eklemeli miyim?**
A: Opsiyoneldir. Vercel subdomaini (your-app.vercel.app) ücretsizdir.

**S: Database'i nasıl backup alırım?**
A: Railway otomatik backup yapar. PostgreSQL kullanırsan `pg_dump` ile elle backup alabilirsin.

**S: Şu anda local'de test edebilirim mi?**
A: Evet! `npm run dev:all` ile frontend + backend beraber çalış.

---

## 🎉 Sonraki Adımlar

1. [ ] Bu checklist'i tamamla
2. [ ] Backend'i Railway'e deploy et
3. [ ] Frontend'i Vercel'e deploy et
4. [ ] Testing yap
5. [ ] Domain ekle (opsiyonel)
6. [ ] Monitoring ayarla

---

**Sorularınız varsa, Vercel & Railway docs'a bakabilirsiniz!** 📚
