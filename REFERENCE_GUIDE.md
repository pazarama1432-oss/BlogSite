# 📚 Referans Kütüphanesi - MongoDB, Cache, CSRF

## 🗄️ MongoDB Nedir?

**MongoDB** JSON benzeri belgeler depolayan NoSQL veritabanıdır.

### Temel Kavramlar
```
Database    → Veritabanı
  ↓
Collection → Tablo (users, posts, messages)
  ↓
Document   → Satır (JSON object)
  ↓
Field      → Sütun (isim, email, vb.)
```

### Örnek Struktur
```json
// users collection
{
  "_id": "ObjectId(...)",
  "email": "user@example.com",
  "name": "Kullanıcı Adı",
  "passwordHash": "hashed_password",
  "role": "user",
  "createdAt": "2026-04-28T10:00:00Z"
}
```

### Node.js'te Kullanım
```typescript
// Mongoose (ORM)
import mongoose from 'mongoose';

// Schema
const userSchema = new mongoose.Schema({
  email: String,
  name: String,
  passwordHash: String,
});

// Model
const User = mongoose.model('User', userSchema);

// CRUD
await User.create({ email: '...', name: '...' });
await User.find({ role: 'admin' });
await User.updateOne({ _id: '...' }, { name: 'Yeni Ad' });
await User.deleteOne({ _id: '...' });
```

---

## ⚡ Cache Etme Nedir?

**Cache**, sık kullanılan verileri hızlı erişim için hafızada saklama.

### Faydaları
- ⚡ **Hız**: Veritabanı sorgusu yerine hafızadan al → 100x daha hızlı
- 💾 **Veritabanı yükü azalır**: Aynı sorgu birden fazla kez çalışmaz
- 📉 **Ağ trafiği azalır**: Veri transfer hızlanır
- 🚀 **Kullanıcı deneyimi**: Sayfalar daha hızlı yüklenir

### Cache Türleri

#### 1. Tarayıcı Cache (Client-side)
```javascript
// Statik dosyaları (CSS, JS, resim) cache'le
// HTTP Headers:
Cache-Control: max-age=3600  // 1 saat
ETag: "abc123def456"         // Değişti mi kontrol et
```

#### 2. Sunucu Cache (Server-side)
```typescript
// In-Memory (hızlı ama sınırlı)
const cache = new Map();
cache.set('users-list', { data: [...], ttl: 300000 });

// Redis (production'da)
await redis.set('users-list', JSON.stringify(data), 'EX', 300);
```

#### 3. CDN Cache
```
Cloudflare / Akamai
↓
Global ağ → Dosyaları user'a yakın sunucudan cevapla
```

### Projede Uygulanması
```typescript
// backend/middleware/cache.ts
app.get('/api/users', cacheMiddleware, (req, res) => {
  // İlk istek → Cache miss → Veritabanından getir
  // İkinci istek (5 min içinde) → Cache hit → Cache'den getir
  res.json(data);
});

// Frontend
const [data, loading, error] = useCache(
  'users-key',
  () => fetch('/api/users').then(r => r.json()),
  5 * 60 * 1000  // 5 dakika TTL
);
```

### Cache Headers
```
Request:
  GET /api/users

Response:
  X-Cache: MISS                (ilk kez)
  Cache-Control: max-age=300
  
Request (tekrar, 30 saniye sonra):
Response:
  X-Cache: HIT                 (cache'den)
```

---

## 🛡️ CSRF Nedir?

**Cross-Site Request Forgery** - Kullanıcının haberi olmadan kötü amaçlı işlem yapılması.

### Örnek Saldırı
```
1. Kullanıcı bank.com'da oturum açmış
2. Aynı zamanda evil.com'u açıyor
3. evil.com gizlice: <img src="bank.com/transfer?to=attacker&amount=1000">
4. Tarayıcı otomatik cookie gönderir
5. Bank transfer yapılır! 😱
```

### CSRF Koruması

#### 1. CSRF Token (Tavsiye Edilen)
```typescript
// Server'dan GET isteğinde token gönder
GET /api/health
Response:
  X-CSRF-Token: abc123def456xyz

// Client geri gönderirken token ekle
POST /api/auth/login
Headers:
  X-CSRF-Token: abc123def456xyz
  
// Server doğrular
if (request.headers['X-CSRF-Token'] !== storedToken) {
  return 403 Forbidden;
}
```

#### 2. SameSite Cookie
```javascript
// Cookie sadece aynı site'de gönderilir
Set-Cookie: sessionId=abc; SameSite=Lax
// evil.com'dan istek → Cookie gönderilmez
```

#### 3. Origin/Referer Kontrolü
```typescript
const origin = request.headers['origin'];
if (origin !== 'https://trustedsite.com') {
  return 403;
}
```

#### 4. JWT (API için)
```typescript
// Cookie yerine Authorization header kullan
POST /api/auth/login
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiI...
  
// Tarayıcı otomatik header göndermez
```

### Projede CSRF Koruması
```typescript
// backend/middleware/csrf.ts
app.use(csrfMiddleware);

// GET: Token oluşturulur
const token = res.headers['X-CSRF-Token'];

// POST/PUT/DELETE: Token doğrulanır
if (!csrfToken || !verify(csrfToken)) {
  return 403; // CSRF attack!
}
```

---

## 🔗 Entegrasyon Örnekleri

### MongoDB + Express
```typescript
import mongoose from 'mongoose';
import express from 'express';

const app = express();

// Bağlantı
await mongoose.connect('mongodb://localhost:27017/blog');

// Schema
const postSchema = new mongoose.Schema({
  title: String,
  content: String,
  author: String,
  createdAt: { type: Date, default: Date.now }
});

const Post = mongoose.model('Post', postSchema);

// Routes
app.get('/api/posts', async (req, res) => {
  const posts = await Post.find();
  res.json(posts);
});

app.post('/api/posts', async (req, res) => {
  const post = await Post.create(req.body);
  res.status(201).json(post);
});
```

### Cache + MongoDB
```typescript
// Cache middleware
app.use(cacheMiddleware);

app.get('/api/posts', async (req, res) => {
  // Birinci istek → DB'den getir, cache'e kaydet
  // İkinci istek → Cache'den getir
  
  // Backend header'ında bilgi:
  // X-Cache: MISS / HIT
  
  const posts = await Post.find();
  res.json(posts);
});

// Cache'i temizle (yeni post eklendiğinde)
app.post('/api/posts', async (req, res) => {
  const post = await Post.create(req.body);
  clearCachePattern('posts');  // posts ile ilgili cache'i sil
  res.status(201).json(post);
});
```

### CSRF + Form
```html
<!-- HTML Form -->
<form method="POST" action="/api/login">
  <!-- Hidden CSRF token -->
  <input type="hidden" name="csrfToken" value="token_here">
  <input type="email" name="email" required>
  <input type="password" name="password" required>
  <button type="submit">Giriş</button>
</form>

<!-- JavaScript -->
<script>
  // Header'dan token al
  const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;
  
  // AJAX'tan gönder
  fetch('/api/login', {
    method: 'POST',
    headers: {
      'X-CSRF-Token': csrfToken,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ email: '...', password: '...' })
  });
</script>
```

---

## 📊 Performance Comparison

### Cache Olmadan
```
User → Browser → Network → Backend → Database → Backend → Network → Browser
⏱️ ~500ms (slow!)
```

### Cache Olarak
```
User → Browser → Cache (in-memory) → Browser
⏱️ ~5ms (100x daha hızlı!)
```

### Sayfa Yükleme Zamanı
```
No Cache:     ████████████████████ 2 saniye
Cache (5min): ██ 0.1 saniye
```

---

## 🎯 Best Practices

### MongoDB
✅ Index'ler kullan (sık sorgulanacak alanlar)
✅ Connection pooling
✅ Error handling
❌ N+1 queries (döngüde query yapma)
❌ Plain text password

### Cache
✅ Değişmeyecek verileri cache'le (blog yazıları, ayarlar)
✅ Cache TTL doğru ayarla (çok kısa → zayıf, çok uzun → eski data)
✅ Cache invalidation planla
❌ Kişisel bilgileri cache'leme

### CSRF
✅ Tüm state-changing işlemler için token gerekli
✅ SameSite cookie kullan
✅ HTTPS'de çalıştır
❌ GET'de state değiştirme

---

## 📚 Kaynaklar

- MongoDB Docs: https://docs.mongodb.com
- Express.js: https://expressjs.com
- OWASP CSRF: https://owasp.org/www-community/attacks/csrf
- Caching Patterns: https://developers.google.com/web/fundamentals/performance/optimizing-content-efficiency/http-caching

