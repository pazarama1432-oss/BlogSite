# API Entegrasyonu: REST vs GraphQL

API entegrasyonu, modern web uygulamalarının temelini oluşturur. REST ve GraphQL arasındaki seçim, projenin ihtiyaçlarına göre yapılmalıdır.

## REST API Nedir?

REST (Representational State Transfer), kaynak temelli bir mimaridir ve HTTP metodlarını kullanır.

### Temel Konseptler

- **Kaynaklar**: `/api/posts`, `/api/users`, `/api/comments`
- **HTTP Metodları**: GET, POST, PUT, DELETE, PATCH
- **Status Kodları**: 200, 201, 400, 404, 500 vb.

### REST Örneği

```http
GET /api/posts                    - Tüm yazıları al
GET /api/posts/1                  - ID'si 1 olan yazıyı al
POST /api/posts                   - Yeni yazı oluştur
PUT /api/posts/1                  - ID'si 1 olan yazıyı güncelle
DELETE /api/posts/1               - ID'si 1 olan yazıyı sil
PATCH /api/posts/1                - ID'si 1 olan yazıyı kısmen güncelle
```

### REST İçin JavaScript Örneği

```javascript
// Yazı listesini al
fetch('/api/posts')
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error(error));

// Yeni yazı oluştur
fetch('/api/posts', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    title: 'Yeni Yazı',
    content: 'İçerik',
    author: 'Özgür'
  })
})
  .then(response => response.json())
  .then(data => console.log('Oluşturuldu:', data));
```

## GraphQL Nedir?

GraphQL, tek bir endpoint üzerinden esnek sorgu yapar. İstemci sadece ihtiyacı olan veriyi alır.

### Temel Konseptler

- **Tek Endpoint**: Genelde `/graphql`
- **Sorgu Dili**: Türü belirlenmiş sorgu dili
- **Schema**: Tüm olası veri yapılarını tanımlar

### GraphQL Örneği

```graphql
{
  posts {
    id
    title
    excerpt
    author {
      name
      email
    }
    comments {
      content
      author {
        name
      }
    }
  }
}
```

### GraphQL JavaScript Örneği

```javascript
const query = `
  query GetPosts {
    posts {
      id
      title
      excerpt
      author {
        name
      }
    }
  }
`;

fetch('/graphql', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ query })
})
  .then(response => response.json())
  .then(data => console.log(data));
```

## REST vs GraphQL: Karşılaştırma

| Özellik | REST | GraphQL |
|---------|------|---------|
| **Veri Alma** | Statik endpoint | Dinamik sorgu |
| **Overfetching** | Evet, mümkün | Yoktur |
| **Underfetching** | Sık, birden fazla istek | Yoktur |
| **Versiyonlama** | Gereklidir (`/v1/`, `/v2/`) | Gerekmez |
| **Öğrenme Eğrisi** | Kolay | Orta |
| **Caching** | HTTP caching | Daha karmaşık |
| **Hata Yönetimi** | HTTP status kodları | GraphQL error response |

## Overfetching Sorunu

### REST ile Overfetching

```http
GET /api/posts/1

// Response (Gereksiz veriler de gelebilir)
{
  "id": 1,
  "title": "Başlık",
  "content": "Uzun içerik...",
  "author": {
    "id": 1,
    "name": "Özgür",
    "email": "ozgur@example.com",
    "phone": "123456789",
    "address": "..."
  },
  "comments": [...],
  "views": 1000
}
```

### GraphQL ile Kesin Veri

```graphql
query GetPostTitle {
  post(id: 1) {
    title
    author {
      name
    }
  }
}

// Response (Sadece ihtiyacı olan veri)
{
  "post": {
    "title": "Başlık",
    "author": {
      "name": "Özgür"
    }
  }
}
```

## Hangi Durumda Hangisi Kullanılmalı?

### REST Tercih Edin:

- **Basit CRUD projeleri** - Kütüphane, e-ticaret ürünleri
- **Stateless operasyonlar** - Özel gücü gerekmez
- **Caching önemli** - CDN benzeri hizmetler
- **Uzak ekipler** - REST daha tanıdık
- **İlk prototip** - Hızlı geliştirme

### GraphQL Tercih Edin:

- **Karmaşık veri ilişkileri** - Çok sayıda nested resource
- **Mobil uygulamalar** - Veri tasarrufu önemli
- **Dinamik UI gereksinimler** - İstemci veri ihtiyacına göre sorgu yapar
- **Gerçek zamanlı veriler** - Subscriptions ile
- **Geniş ekosistem** - Apollo, Relay gibi araçlar

## Uygulamada Dikkat Edilmesi Gerekenler

### REST İçin:

```javascript
// ✓ Doğru Status Kodları Kullanın
// 200: OK
// 201: Created
// 400: Bad Request
// 404: Not Found
// 500: Server Error

// ✓ Versiyonlama
// /api/v1/posts
// /api/v2/posts

// ✓ Uygun HTTP Metodları
// GET: Güvenli, veri dönmez
// POST: Yeni kaynak, 201 dönmeli
// PUT: Tamamen güncelle
// PATCH: Kısmen güncelle
```

### GraphQL İçin:

```graphql
# ✓ Sorgu Karmaşıklığını Sınırlayın
query {
  user(id: 1) {
    posts {
      comments {
        author {
          posts {  # Çok derin, sorguları sınırlayın!
            comments {
              # ...
            }
          }
        }
      }
    }
  }
}

# ✓ Batching için DataLoader kullanın
# ✓ Kimlik doğrulama her sorguda kontrol edin
# ✓ Rate limiting uygulayın
```

### Her İkisi İçin:

- **Güvenlik** - Kimlik doğrulama ve yetkilendirme
- **API Dokümantasyonu** - Açık ve güncel tutun
- **Rate Limiting** - Kötüye kullanımı önleyin
- **Logging ve Monitoring** - Hataları izleyin
- **Versiyonlama** - Backward compatibility

## Best Practices

### Authentication

```javascript
// Token tabanlı kimlik doğrulama
const token = localStorage.getItem('authToken');

fetch('/api/posts', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

### Error Handling

```javascript
// REST
fetch('/api/posts')
  .then(async (response) => {
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message);
    }
    return response.json();
  })
  .catch(error => console.error('API Error:', error));

// GraphQL
fetch('/graphql', {
  method: 'POST',
  body: JSON.stringify({ query })
})
  .then(response => response.json())
  .then(data => {
    if (data.errors) {
      console.error('GraphQL Error:', data.errors);
    } else {
      console.log('Data:', data.data);
    }
  });
```

## Araçlar ve Kaynaklar

- **REST Testing**: Postman, Insomnia, REST Client (VS Code)
- **GraphQL Testing**: GraphQL Playground, Apollo Studio
- **API Dokümantasyonu**: Swagger/OpenAPI, GraphQL Schema

## Sonuç

REST ve GraphQL her ikisi de güçlü araçlardır. Projenizin boyutu, veri yapısı ve ekip ihtiyaçları karar verirken en önemli faktörlerdir. Çoğu zaman, ikisinin kombinasyonu en iyi çözümdür.
