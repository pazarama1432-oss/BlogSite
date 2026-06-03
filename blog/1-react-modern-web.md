# React ile Modern Web Uygulamaları Geliştirmek

React, modern web uygulamaları geliştirmek için en popüler JavaScript kütüphanelerinden biri. Bileşen tabanlı yapısı sayesinde kodunuzu daha organize ve yeniden kullanılabilir hale getiriyor.

## Neden React?

React'in popülerliğinin başlıca sebepleri:

- Virtual DOM sayesinde yüksek performans
- Bileşen tabanlı mimari
- Geniş topluluk desteği
- Zengin ekosistem ve kütüphane desteği

## Başlarken

React ile başlamak için öncelikle Node.js ve npm kurulu olmalı. Ardından:

```bash
npx create-react-app my-app
cd my-app
npm start
```

## Hooks ile State Yönetimi

React Hooks, fonksiyonel bileşenlerde state kullanmamızı sağlar:

```javascript
import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

## Önemli Hooks'lar

### useState
State değerlerini yönetir.

### useEffect
Yan etkiler ve lifecycle yönetimi için kullanılır.

```javascript
useEffect(() => {
  // Bileşen mount edildiğinde çalışır
  return () => {
    // Cleanup işlemleri
  };
}, []); // dependency array
```

### useContext
Global state'e erişim sağlar.

## Best Practices

- Prop drilling'ten kaçınmak için Context API'yi kullanın
- Reusable components yazın
- Custom hooks'larla mantığı ayırın
- Performans için useMemo ve useCallback'i öğrenin

## Sonuç

React, modern web geliştirmede vazgeçilmez bir araç haline geldi. Öğrenme eğrisi biraz dik olsa da, kazandırdıkları çok fazla!
