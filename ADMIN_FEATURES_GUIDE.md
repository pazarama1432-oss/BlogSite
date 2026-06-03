# 👨‍💼 ADMIN ÖZELLİKLERİ - TAM REHBER

**MongoDB'de Admin'e Eklenebilecek Her Şey**

---

## 📋 İÇİNDEKİLER

1. [Admin Ayrıcalıkları Türleri](#admin-ayrıcalıkları-türleri)
2. [Kullanıcı Yönetimi](#kullanıcı-yönetimi)
3. [Mesaj Yönetimi](#mesaj-yönetimi)
4. [İstatistikler](#istatistikler)
5. [MongoDB Schema](#mongodb-schema)
6. [API Endpoint Örnekleri](#api-endpoint-örnekleri)

---

## 🔑 ADMIN AYRICALIKLARI TÜRLERİ

### Mevcut Admin Yetkilendirmeler

```typescript
adminPrivileges: {
  canModerateUsers: boolean,      // Kullanıcı yönetimi
  canDeletePosts: boolean,        // Yazı silme
  canManageMessages: boolean,     // Mesaj yönetimi
  canAccessAnalytics: boolean,    // İstatistik erişimi
  canEditSystem: boolean          // Sistem ayarları
}
```

---

## 👥 KULLANICI YÖNETIMI

### Admin'in Yapabileceği İşlemler

#### 1. Tüm Kullanıcıları Görüntüle
```javascript
// GET /api/users?page=1&limit=10
Tüm kullanıcıları pagination ile listele
```

**Dönen Veriler:**
- Kullanıcı ID'si
- Email
- İsim
- Rol (user/admin)
- Profil bilgileri
- Son giriş tarihi
- Giriş sayısı
- Durum (aktif/pasif)

#### 2. Belirli Bir Kullanıcıyı İncele
```javascript
// GET /api/users/69f0ae1a1a6cffb98e66c3a7
Tam kullanıcı detaylarını görmek
```

**Görebileceği Bilgiler:**
- Tüm profil verileri
- Hesap durumu
- Ayarları
- İstatistikleri
- Son giriş tarihi ve sayısı

#### 3. Kullanıcıyı Düzenle
```javascript
// PUT /api/users/69f0ae1a1a6cffb98e66c3a7
{
  name: "Yeni İsim",
  role: "admin",                    // user → admin yap
  isActive: true                    // Hesabı aç/kapat
}
```

#### 4. Kullanıcıyı Sil
```javascript
// DELETE /api/users/69f0ae1a1a6cffb98e66c3a7
Veritabanından tamamen siler
```

#### 5. Admin Yetkileri Verme/Alma
```javascript
// PUT /api/users/69f0ae1a1a6cffb98e66c3a7/admin-privileges
{
  canModerateUsers: true,
  canDeletePosts: true,
  canManageMessages: true,
  canAccessAnalytics: true,
  canEditSystem: true
}
```

**Seçici Yetki Verme (Örnek):**
```javascript
{
  canModerateUsers: true,           // Bu yetkiyi ver
  canManageMessages: true,          // Bu yetkiyi ver
  canDeletePosts: false,            // Bu yetkiyi verme
  canAccessAnalytics: true,         // Bu yetkiyi ver
  canEditSystem: false              // Bu yetkiyi verme
}
```

---

## 💬 MESAJ YÖNETIMI

### Admin'in Yapabileceği İşlemler

#### 1. Tüm Mesajları Listele
```javascript
// GET /api/messages?page=1&limit=10&status=new&priority=high
Filtrelenmiş mesajları görüntüle
```

**Filtre Seçenekleri:**
- `status`: "new", "read", "replied", "archived"
- `priority`: "low", "medium", "high"

#### 2. Mesaj Detayını Görmek
```javascript
// GET /api/messages/69f0ae1a1a6cffb98e66c3b7
Belirli bir mesajı görüntüle ve otomatik "read" olarak işaretle
```

**Görebileceği Bilgiler:**
- Gönderenin ismi, email'i
- Konu ve mesaj metni
- Gönderilme tarihi
- Mevcut durum
- Etiketler ve öncelik
- Eğer cevaplanmışsa: cevap, cevap veren ve tarih

#### 3. Mesaja Cevap Verme
```javascript
// POST /api/messages/69f0ae1a1a6cffb98e66c3b7/reply
{
  reply: "Teşekkür ederiz! Mesajınızı inceleyip size geri döneceğiz."
}
```

**Otomatik Olarak:**
- Mesajın durumu "replied" olur
- Cevap vereni (admin'in ID'si) kaydeder
- Cevap tarihi kaydeder

#### 4. Mesaj Durumunu Değiştir
```javascript
// PUT /api/messages/69f0ae1a1a6cffb98e66c3b7/status
{
  status: "archived",
  priority: "low"
}
```

**Durum Değerleri:**
- `new` - Yeni, okunmamış
- `read` - Okunmuş
- `replied` - Cevaplanmış
- `archived` - Arşivlemiş

#### 5. Mesaj Silme
```javascript
// DELETE /api/messages/69f0ae1a1a6cffb98e66c3b7
Mesajı tamamen veritabanından siler
```

#### 6. Mesaj İstatistikleri
```javascript
// GET /api/messages/stats/overview
Mesaj istatistiklerini görmek
```

**Alacağı İstatistikler:**
```json
{
  "stats": {
    "total": 4,              // Toplam mesaj
    "newMessages": 2,        // Okunmamış mesajlar
    "replied": 1,            // Cevaplanmış mesajlar
    "archived": 1,           // Arşivlenmiş mesajlar
    "byPriority": [
      { "_id": "high", "count": 2 },
      { "_id": "medium", "count": 1 },
      { "_id": "low", "count": 1 }
    ]
  }
}
```

---

## 📊 İSTATİSTİKLER

### Admin'in Görebileceği Veriler

#### Kullanıcı İstatistikleri
```
✅ Toplam kullanıcı sayısı
✅ Admin sayısı
✅ Normal kullanıcı sayısı
✅ Aktif/pasif hesap sayısı
✅ Doğrulanan/doğrulanmayan hesap sayısı
✅ Her kullanıcının giriş sayısı
✅ Her kullanıcının son giriş tarihi
✅ Her kullanıcının yazdığı yazı sayısı
```

#### Mesaj İstatistikleri
```
✅ Toplam mesaj sayısı
✅ Yeni mesaj sayısı
✅ Cevaplanmış mesaj sayısı
✅ Arşivlenmiş mesaj sayısı
✅ Öncelik seviyesine göre mesaj sayısı
✅ Etiketlere göre mesaj sayısı
✅ Gönderici email'e göre mesaj sayısı
```

---

## 📦 MONGODB SCHEMA

### Users Collection

```javascript
{
  _id: ObjectId,
  
  // Temel Bilgiler
  email: String,                      // unique, indexed
  password: String,                   // bcrypt hash
  name: String,
  role: String,                       // "user" | "admin" (indexed)
  
  // Profil
  profile: {
    avatar: String,
    bio: String,
    phone: String,
    location: String
  },
  
  // Ayarlar
  settings: {
    emailNotifications: Boolean,
    darkMode: Boolean,
    twoFactorAuth: Boolean
  },
  
  // İstatistikler (Admin'in Görebileceği)
  stats: {
    lastLogin: Date,                  // Son giriş tarihi
    loginCount: Number,               // Toplam giriş sayısı
    createdPostCount: Number          // Yazı sayısı
  },
  
  // Durum
  status: {
    isActive: Boolean,                // Hesap aktif mi?
    isVerified: Boolean,              // Email doğrulanmış mı?
    verificationToken: String
  },
  
  // *** ADMIN'E EKLENEBILECEK ALANLAR ***
  adminPrivileges: {
    canModerateUsers: Boolean,        // Kullanıcı yönetimi
    canDeletePosts: Boolean,          // Yazı silme
    canManageMessages: Boolean,       // Mesaj yönetimi
    canAccessAnalytics: Boolean,      // İstatistik erişimi
    canEditSystem: Boolean            // Sistem ayarları
  },
  
  createdAt: Date,                    // Kayıt tarihi (indexed)
  updatedAt: Date
}
```

### Messages Collection

```javascript
{
  _id: ObjectId,
  
  // Mesaj Bilgileri
  name: String,                       // Gönderenin adı
  email: String,                      // Gönderenin email'i (indexed)
  subject: String,
  message: String,
  
  // Durum (Admin'in Yönetebileceği)
  status: String,                     // "new" | "read" | "replied" | "archived"
  priority: String,                   // "low" | "medium" | "high" (indexed)
  
  // Cevap Bilgileri (Admin Tarafından Doldurulur)
  reply: {
    text: String,                     // Cevap metni
    repliedBy: ObjectId,              // Admin'in ID'si
    repliedAt: Date                   // Cevap tarihi
  },
  
  // Ek Bilgiler
  attachments: [String],              // Dosya URL'leri
  tags: [String],                     // Etiketler
  
  createdAt: Date,                    // Gönderim tarihi (indexed)
  updatedAt: Date
}
```

---

## 🔗 API ENDPOINT ÖRNEKLERİ

### Kullanıcı Yönetimi

```bash
# Tüm kullanıcıları listele
curl -X GET http://localhost:5000/api/users \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Kullanıcı detayı
curl -X GET http://localhost:5000/api/users/69f0ae1a1a6cffb98e66c3a7 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Kullanıcıyı düzenle (admin yap)
curl -X PUT http://localhost:5000/api/users/69f0ae1a1a6cffb98e66c3b3 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "Mehmet Kaya",
    "role": "admin"
  }'

# Admin yetkileri ver
curl -X PUT http://localhost:5000/api/users/69f0ae1a1a6cffb98e66c3b3/admin-privileges \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "canModerateUsers": true,
    "canDeletePosts": true,
    "canManageMessages": true,
    "canAccessAnalytics": true,
    "canEditSystem": true
  }'

# Kullanıcı sil
curl -X DELETE http://localhost:5000/api/users/69f0ae1a1a6cffb98e66c3a7 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Mesaj Yönetimi

```bash
# Mesajları listele (yeni mesajlar)
curl -X GET 'http://localhost:5000/api/messages?status=new&priority=high' \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Mesaj detayı
curl -X GET http://localhost:5000/api/messages/69f0ae1a1a6cffb98e66c3b7 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Mesaja cevap ver
curl -X POST http://localhost:5000/api/messages/69f0ae1a1a6cffb98e66c3b7/reply \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "reply": "Teşekkür ederiz! Mesajınızı inceleyip size geri döneceğiz."
  }'

# Mesaj durumunu güncelle
curl -X PUT http://localhost:5000/api/messages/69f0ae1a1a6cffb98e66c3b7/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "status": "archived",
    "priority": "low"
  }'

# İstatistikleri al
curl -X GET http://localhost:5000/api/messages/stats/overview \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## ✨ ADMIN'E EKLENEBİLECEK YENİ ÖZELLİKLER

### Gelecek Sürümlerde Eklenebilecek:

```javascript
// 1. Sistem Ayarları
adminSettings: {
  siteTitle: String,
  siteDescription: String,
  maintenanceMode: Boolean,
  registrationOpen: Boolean,
  maxUsersAllowed: Number
}

// 2. İçerik Yönetimi
blogPosts: {
  canCreatePost: Boolean,
  canEditOwnPost: Boolean,
  canEditAllPosts: Boolean,
  canDeleteOwnPost: Boolean,
  canDeleteAllPosts: Boolean,
  canPublishPost: Boolean
}

// 3. Gelişmiş İstatistikler
analytics: {
  viewByDate: Array,
  viewByCountry: Array,
  topPosts: Array,
  userGrowth: Array
}

// 4. İçerik Sansürü
moderation: {
  canBanUser: Boolean,
  canMuteUser: Boolean,
  canEditUserContent: Boolean,
  canRemoveComments: Boolean
}

// 5. Sistem Yönetimi
systemManagement: {
  canBackupDatabase: Boolean,
  canRestoreDatabase: Boolean,
  canViewLogs: Boolean,
  canClearCache: Boolean,
  canUpdateSystem: Boolean
}
```

---

## 🎯 ADMIN YAZARKEN HATIRLANACAK NOKTALAR

### Login İşlemi
```javascript
// Admin giriş yaptığında
POST /api/auth/login
{
  email: "admin@blog.com",
  password: "123456"
}

// Response'da JWT token gelir
{
  accessToken: "JWT_TOKEN_HERE",
  refreshToken: "REFRESH_TOKEN",
  user: {
    role: "admin",
    adminPrivileges: { ... }
  }
}
```

### Token Kullanımı
```javascript
// Her request'te Authorization header'ına ekle
headers: {
  "Authorization": "Bearer JWT_TOKEN_HERE",
  "Content-Type": "application/json"
}
```

### Admin Kontrolü
```javascript
// Backend'de her admin endpoint'inde kontrol
if (req.userRole !== 'admin') {
  return res.status(403).json({
    error: 'Yetkisiz erişim. Admin yetkilendirmesi gereklidir.'
  });
}

// Seçici yetkilendirmeler
if (!req.user.adminPrivileges.canModerateUsers) {
  return res.status(403).json({
    error: 'Bu işlem için yetkiniz yok.'
  });
}
```

---

## 📝 ÖRNEK: ADMIN DASHBOARD VERILERI

```javascript
// Dashboard'da gösterilecek veriler
{
  users: {
    total: 4,
    admins: 1,
    users: 3,
    active: 4,
    inactive: 0,
    verified: 3,
    unverified: 1
  },
  
  messages: {
    total: 4,
    new: 2,
    read: 1,
    replied: 1,
    archived: 0,
    byPriority: {
      high: 2,
      medium: 1,
      low: 1
    }
  },
  
  recentLogins: [
    { user: "Fatma Demir", time: "28 Nisan 2026 15:47:59" },
    { user: "Ahmet Yılmaz", time: "28 Nisan 2026 14:30:00" }
  ],
  
  recentMessages: [
    { subject: "Blog hakkında soru", status: "new" },
    { subject: "İşbirliği talebi", status: "new" }
  ]
}
```

---

**✅ ADMIN SİSTEMİ TAMAMEN HAZIR!**

Admin Hesabı: admin@blog.com / 123456

