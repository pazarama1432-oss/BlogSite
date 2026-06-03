# TypeScript ile Tip Güvenli Kodlama

TypeScript, JavaScript uygulamalarını daha güvenli ve sürdürülebilir hale getirir. Tip sistemi, hata bulmayı erken aşamada sağlar ve kod bakımı sırasında güven verir.

## Neden TypeScript?

- **Statik tip denetimi** sayesinde runtime hatalarını azaltır
- **Otomatik tamamlama** ve daha iyi IDE desteği sunar
- **Büyük projelerde refaktörleme** işlemlerini kolaylaştırır
- **Ekip içi iletişimi** güçlendirir
- **Self-documenting kod** yazmanızı sağlar

## Temel TypeScript Kavramları

### Tip Bildirimleri

```typescript
const username: string = "ozgur";
const isActive: boolean = true;
const age: number = 25;
const items: string[] = ["item1", "item2"];
const tuple: [string, number] = ["hello", 42];
const nullable: string | null = null;
```

### Arayüzler (Interface)

```typescript
interface User {
  id: number;
  name: string;
  email?: string;  // Opsiyonel
  readonly role: string;
  greet(): string;
}

const user: User = {
  id: 1,
  name: "Özgür",
  email: "ozgur@example.com",
  role: "admin",
  greet() {
    return `Merhaba, ben ${this.name}!`;
  }
};
```

### Tür Takma Adları (Type Aliases)

```typescript
type Status = "pending" | "completed" | "failed";
type ID = string | number;
type User = {
  id: ID;
  name: string;
  status: Status;
};
```

### Tip Birleşimleri ve Kesişimleri

```typescript
type Success = { status: "ok"; data: string };
type Failure = { status: "error"; message: string };
type Response = Success | Failure;  // Union

type Admin = { isAdmin: true };
type User = { name: string };
type AdminUser = Admin & User;  // Intersection
```

### Generics

```typescript
function getFirstItem<T>(arr: T[]): T | undefined {
  return arr[0];
}

interface Container<T> {
  value: T;
  getValue(): T;
}

const numberContainer: Container<number> = {
  value: 42,
  getValue() { return this.value; }
};
```

## En İyi Uygulamalar

1. **`strict` modunu açın**
   ```json
   {
     "compilerOptions": {
       "strict": true
     }
   }
   ```

2. **`any` kullanımını sınırlayın** - `unknown` tercih edin
   ```typescript
   // Kötü
   function process(data: any) {
     return data.value; // Runtime hatası riski
   }

   // İyi
   function process(data: unknown) {
     if (typeof data === 'object' && data !== null && 'value' in data) {
       return (data as any).value;
     }
   }
   ```

3. **Fonksiyonlar için dönüş tipi belirleyin**
   ```typescript
   function add(a: number, b: number): number {
     return a + b;
   }
   ```

4. **API modellerini türlerle tanımlayın**
   ```typescript
   interface BlogPost {
     id: number;
     title: string;
     excerpt: string;
     content: string;
     author: User;
     publishedAt: Date;
     tags: string[];
   }
   ```

## Örnek: API İstemci Tiplemesi

```typescript
interface ApiResponse<T> {
  status: "success" | "error";
  data?: T;
  error?: string;
}

async function fetchUser(id: number): Promise<ApiResponse<User>> {
  try {
    const response = await fetch(`/api/users/${id}`);
    const data = await response.json();
    return {
      status: "success",
      data: data as User
    };
  } catch (error) {
    return {
      status: "error",
      error: (error as Error).message
    };
  }
}
```

## TypeScript ve React

```typescript
import React, { FC, ReactNode } from 'react';

interface ButtonProps {
  children: ReactNode;
  onClick: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
}

const Button: FC<ButtonProps> = ({ 
  children, 
  onClick, 
  variant = "primary", 
  disabled = false 
}) => {
  return (
    <button onClick={onClick} disabled={disabled} className={variant}>
      {children}
    </button>
  );
};
```

## Hata Ayıklama

- TypeScript hatalarını çıktıda kontrol edin: `tsc --noEmit`
- IDE'deki kırmızı squiggles'ı görmezden gelmeyin
- Tip denetimi başarısız olduğu zaman sebeplerini araştırın

## Sonuç

TypeScript, projelere disiplin kazandırır ve hata riskini azaltır. JavaScript'in esnekliğini kaybetmeden daha güçlü bir kod tabanı oluşturur. İlk başta yavaş hissedebilirsiniz, ancak uzun vadede ciddi zaman tasarrufu sağlar.
