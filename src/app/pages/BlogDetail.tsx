import { useParams, Link } from "react-router";
import { motion } from "motion/react";
import { Calendar, Clock, ArrowLeft, Share2, Heart, BookmarkPlus, Tag, Copy, Check } from "lucide-react";
import { Button } from "../components/ui/button";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { atomDark } from "react-syntax-highlighter/dist/cjs/styles/prism";
import { useState } from "react";

const blogData: Record<string, any> = {
  "1": {
    title: "React ile Modern Web Uygulamaları Geliştirmek",
    image: "https://images.unsplash.com/photo-1657812159077-90649115008c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3ZWIlMjBkZXZlbG9wbWVudCUyMGRlc2lnbnxlbnwxfHx8fDE3NzU1NTQ2ODN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "5 Nisan 2026",
    readTime: "8 dk",
    category: "Web Geliştirme",
    tags: ["React", "JavaScript", "Frontend"],
    content: `
      React, modern web uygulamaları geliştirmek için en popüler JavaScript kütüphanelerinden biri. 
      Bileşen tabanlı yapısı sayesinde kodunuzu daha organize ve yeniden kullanılabilir hale getiriyor.

      ## Neden React?

      React'in popülerliğinin başlıca sebepleri:
      - Virtual DOM sayesinde yüksek performans
      - Bileşen tabanlı mimari
      - Geniş topluluk desteği
      - Zengin ekosistem ve kütüphane desteği

      ## Başlarken

      React ile başlamak için öncelikle Node.js ve npm kurulu olmalı. Ardından:

      \`\`\`bash
      npx create-react-app my-app
      cd my-app
      npm start
      \`\`\`

      ## Hooks ile State Yönetimi

      React Hooks, fonksiyonel bileşenlerde state kullanmamızı sağlar:

      \`\`\`javascript
      import { useState } from 'react';

      function Counter() {
        const [count, setCount] = useState(0);
        return <button onClick={() => setCount(count + 1)}>{count}</button>;
      }
      \`\`\`

      ## Sonuç

      React, modern web geliştirmede vazgeçilmez bir araç haline geldi. 
      Öğrenme eğrisi biraz dik olsa da, kazandırdıkları çok fazla!
    `
  },
  "2": {
    title: "UI/UX Tasarımında Renk Psikolojisi",
    image: "https://images.unsplash.com/photo-1774649704786-298b96807db5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjcmVhdGl2ZSUyMGNvZGluZyUyMGFydHxlbnwxfHx8fDE3NzU1NTQ2ODR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "2 Nisan 2026",
    readTime: "6 dk",
    category: "Tasarım",
    tags: ["UI/UX", "Tasarım", "Renkler"],
    content: `
      Renkler, kullanıcı arayüzlerinde sadece estetik bir öğe değil, aynı zamanda kullanıcı deneyimini 
      doğrudan etkileyen güçlü bir iletişim aracıdır.

      ## Renklerin Psikolojik Etkileri

      Her rengin farklı duygular uyandırdığını biliyor muydunuz?

      - **Mavi**: Güven, profesyonellik, huzur
      - **Kırmızı**: Enerji, aciliyet, tutku
      - **Yeşil**: Doğa, büyüme, sağlık
      - **Sarı**: İyimserlik, dikkat, mutluluk
      - **Mor**: Lüks, yaratıcılık, bilgelik

      ## Renk Paletleri Oluşturmak

      İyi bir renk paleti oluştururken:
      1. Ana rengi belirleyin
      2. Tamamlayıcı renkler seçin
      3. Kontrast oranlarına dikkat edin
      4. Accessibility standartlarını gözetin

      ## Pratikte Uygulama

      Web sitenizde renkleri kullanırken:
      - CTA butonları için dikkat çekici renkler kullanın
      - Başarı mesajları için yeşil tonları tercih edin
      - Hata mesajları için kırmızı veya turuncu kullanın
      - Arka plan için nötr renkler seçin

      ## Sonuç

      Doğru renk seçimleri, kullanıcı deneyimini önemli ölçüde iyileştirir.
    `
  },
  "3": {
    title: "TypeScript ile Tip Güvenli Kodlama",
    image: "https://images.unsplash.com/photo-1607798748738-b15c40d33d57?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzb2Z0d2FyZSUyMGRldmVsb3BlciUyMHNldHVwfGVufDF8fHx8MTc3NTU1NDY4NHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "28 Mart 2026",
    readTime: "10 dk",
    category: "Programlama",
    tags: ["TypeScript", "JavaScript", "Tip Güvenliği"],
    content: `
      TypeScript, JavaScript uygulamalarını daha güvenli ve sürdürülebilir hale getirir. Tip sistemi, hata bulmayı erken aşamada sağlar ve kod bakımı sırasında güven verir.

      ## Neden TypeScript?

      - Statik tip denetimi sayesinde runtime hatalarını azaltır
      - Otomatik tamamlama ve daha iyi IDE desteği sunar
      - Büyük projelerde refaktörleme işlemlerini kolaylaştırır
      - Ekip içi iletişimi güçlendirir

      ## Temel TypeScript Kavramları

      ### Tip bildirimleri
      \`\`\`ts
      const username: string = "ozgur";
      const isActive: boolean = true;
      \`\`\`

      ### Arayüzler (interface)
      \`\`\`ts
      interface User {
        id: number;
        name: string;
        email?: string;
      }
      \`\`\`

      ### Tip birleşimleri ve kesişimleri
      \`\`\`ts
      type Success = { status: "ok"; data: string };
      type Failure = { status: "error"; message: string };
      type Response = Success | Failure;
      \`\`\`

      ## En İyi Uygulamalar

      - \`strict\` modunu açın
      - \`any\` kullanımını sınırlayın
      - \`unknown\` ile daha güvenli tip kontrolü yapın
      - Fonksiyonlar için dönüş tipi belirleyin
      - API modellerini türlerle tanımlayın

      ## Örnek: Fonksiyon Tipleri
      \`\`\`ts
      function add(a: number, b: number): number {
        return a + b;
      }
      \`\`\`

      ## Sonuç

      TypeScript, projelere disiplin kazandırır ve hata riskini azaltır. JavaScript'in esnekliğini kaybetmeden daha güçlü bir kod tabanı oluşturur.
    `
  },
  "4": {
    title: "CSS Animasyonları ile Etkileşimli Tasarımlar",
    image: "https://images.unsplash.com/photo-1775185172785-4bbd6b0fc8f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaWdpdGFsJTIwaW5ub3ZhdGlvbiUyMGFic3RyYWN0fGVufDF8fHx8MTc3NTU0NTM1NHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "25 Mart 2026",
    readTime: "7 dk",
    category: "Frontend",
    tags: ["CSS", "Animasyon", "Etkileşim"],
    content: `
      CSS animasyonları, kullanıcı arayüzlerini canlandırmanın en etkili yollarından biridir. Doğru kullanıldığında sayfalarınız daha akıcı, modern ve etkileşimli hissedilir.

      ## Transitions vs Keyframes

      - \`transition\`: Bir durum değişikliğinde stil geçişlerini yumuşatır
      - \`@keyframes\`: Karmaşık ve sürekli animasyonlar için kullanılır

      ### Basit transition örneği
      \`\`\`css
      button {
        transition: transform 0.25s ease, background-color 0.25s ease;
      }
      button:hover {
        transform: translateY(-2px);
        background-color: #10b981;
      }
      \`\`\`

      ### Animasyon ile hareket kazandırma
      \`\`\`css
      @keyframes float {
        0% { transform: translateY(0); }
        50% { transform: translateY(-12px); }
        100% { transform: translateY(0); }
      }

      .hero-image {
        animation: float 6s ease-in-out infinite;
      }
      \`\`\`

      ## Kullanıcı Etkileşimini Artırma

      - Hover efektleri ile butonları ve kartları vurgulayın
      - Scroll tetiklemeli animasyonlar ile içeriklere yaşam verin
      - Yavaş ama akıcı hareketler tercih edin
      - Aşırıya kaçmayın, performans önemlidir

      ## Performans İpuçları

      - \`transform\` ve \`opacity\` özellikleri donanım hızlandırmasını kullanır
      - \`width\`, \`height\` ve \`top\` gibi özellikleri animasyonda çok az kullanın
      - Mobilde animasyonları sade tutun

      ## Sonuç

      Animasyonlar, tasarımınızı daha değerli kılar; ancak abartmadan, net bir kullanıcı deneyimi sağlamak için sade ve akıcı kalmaları gerekir.
    `
  },
  "5": {
    title: "API Entegrasyonu: REST vs GraphQL",
    image: "https://images.unsplash.com/photo-1683701251422-912fe98f2b5e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjB0ZWNobm9sb2d5JTIwd29ya3NwYWNlfGVufDF8fHx8MTc3NTQ4MjIzNXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "20 Mart 2026",
    readTime: "12 dk",
    category: "Backend",
    tags: ["API", "REST", "GraphQL"],
    content: `
      API entegrasyonu, modern web uygulamalarının temelini oluşturur. REST ve GraphQL arasındaki seçim, projenin ihtiyaçlarına göre yapılmalıdır.

      ## REST API Nedir?

      - Kaynak temelli bir mimaridir
      - HTTP metodlarını (GET, POST, PUT, DELETE) kullanır
      - Her uç nokta belirli bir veriyi döndürür

      ### REST örneği
      \`\`\`http
      GET /api/posts
      POST /api/posts
      PUT /api/posts/1
      DELETE /api/posts/1
      \`\`\`

      ## GraphQL Nedir?

      - Tek bir endpoint üzerinden esnek sorgu yapar
      - İstemci ihtiyacına göre veri alır
      - Overfetching ve underfetching problemlerini azaltır

      ### GraphQL örneği
      \`\`\`graphql
      {
        post(id: 1) {
          title
          excerpt
          author {
            name
          }
        }
      }
      \`\`\`

      ## Hangi Durumda Hangisi Kullanılmalı?

      - Basit CRUD projelerde REST yeterli olabilir
      - Karmaşık veri ilişkileri ve dinamik sorgu ihtiyaçlarında GraphQL daha güçlüdür
      - Mobil uygulamalarda veri israfını azaltmak için GraphQL avantajlıdır

      ## Uygulamada Dikkat Edilmesi Gerekenler

      - REST için doğru status kodları ve versiyonlama kullanın
      - GraphQL'de sorgu karmaşıklığını sınırlayın
      - Güvenlik için kimlik doğrulama ve yetkilendirmeyi unutmayın
      - API dokümantasyonunu açık tutun

      ## Sonuç

      REST ve GraphQL her ikisi de güçlü araçlardır. Projenizin boyutu, veri yapısı ve ekip ihtiyaçları karar verirken en önemli faktörlerdir.
    `
  },
  "6": {
    title: "Responsive Tasarım İlkeleri 2026",
    image: "https://images.unsplash.com/photo-1732210038531-9cefab37885a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMHByb2dyYW1tZXIlMjBjb2Rpbmd8ZW58MXx8fHwxNzc1NTU0NjgyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "15 Mart 2026",
    readTime: "9 dk",
    category: "Responsive",
    tags: ["Responsive", "Mobile", "Design"],
    content: `
      Responsive tasarım, her cihazda kusursuz çalışan deneyimler yaratır. 2026'da mobil-first, erişilebilirlik ve hızlı yükleme öncelikli hale geldi.

      ## Mobil-First Yaklaşımı

      Tasarıma önce mobil cihazlar için başlayın, ardından daha büyük ekranlara uyarlayın. Bu yöntem temel içerik ve performansı korur.

      ### Örnek Grid Düzeni
      \`\`\`css
      .grid {
        display: grid;
        gap: 1.5rem;
      }

      @media (min-width: 768px) {
        .grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      \`\`\`

      ## Esnek Düzenler

      - Flexbox, küçük düzenler için hızlı çözüm sunar
      - Grid, karmaşık yerleşimler için ideal
      - \`min()\`, \`max()\` ve \`clamp()\` ile boyutları akıllı ayarlayın

      ## Performans ve Erişilebilirlik

      - Görselleri \`srcset\` ve \`loading="lazy"\` ile optimize edin
      - Yazı tiplerini aşamalı yükleyin
      - Yüksek kontrast ve yeterli dokunma alanları sağlayın

      ## Cihazlar Arası Deneyim

      - Tablet ve masaüstü için düzenleri genişletin
      - Menüler ve kartlar için kolay erişim sağlayın
      - Fare ve dokunmatik etkileşimleri uyumlu hale getirin

      ## Sonuç

      Responsive tasarım, günümüz web sitelerinde temel bir ihtiyaçtır. Hem estetik hem de kullanılabilir bir deneyim için her cihazı düşünerek tasarlayın.
    `
  }
};

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Kod kopyalandı!");
  };

  return (
    <div className="relative my-4 rounded-lg overflow-hidden bg-gray-900">
      <div className="absolute top-0 right-0 z-10">
        <button
          onClick={handleCopy}
          className="m-2 p-2 bg-gray-800 hover:bg-gray-700 rounded transition flex items-center gap-1 text-sm text-gray-300"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4" /> Kopyalandı
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" /> Kopyala
            </>
          )}
        </button>
      </div>
      {language && (
        <div className="px-4 py-2 bg-gray-800 text-gray-300 text-xs font-mono border-b border-gray-700">
          {language}
        </div>
      )}
      <SyntaxHighlighter
        language={language || "text"}
        style={atomDark}
        className="!p-4 !m-0"
        customStyle={{
          fontSize: "0.875rem",
          lineHeight: "1.5",
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}

export function BlogDetail() {
  const { id } = useParams();
  const post = id ? blogData[id] : null;

  const handleLike = () => {
    toast.success("Yazı beğenildi! ❤️");
  };

  const handleBookmark = () => {
    toast.success("Yazı kaydedildi! 📌");
  };

  const handleShare = () => {
    const text = `Bunu okuyun: ${post.title} - ${window.location.href}`;
    if (navigator.share) {
      navigator.share({
        title: post.title,
        text: text,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(text);
      toast.success("Bağlantı kopyalandı! 📋");
    }
  };

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Blog yazısı bulunamadı</h2>
          <Link to="/blog">
            <Button>Blog Listesine Dön</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 sm:py-12">
      <article className="container mx-auto px-4 max-w-4xl">
        {/* Back Button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-6 sm:mb-8"
        >
          <Link to="/blog">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Blog Listesine Dön
            </Button>
          </Link>
        </motion.div>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6 sm:mb-8"
        >
          <div className="flex items-center gap-2 sm:gap-4 mb-3 sm:mb-4 flex-wrap">
            <span className="bg-indigo-600 text-white px-3 sm:px-4 py-1 rounded-full text-xs sm:text-sm font-medium">
              {post.category}
            </span>
            <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-500 flex-wrap">
              <div className="flex items-center gap-1">
                <Calendar className="w-3 sm:w-4 h-3 sm:h-4" />
                <span className="hidden sm:inline">{post.date}</span>
                <span className="sm:hidden">{post.date?.split(' ').slice(0, 2).join(' ')}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-3 sm:w-4 h-3 sm:h-4" />
                {post.readTime}
              </div>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6 leading-tight">
            {post.title}
          </h1>

          <div className="flex items-center gap-2 flex-wrap mb-4 sm:mb-6">
            {post.tags.map((tag: string, i: number) => (
              <span
                key={i}
                className="text-xs sm:text-sm bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-2.5 sm:px-3 py-1 rounded-full flex items-center gap-1"
              >
                <Tag className="w-3 h-3" />
                {tag}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="gap-2" onClick={handleLike}>
              <Heart className="w-4 h-4" />
              Beğen
            </Button>
            <Button variant="outline" size="sm" className="gap-2" onClick={handleBookmark}>
              <BookmarkPlus className="w-4 h-4" />
              Kaydet
            </Button>
            <Button variant="outline" size="sm" className="gap-2" onClick={handleShare}>
              <Share2 className="w-4 h-4" />
              Paylaş
            </Button>
          </div>
        </motion.div>

        {/* Featured Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-12 rounded-2xl overflow-hidden shadow-2xl"
        >
          <ImageWithFallback
            src={post.image}
            alt={post.title}
            className="w-full h-96 object-cover"
          />
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="prose prose-lg dark:prose-invert max-w-none"
        >
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ children }) => (
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mt-8 mb-4 scroll-mt-20">
                  {children}
                </h1>
              ),
              h2: ({ children }) => (
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-100 mt-8 mb-4 pb-2 border-b-2 border-indigo-500/30">
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 dark:text-gray-100 mt-6 mb-3">
                  {children}
                </h3>
              ),
              h4: ({ children }) => (
                <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mt-5 mb-2">
                  {children}
                </h4>
              ),
              p: ({ children }) => (
                <p className="text-base sm:text-lg text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  {children}
                </p>
              ),
              strong: ({ children }) => (
                <strong className="font-semibold text-gray-900 dark:text-white">
                  {children}
                </strong>
              ),
              em: ({ children }) => (
                <em className="italic text-gray-600 dark:text-gray-400">
                  {children}
                </em>
              ),
              ul: ({ children }) => (
                <ul className="list-disc list-inside space-y-2 mb-4 text-gray-700 dark:text-gray-300">
                  {children}
                </ul>
              ),
              ol: ({ children }) => (
                <ol className="list-decimal list-inside space-y-2 mb-4 text-gray-700 dark:text-gray-300">
                  {children}
                </ol>
              ),
              li: ({ children }) => (
                <li className="ml-2">
                  {children}
                </li>
              ),
              blockquote: ({ children }) => (
                <blockquote className="border-l-4 border-indigo-500 pl-4 py-2 my-4 bg-indigo-50/50 dark:bg-indigo-950/20 italic text-gray-700 dark:text-gray-300">
                  {children}
                </blockquote>
              ),
              code: ({ inline, className, children, ...props }) => {
                const match = /language-(\w+)/.exec(className || "");
                const language = match ? match[1] : "";

                if (inline) {
                  return (
                    <code className="bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-sm text-pink-600 dark:text-pink-400 font-mono">
                      {children}
                    </code>
                  );
                }

                return (
                  <CodeBlock language={language} code={String(children).replace(/\n$/, "")} />
                );
              },
              table: ({ children }) => (
                <div className="overflow-x-auto my-4">
                  <table className="w-full border-collapse border border-gray-300 dark:border-gray-700">
                    {children}
                  </table>
                </div>
              ),
              thead: ({ children }) => (
                <thead className="bg-gray-100 dark:bg-gray-800">
                  {children}
                </thead>
              ),
              tbody: ({ children }) => (
                <tbody className="divide-y divide-gray-300 dark:divide-gray-700">
                  {children}
                </tbody>
              ),
              th: ({ children }) => (
                <th className="border border-gray-300 dark:border-gray-700 px-4 py-2 text-left font-semibold text-gray-900 dark:text-white">
                  {children}
                </th>
              ),
              td: ({ children }) => (
                <td className="border border-gray-300 dark:border-gray-700 px-4 py-2 text-gray-700 dark:text-gray-300">
                  {children}
                </td>
              ),
              hr: () => (
                <hr className="my-8 border-gray-300 dark:border-gray-700" />
              ),
              a: ({ href, children }) => (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
                >
                  {children}
                </a>
              ),
            }}
          >
            {post.content}
          </ReactMarkdown>
        </motion.div>

        {/* Author Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-12 p-8 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl"
        >
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Yazar Hakkında</h3>
          <p className="text-gray-700 mb-4">
            <strong>Özgür Gök</strong> - 17 yaşında bir yazılım geliştirici ve tasarımcı. 
            Web teknolojileri, kullanıcı deneyimi ve modern tasarım prensipleri üzerine yazıyor.
          </p>
          <Link to="/about">
            <Button variant="outline">Daha Fazla Bilgi</Button>
          </Link>
        </motion.div>
      </article>
    </div>
  );
}
