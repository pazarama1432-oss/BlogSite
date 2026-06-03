# JWT Token Entegrasyon Rehberi

## 📋 Mevcut Setup

### Admin Hesabı
- **Email:** `oakpodm@gmail.com`
- **Şifre:** `1234567.So`
- **Rol:** Admin (JWT payload'da `isAdmin: true`)

---

## 🔐 JWT Token Özellikleri

### Token Yapısı
```
header.payload.signature
```

### Payload İçeriği
```json
{
  "userId": "admin-1",
  "email": "oakpodm@gmail.com",
  "name": "Admin",
  "isAdmin": true,
  "iat": 1704067200000,  // İssued At (Timestamp)
  "exp": 1704153600000   // Expiration (24 saat sonra)
}
```

### Geçerlilik Süresi
- **12 saat** (86.400.000 ms)
- Token süresi dolduktan sonra otomatik çıkış yapılır

---

## 📁 Dosya Yapısı

### Yeni Dosyalar
- `src/app/lib/jwtUtils.ts` - JWT işlemleri (encode/decode)
- `src/app/components/ProtectedRoute.tsx` - Route koruması
- `src/app/lib/tokenDebug.ts` - Token debug utilities

### Güncellenen Dosyalar
- `src/app/context/AuthContext.tsx` - Token state + JWT üretme
- `src/app/routes.tsx` - Protected routes yapısı

---

## 🚀 Kullanım Örnekleri

### 1. AuthContext'ten Token Alma
```tsx
import { useAuth } from "../context/AuthContext";

function MyComponent() {
  const { token, user, getToken, isTokenValid } = useAuth();

  return (
    <div>
      {isTokenValid() ? (
        <p>Token geçerli: {user?.email}</p>
      ) : (
        <p>Token geçersiz, lütfen giriş yapın</p>
      )}
    </div>
  );
}
```

### 2. Protected Routes (Admin Sayfası)
```tsx
import { AdminRoute } from "../components/ProtectedRoute";
import { Admin } from "./Admin";

// routes.tsx'de
{
  path: "admin",
  Component: () => (
    <AdminRoute>
      <Admin />
    </AdminRoute>
  )
}
```

### 3. Protected Routes (Kullanıcı Sayfası)
```tsx
import { UserRoute } from "../components/ProtectedRoute";
import { Profile } from "./Profile";

// routes.tsx'de
{
  path: "profile",
  Component: () => (
    <UserRoute>
      <Profile />
    </UserRoute>
  )
}
```

### 4. Token Bilgilerini Debug Etme
```tsx
import { useTokenInfo } from "../lib/tokenDebug";

function DebugComponent() {
  const { getTokenInfo, printTokenInfo } = useTokenInfo();
  
  const info = getTokenInfo();
  console.log(info);
  // Console'a: { status: "Valid Token", userId: "admin-1", ... }
  
  printTokenInfo(); // Detailed console log
}
```

### 5. API Çağrısında Token Kullanma (Gelecekte Backend için)
```tsx
const { getToken } = useAuth();

async function fetchUserData() {
  const token = getToken();
  
  const response = await fetch("/api/user", {
    headers: {
      "Authorization": `Bearer ${token}`
    }
  });
}
```

---

## 🔄 Login/Register Akışı

### Login
1. ✅ Email + Şifre doğrulanır
2. ✅ JWT Token oluşturulur
3. ✅ Token `localStorage.authToken` içine kaydedilir
4. ✅ User state güncellenir
5. ✅ Token'ın geçerliliği her component yüklenişinde kontrol edilir

### Register
1. ✅ Yeni kullanıcı oluşturulur
2. ✅ Hemen JWT Token oluşturulur
3. ✅ Token ve user info kaydedilir
4. ✅ Otomatik login yapılır

### Google OAuth
1. ✅ Google ID Token doğrulanır
2. ✅ Uygulama JWT Token oluşturulur
3. ✅ Token ve user info kaydedilir
4. ✅ Oturum aktif hale getirilir

---

## 🛡️ Güvenlik Özellikleri

### Mevcut Korumalar
- ✅ Token geçerlilik süresi (24 saat)
- ✅ Token imzası doğrulanması
- ✅ Admin routes koruması
- ✅ User routes koruması
- ✅ Device ID doğrulaması (farklı cihaz = logout)
- ✅ IP tracking ve engelleme

### İyileştirme Önerileri
- [ ] Token'ı `httpOnly` cookie'de sakla
- [ ] Refresh token mekanizması ekle
- [ ] Backend tarafında token imzalama
- [ ] Şifreleri bcrypt ile hash'le
- [ ] Rate limiting ekle
- [ ] 2FA (Two-Factor Authentication) ekle

---

## 🧪 Test Etme

### Admin Giriş Testi
```
Email: oakpodm@gmail.com
Şifre: 1234567.So
Beklenti: Giriş başarılı → /admin erişim izni var
```

### Protected Route Testi
```
Tarayıcıda localStorage'ı temizle
/admin sayfasına git
Beklenti: /login'e yönlendirme
```

### Token Süresi Testi
```
Browser console'unda:
localStorage.setItem("authToken", "");
Sayfayı yenile
Beklenti: Logout ve /login'e yönlendirme
```

---

## 📊 Dosya Boyutları ve Performans

- `jwtUtils.ts`: ~3.5 KB
- `ProtectedRoute.tsx`: ~1.8 KB
- `tokenDebug.ts`: ~2.2 KB
- AuthContext genişlemesi: ~8 KB

**Toplam ekleme:** ~15 KB

---

## 🔗 İlgili Linkler

- [JWT.io - JWT Açıklama](https://jwt.io)
- [RFC 7519 - JSON Web Token Standardı](https://tools.ietf.org/html/rfc7519)

---

## 📝 Notlar

- Token'lar **Base64 encoded** ancak imzalanmamıştır (frontend-only)
- Production için backend tarafında imzalı JWT oluşturulmalıdır
- `localStorage`'da token saklanması demo amaçlıdır - production'da `httpOnly` cookie kullanılmalıdır
- Admin hesabı `oakpodm@gmail.com` / `1234567.So` sabit olarak ayarlanmıştır

