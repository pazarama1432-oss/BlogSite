# 🎯 ÖNEMLI KOMUTLAR VE KISAYOLLAR

## ⚡ Hızlı Başlama

### 3 Terminal Aç Ve Çalıştır:

```bash
# Terminal 1: MongoDB
mongod

# Terminal 2: Frontend (Port 5174)
cd "c:\Users\PC1\Desktop\h.u\Blog sitesi oluştur"
npm run dev

# Terminal 3: Backend (Port 5000)
npm run dev:backend
```

### VEYA Tüm Sistemleri Bir Komutla:
```bash
npm run dev:all
# (Ayrı bir terminal'de mongod çalıştır)
```

---

## 📦 npm Komutları

```bash
# Bağımlılıkları yükle (ilk defa)
npm install

# Development
npm run dev              # Frontend dev server (port 5174)
npm run dev:backend     # Backend dev server (port 5000)
npm run dev:all         # Frontend + Backend paralel

# Build
npm run build           # Production build

# Başlangıç scriptleri
./start.ps1            # Windows - Quick start (PowerShell)
./start.sh             # Linux/Mac - Quick start
```

---

## 🗄️ MongoDB Komutları

```bash
# Windows'ta MongoDB başlat
net start MongoDB
net stop MongoDB

# Command line'dan
mongod
mongosh              # Terminal'e bağlan
mongo                # Eski sürüm

# Database işlemleri
mongo
> use blog-sitesi
> db.users.find()
> db.users.insertOne({ email: 'test@example.com', name: 'Test' })
> db.messages.find()
```

---

## 🔍 API Test Komutları

### Health Check
```bash
curl http://localhost:5000/api/health

# Detaylı (headers dahil)
curl -i http://localhost:5000/api/health
```

### CSRF Token Al
```bash
# Header'ında X-CSRF-Token göreceksin
curl -i http://localhost:5000/api/health
```

### Cache Test
```bash
# İlk istek (MISS)
curl -H "X-Cache" http://localhost:5000/api/users?cacheTtl=300000

# İkinci istek (HIT) - 30 saniye içinde
curl -H "X-Cache" http://localhost:5000/api/users?cacheTtl=300000
```

### POST İstek (CSRF Token'ı with)
```bash
# 1. Token al
TOKEN=$(curl -s http://localhost:5000/api/health | grep -o 'X-CSRF-Token: [^}]*')

# 2. Token ile POST gönder
curl -X POST http://localhost:5000/api/auth/login \
  -H "X-CSRF-Token: $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"123456"}'
```

---

## 🐛 Debugging Komutları

### Port Kontrol
```bash
# Hangi process 5174 portunu kullanıyor?
netstat -ano | findstr :5174

# Procesi öldür
taskkill /PID <PID> /F

# Port 5174, 5000, 27017 (MongoDB) kontrol
netstat -ano | findstr ":517[4-6]\|:27017"
```

### Process Yönetimi
```bash
# Çalışan tüm Node process'leri gör
tasklist | findstr node

# Specific process'i öldür
taskkill /IM node.exe /F

# Port başarısız verilen process'leri temizle
Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.ProcessName -eq 'node' } | Stop-Process -Force
```

### Log Kontrol
```bash
# Frontend errors (browser console)
F12 → Console tab

# Backend logs (terminal output)
npm run dev:backend

# Network requests
F12 → Network tab
```

---

## 📝 Git Komutları (opsiyonel)

```bash
# Repository initialize
git init

# Staging
git add .
git add src/app/

# Commit
git commit -m "feat: MongoDB, Cache, CSRF integration"

# Push
git push origin main

# Status
git status
git log
```

---

## 🔑 Environment Variables

### .env (Backend)
```env
MONGODB_URI=mongodb://localhost:27017/blog-sitesi
JWT_SECRET=your-super-secret-key-change-in-production
BACKEND_PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5174
```

### .env.local (Frontend)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 📂 Dosya Açma Komutları

```bash
# VS Code'da aç
code .

# Explorer'da aç
explorer .

# MongoDB Compass aç
# https://www.mongodb.com/products/compass (Download)

# Browser'da
# Frontend: http://localhost:5174
# Backend Health: http://localhost:5000/api/health
```

---

## 🔄 Yaygın İşlemler

### Bağımlılık Ekleme
```bash
npm install <package-name>
npm install --save-dev <package-name>

# Örnek
npm install redis
npm install --save-dev @types/redis
```

### TypeScript Derleme
```bash
npx tsc
npx tsc --watch    # Watch mode
npx tsc --noEmit   # Only check, don't emit
```

### Port Kontrol ve Temizleme
```bash
# Hızlı port temizleme fonksiyonu
function kill-port {
  param([int]$port)
  $pid = (Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue).OwningProcess
  if ($pid) {
    Stop-Process -Id $pid -Force
    Write-Host "Port $port temizlendi"
  } else {
    Write-Host "Port $port boş"
  }
}

kill-port 5174
kill-port 5000
```

---

## 🚀 Production Deploy Komutları

```bash
# Build
npm run build

# Env'yi production'a ayarla
$env:NODE_ENV="production"

# HTTPS ile çalıştır (production)
npm start

# PM2 (process manager) ile
npm install -g pm2
pm2 start server.ts --name "blog-backend"
pm2 logs blog-backend
pm2 restart blog-backend
```

---

## 💾 Backup/Restore MongoDB

```bash
# Database'i dump et (backup)
mongodump --db blog-sitesi --out ./backup

# Restore et
mongorestore ./backup/blog-sitesi

# Single collection backup
mongoexport --db blog-sitesi --collection users --out users.json

# Single collection restore
mongoimport --db blog-sitesi --collection users --file users.json
```

---

## 🧪 Test Komutları

```bash
# ESLint check
npm run lint

# TypeScript check
npx tsc --noEmit

# Format check (Prettier)
npx prettier --check .

# Format fix
npx prettier --write .
```

---

## 📊 Performance Check

```bash
# Frontend bundle size
npm run build
# Daha sonra dist/ klasörüne bak

# Backend memory usage
# Task Manager → Processes → node.exe

# Network requests
# F12 → Network → Filtreleme ve timing kontrolü

# API response time
curl -w "@curl-format.txt" -o /dev/null -s http://localhost:5000/api/health
```

---

## ❌ Troubleshooting Komutları

```bash
# Tüm cache'i temizle
npm cache clean --force

# node_modules temizle ve yeniden yükle
rm -r node_modules
npm install

# .env dosyası kontrol et
cat .env

# TypeScript compile error
npx tsc --noEmit

# Port zaten kullanımdaysa
netstat -tulpn 2>/dev/null | grep LISTEN

# MongoDB'ye bağlan ve kontrol et
mongosh
> db.adminCommand('ping')
> use blog-sitesi
> db.users.countDocuments()
```

---

## 🎯 Sık Yapılan Görevler

### Yeni Feature Ekleme
```bash
# 1. Branch oluştur
git checkout -b feature/new-feature

# 2. Kod yaz
# 3. Test et
npm run dev

# 4. Build et
npm run build

# 5. Commit
git commit -m "feat: new feature description"
git push origin feature/new-feature
```

### Debug Mode'de Çalıştırma
```bash
# Backend debug
node --inspect server.ts
# Chrome: chrome://inspect

# Frontend debug
npm run dev
# F12 → DevTools
```

### Hata Logları Kaydetme
```bash
# Output'u dosyaya kaydet
npm run dev:backend > backend.log 2>&1

# Tail komutıyla gerçek zamanlı oku
Get-Content backend.log -Tail 20 -Wait
```

---

## 📞 Hızlı Referans Tablosu

| Görev | Komut |
|-------|-------|
| Frontend başlat | `npm run dev` |
| Backend başlat | `npm run dev:backend` |
| MongoDB başlat | `mongod` |
| Health check | `curl http://localhost:5000/api/health` |
| CSRF token al | `curl -i http://localhost:5000/api/health` |
| Cache test | `curl http://localhost:5000/api/users?cacheTtl=300000` |
| Bağımlılık yükle | `npm install` |
| Build | `npm run build` |
| Tüm sistemleri başlat | `npm run dev:all` |
| Port temizle | `netstat -ano \| findstr :5174` |
| Process öldür | `taskkill /PID <PID> /F` |
| MongoDB sorgu | `mongosh` → `use blog-sitesi` → `db.users.find()` |

---

## 🎓 Sonuç

Bu komutları bookmark et! Sık kullanacaksın:
- ✅ `npm run dev` - Frontend geliştirme
- ✅ `npm run dev:backend` - Backend geliştirme
- ✅ `mongod` - Database
- ✅ `curl http://localhost:5000/api/health` - API test
- ✅ `npm run build` - Production build

Happy Coding! 🚀

