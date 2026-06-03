# Responsive Tasarım İlkeleri 2026

Responsive tasarım, her cihazda kusursuz çalışan deneyimler yaratır. 2026'da mobil-first, erişilebilirlik ve hızlı yükleme öncelikli hale geldi.

## Mobil-First Yaklaşımı

Tasarıma önce mobil cihazlar için başlayın, ardından daha büyük ekranlara uyarlayın. Bu yöntem temel içerik ve performansı korur.

### Neden Mobil-First?

- Mobil kullanıcılar daha fazla
- Mobil tasarım kısıtlamalarını baştan planlamak, daha temiz kod sağlar
- Performans, mobilde daha kritikdir
- Tüm kullanıcılara erişilebilir, sade bir deneyim sunulur

## Viewport Meta Tag

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
```

Bu tag, tarayıcıya sayfanın cihaz genişliğine uyması gerektiğini söyler.

## Media Queries

### Temel Syntax

```css
@media (condition) {
  /* Koşul sağlandığında geçerli stiller */
}
```

### Breakpoints

```css
/* Mobil (varsayılan) */
.container {
  width: 100%;
  padding: 1rem;
}

/* Tablet ve üzeri */
@media (min-width: 768px) {
  .container {
    width: 750px;
    padding: 2rem;
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .container {
    width: 960px;
  }
}

/* Büyük desktop */
@media (min-width: 1280px) {
  .container {
    width: 1200px;
  }
}
```

### Tailwind CSS Breakpoints

Tailwind'in varsayılan breakpoints'leri:

- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px
- `2xl`: 1536px

```html
<!-- Mobilde gizli, md'den başlayarak görünür -->
<div class="hidden md:block">Desktop only</div>

<!-- Mobilde 1 sütun, md'de 2, lg'de 3 sütun -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  <!-- Kart içeriği -->
</div>
```

## Örnek Grid Düzeni

### CSS Grid

```css
.grid {
  display: grid;
  gap: 1.5rem;
  grid-template-columns: 1fr;
}

@media (min-width: 768px) {
  .grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (min-width: 1024px) {
  .grid {
    grid-template-columns: 1fr 1fr 1fr;
  }
}
```

### Tailwind ile Aynı Efekt

```html
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  <div>Kart 1</div>
  <div>Kart 2</div>
  <div>Kart 3</div>
</div>
```

## Responsive Görseller

### Max-Width Tekniği

```css
img {
  max-width: 100%;
  height: auto;
}
```

### Resim Setleri (srcset)

```html
<img 
  src="image-small.jpg"
  srcset="
    image-small.jpg 480w,
    image-medium.jpg 1024w,
    image-large.jpg 1920w
  "
  alt="Açıklayıcı metin"
/>
```

### Picture Element

```html
<picture>
  <source media="(min-width: 1024px)" srcset="large.jpg" />
  <source media="(min-width: 768px)" srcset="medium.jpg" />
  <img src="small.jpg" alt="Açıklayıcı metin" />
</picture>
```

## Typography

### Responsive Font Boyutları

```css
h1 {
  font-size: 1.5rem;
  line-height: 1.2;
}

@media (min-width: 768px) {
  h1 {
    font-size: 2rem;
  }
}

@media (min-width: 1024px) {
  h1 {
    font-size: 2.5rem;
  }
}
```

### Fluid Typography

```css
h1 {
  font-size: clamp(1.5rem, 5vw, 3rem);
}

/* 
  - Minimum: 1.5rem
  - Preferred: 5% of viewport width
  - Maximum: 3rem
*/
```

## Touch-Friendly Design

### Tıklanabilir Alan Boyutları

```css
/* En az 48px x 48px */
button {
  padding: 0.75rem 1rem;
  min-height: 48px;
}

a {
  padding: 0.5rem;
}
```

### Touch Taplama Cevabı

```css
button {
  -webkit-tap-highlight-color: transparent;
  transition: background-color 0.2s;
}

button:active {
  background-color: rgba(0, 0, 0, 0.1);
}
```

## Performans

### Critical Rendering Path

1. **HTML parse et**
2. **CSS parse et ve render tree oluştur**
3. **Layout (reflow)**
4. **Paint (repaint)**
5. **Composite**

### Hızlı Yükleme İçin

```html
<!-- Kritik CSS'i satır içine al -->
<style>
  body { margin: 0; }
  .header { background: #000; }
</style>

<!-- CSS dosyalarını async/defer ile yükle -->
<link rel="stylesheet" href="styles.css" />

<!-- JavaScript'i async veya defer ile yükle -->
<script src="app.js" async></script>

<!-- Fontları preload et -->
<link rel="preload" href="font.woff2" as="font" type="font/woff2" crossorigin />
```

## Accessibility

### Semantik HTML

```html
<!-- Kötü -->
<div onclick="goHome()">Home</div>

<!-- İyi -->
<button onclick="goHome()">Home</button>
<!-- Ya da -->
<a href="/">Home</a>
```

### Kontrol Edebilirlik

```html
<!-- Form giriş alanları etiketlenmelidir -->
<label for="email">Email Adresi:</label>
<input id="email" type="email" />

<!-- Formda zorunlu alanları işaretleyin -->
<label for="name">
  Ad Soyad:
  <span aria-label="zorunlu">*</span>
</label>
<input id="name" type="text" required />
```

## Responsive Checklist

- [ ] Viewport meta tag kurulumu
- [ ] Mobile tasarım (öncelikli)
- [ ] Tablet tasarımı
- [ ] Desktop tasarımı
- [ ] Görselleri optimize et
- [ ] Font boyutlarını test et
- [ ] Touch alanlarının boyutu yeterli
- [ ] Landscape modu da test et
- [ ] Performans test et (PageSpeed Insights)
- [ ] Erişilebilirlik kontrolü (WCAG 2.1)

## Test Araçları

- **Chrome DevTools** - Responsive Design Mode
- **Firefox DevTools** - Responsive Design Mode
- **BrowserStack** - Gerçek cihazlarda test
- **Google PageSpeed Insights** - Performans analizi
- **Lighthouse** - Web kalitesi raporu

## Sonuç

Responsive tasarım artık isteğe bağlı değil, zorunludur. Her cihazda kesintisiz bir deneyim sağlamak, modern web tasarımının temel ilkesidir. Mobil-first yaklaşımıyla başlayın, performansı göz önünde tutun ve her zaman testler yapın.
