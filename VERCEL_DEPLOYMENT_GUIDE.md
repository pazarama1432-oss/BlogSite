# 🚀 Vercel Dağıtım Kılavuzu

## 📋 Ön Koşullar

- [x] Git repository (GitHub/GitLab/Bitbucket)
- [x] Vercel hesabı (vercel.com)
- [x] Backend için dış hosting (Railway, Fly.io, Heroku, vb.)
- [x] Produksyon ortamı değişkenleri

---

## 🔧 Adım 1: Backend Dağıtımı (Railway/Fly.io)

### ✅ Option A: Railway (En Kolay)

```bash
# Railway CLI kurulumu
npm install -g @railway/cli

# Railway login
railway login

# Proje başlat
railway init

# Environment variables ekle (Dashboard'dan)
BACKEND_PORT=5000
JWT_SECRET=your-secret-key-production
NODE_ENV=production
SQLITE_DB_PATH=backend/data/blog.db
CORS_ORIGIN=https://your-frontend-domain.vercel.app
```

**Railway Dashboard'da:**
1. Database → Add → SQLite (veya PostgreSQL)
2. Variables → Ekle
3. Deploy → Connect GitHub

---

### ✅ Option B: Fly.io

```bash
# Fly CLI kurulumu
curl -L https://fly.io/install.sh | sh

# Login
flyctl auth login

# Proje oluştur
flyctl launch

# fly.toml konfigürasyonu
[env]
  DATABASE_URL = "file:/data/blog.db"

# Deploy
flyctl deploy
```

---

## 🎯 Adım 2: Vercel'e Frontend Dağıtı

### Step 1: Repository'i Hazırla

```bash
# Git initialize (eğer yapılmamışsa)
git init
git add .
git commit -m "Initial commit for Vercel deployment"
git branch -M main
git remote add origin https://github.com/your-username/blogsite.git
git push -u origin main
```

### Step 2: Vercel Dashboard

1. **vercel.com** → Login
2. **New Project** → Repository seç
3. **Framework Preset**: Vite (otomatik algılanmalı)
4. **Build Command**: `npm run build`
5. **Output Directory**: `dist`

### Step 3: Environment Variables (Vercel Dashboard)

```
VITE_API_URL=https://your-railway-app.up.railway.app/api
GOOGLE_OAUTH_CLIENT_ID=your-production-oauth-id
```

---

## 📱 Package.json Kontrol

Vercel otomatik olarak bu komutları çalıştıracak:

```json
{
  "scripts": {
    "build": "vite build",
    "dev": "vite",
    "preview": "vite preview"
  }
}
```

✅ Hazır durumdadır!

---

## 🔑 Gerekli Environment Variables

### Frontend (Vercel)
```env
VITE_API_URL=https://backend-domain.com/api
GOOGLE_OAUTH_CLIENT_ID=xxx
```

### Backend (Railway/Fly.io)
```env
BACKEND_PORT=5000
JWT_SECRET=your-secret-key
NODE_ENV=production
CORS_ORIGIN=https://your-frontend.vercel.app
SQLITE_DB_PATH=backend/data/blog.db
GOOGLE_OAUTH_CLIENT_SECRET=xxx
```

---

## 🧪 Testing Adımları

### 1. Local Produksyon Build Test
```bash
npm run build
npm run preview
# → http://localhost:4173
```

### 2. Backend Bağlantı Test
```bash
# Vercel'de deploy edildikten sonra
curl https://your-frontend.vercel.app/api/health
```

### 3. CORS Kontrol
Browser console'da hata yok mu kontrol et

---

## ⚠️ Sık Sorunlar & Çözümler

### 1. **CORS Hatası**
```
❌ Access to XMLHttpRequest blocked by CORS policy
```
**Çözüm**: Backend CORS_ORIGIN değişkeni kontrol et
```
CORS_ORIGIN=https://your-app.vercel.app
```

### 2. **Database Dosyası Bulunamıyor**
```
❌ SQLITE_DB_PATH: No such file or directory
```
**Çözüm**: SQLite'dan PostgreSQL'e geç
```bash
# Railway'de PostgreSQL ekle ve connection string kullan
```

### 3. **API Endpoints 404**
```
❌ GET /api/health → 404
```
**Çözüm**: Backend deployment kontrol et
```bash
# Backend'in çalışıp çalışmadığını test et
curl https://backend-domain.com/api/health
```

---

## 📊 Dağıtılan Mimari

```
┌─────────────────┐
│  GitHub Repo    │
└────────┬────────┘
         │
    ┌────┴─────┐
    │           │
    ▼           ▼
┌─────────┐  ┌──────────┐
│ Vercel  │  │ Railway  │
│(Frontend)│  │(Backend) │
└────┬────┘  └────┬─────┘
     │             │
   Build       Node.js
    Vite       Express
                SQLite
                
Browser → Vercel Frontend → Railway Backend → Database
```

---

## 🚀 Kendi Custom Domain

### Vercel'de Domain Ekle
1. Project Settings → Domains
2. Add Custom Domain
3. DNS records'u güncelle (hosting sağlayıcıda)

---

## ✅ Kontrol Listesi

- [ ] Backend Railway/Fly.io'ya deployed
- [ ] GitHub'a push edildi
- [ ] Vercel import edildi
- [ ] Environment variables ayarlandı
- [ ] Build successful ✓
- [ ] Frontend erişilebilir
- [ ] API bağlantısı çalışıyor
- [ ] SSL sertifikası aktif
- [ ] Custom domain (opsiyonel)

---

## 📞 Desteğe İhtiyacın Olursa

- **Vercel Docs**: https://vercel.com/docs
- **Railway Docs**: https://docs.railway.app
- **Express Deployment**: https://expressjs.com/en/advanced/best-practice-deployment.html

---

**Başarılı Dağıtımlar!** 🎉
