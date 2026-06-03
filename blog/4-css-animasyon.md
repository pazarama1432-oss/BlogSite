# CSS Animasyonları ile Etkileşimli Tasarımlar

CSS animasyonları, kullanıcı arayüzlerini canlandırmanın en etkili yollarından biridir. Doğru kullanıldığında sayfalarınız daha akıcı, modern ve etkileşimli hissedilir.

## Transitions vs Keyframes

- **`transition`**: Bir durum değişikliğinde stil geçişlerini yumuşatır
- **`@keyframes`**: Karmaşık ve sürekli animasyonlar için kullanılır

### Basit Transition Örneği

```css
button {
  background-color: #3b82f6;
  color: white;
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 0.375rem;
  cursor: pointer;
  
  /* Smooth geçiş */
  transition: transform 0.25s ease, background-color 0.25s ease;
}

button:hover {
  transform: translateY(-2px);
  background-color: #2563eb;
}
```

### Animasyon ile Hareket Kazandırma

```css
@keyframes float {
  0% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-12px);
  }
  100% {
    transform: translateY(0);
  }
}

.hero-image {
  animation: float 6s ease-in-out infinite;
}
```

## Transition Özellikleri

```css
.element {
  /* Hangi özellikler animasyonlanacak */
  transition-property: transform, opacity;
  
  /* Ne kadar sürede */
  transition-duration: 0.3s;
  
  /* Hangi timing function */
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  
  /* Ne kadar sonra başlayacak */
  transition-delay: 0.1s;
}

/* Kısa yazım */
.element {
  transition: transform 0.3s ease 0.1s, opacity 0.3s ease 0.1s;
}
```

## Timing Functions

- `linear`: Sabit hız
- `ease`: Yavaş başlayan, hızlanan, yavaşlayan
- `ease-in`: Yavaş başlar, hızlanır
- `ease-out`: Hızlı başlar, yavaşlar
- `ease-in-out`: Yavaş başlar, hızlanır, yavaşlar
- `cubic-bezier()`: Özel bir fonksiyon tanımlama

## Kullanıcı Etkileşimini Artırma

### Buton Hoveri

```css
.button {
  position: relative;
  transition: all 0.3s ease;
}

.button:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
}

.button:active {
  transform: translateY(0);
}
```

### Kart Animasyonu

```css
.card {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.card:hover {
  transform: translateY(-8px);
  box-shadow: 0 20px 25px rgba(0, 0, 0, 0.15);
}
```

### Scroll Tetiklemeli Animasyon

```css
@keyframes slideInFromLeft {
  from {
    opacity: 0;
    transform: translateX(-50px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.section {
  animation: slideInFromLeft 0.6s ease forwards;
}
```

## Performans İpuçları

### Donanım Hızlandırmasını Kullan

Şu özellikler donanım hızlandırması kullanır:
- `transform`
- `opacity`

```css
/* Hızlı ✓ */
.element {
  transition: transform 0.3s ease;
}
.element:hover {
  transform: scale(1.1);
}

/* Yavaş ✗ */
.element {
  transition: width 0.3s ease;
}
.element:hover {
  width: 120%;
}
```

### Mobil Optimizasyon

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

@media (max-width: 768px) {
  /* Mobilde daha basit animasyonlar */
  .element {
    transition: opacity 0.2s ease;
  }
}
```

## Advanced Örnekler

### Loading Spinner

```css
@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.spinner {
  border: 4px solid rgba(0, 0, 0, 0.1);
  border-top: 4px solid #3b82f6;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
}
```

### Pulse Efekti

```css
@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
```

## Araçlar ve Kaynaklar

- [Cubic Bezier](https://cubic-bezier.com/)
- [Animate.css](https://animate.style/)
- [Framer Motion](https://www.framer.com/motion/)

## Sonuç

Animasyonlar, tasarımınızı daha değerli kılar; ancak abartmadan, net bir kullanıcı deneyimi sağlamak için sade ve akıcı kalmaları gerekir. Performansı göz önünde tutun ve her zaman testler yapın.
