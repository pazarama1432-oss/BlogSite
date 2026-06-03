import { Link } from "react-router";
import { motion } from "motion/react";
import { ArrowRight, Sparkles, Code, Palette, Zap, Clock, Calendar } from "lucide-react";
import { Button } from "../components/ui/button";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";

// Language logo SVG components - Professional Brand Icons
const LanguageLogos = {
  JavaScript: (
    <svg viewBox="0 0 100 100" className="w-16 h-16 drop-shadow-lg">
      <rect width="100" height="100" fill="#F7DF1E" rx="12" opacity="0.9" />
      <text x="50" y="68" fontSize="65" fontWeight="900" fill="#000" textAnchor="middle" fontFamily="Arial">JS</text>
    </svg>
  ),
  TypeScript: (
    <svg viewBox="0 0 100 100" className="w-16 h-16 drop-shadow-lg">
      <rect width="100" height="100" fill="#3178C6" rx="12" opacity="0.9" />
      <text x="50" y="68" fontSize="65" fontWeight="900" fill="#fff" textAnchor="middle" fontFamily="Arial">TS</text>
    </svg>
  ),
  Python: (
    <svg viewBox="0 0 100 100" className="w-16 h-16 drop-shadow-lg">
      <path d="M 50 10 Q 30 10 30 30 L 30 70 Q 30 90 50 90 Q 70 90 70 70 L 70 30 Q 70 10 50 10" fill="#3776AB" opacity="0.9" />
      <path d="M 50 10 Q 30 10 30 30 L 30 70 Q 30 90 50 90 Q 70 90 70 70 L 70 30 Q 70 10 50 10" fill="url(#pythonGrad)" rx="12"/>
      <defs>
        <linearGradient id="pythonGrad" x1="0%" y1="0%">
          <stop offset="0%" stopColor="#3776AB" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#FFE873" stopOpacity="0.4" />
        </linearGradient>
      </defs>
      <text x="50" y="68" fontSize="55" fontWeight="900" fill="#FFE873" textAnchor="middle" fontFamily="Arial">Py</text>
    </svg>
  ),
  CSharp: (
    <svg viewBox="0 0 100 100" className="w-16 h-16 drop-shadow-lg">
      <rect width="100" height="100" fill="#239120" rx="12" opacity="0.9" />
      <text x="50" y="68" fontSize="60" fontWeight="900" fill="#fff" textAnchor="middle" fontFamily="Arial">C#</text>
    </svg>
  ),
  Java: (
    <svg viewBox="0 0 100 100" className="w-16 h-16 drop-shadow-lg">
      <rect width="100" height="100" fill="#007396" rx="12" opacity="0.9" />
      <circle cx="50" cy="45" r="18" fill="#fff" />
      <path d="M 35 65 Q 50 55 65 65" fill="#fff" strokeWidth="3" stroke="#fff" />
    </svg>
  ),
  HTML: (
    <svg viewBox="0 0 100 100" className="w-16 h-16 drop-shadow-lg">
      <rect width="100" height="100" fill="#E34C26" rx="12" opacity="0.9" />
      <polygon points="50,25 30,70 40,75 50,60 60,75 70,70" fill="#fff" />
    </svg>
  ),
  CSS: (
    <svg viewBox="0 0 100 100" className="w-16 h-16 drop-shadow-lg">
      <rect width="100" height="100" fill="#1572B6" rx="12" opacity="0.9" />
      <polygon points="50,25 30,70 35,80 50,75 65,80 70,70" fill="#fff" />
    </svg>
  ),
  SQL: (
    <svg viewBox="0 0 100 100" className="w-16 h-16 drop-shadow-lg">
      <rect width="100" height="100" fill="#336791" rx="12" opacity="0.9" />
      <circle cx="40" cy="40" r="12" fill="none" stroke="#fff" strokeWidth="3" />
      <circle cx="60" cy="40" r="12" fill="none" stroke="#fff" strokeWidth="3" />
      <circle cx="50" cy="60" r="12" fill="none" stroke="#fff" strokeWidth="3" />
      <path d="M 40 52 L 50 68 L 60 52" stroke="#fff" strokeWidth="2" fill="none" />
    </svg>
  ),
  Go: (
    <svg viewBox="0 0 100 100" className="w-16 h-16 drop-shadow-lg">
      <rect width="100" height="100" fill="#00ADD8" rx="12" opacity="0.9" />
      <text x="50" y="68" fontSize="60" fontWeight="900" fill="#fff" textAnchor="middle" fontFamily="Arial">Go</text>
    </svg>
  ),
  Rust: (
    <svg viewBox="0 0 100 100" className="w-16 h-16 drop-shadow-lg">
      <rect width="100" height="100" fill="#CE422B" rx="12" opacity="0.9" />
      <circle cx="50" cy="50" r="20" fill="none" stroke="#fff" strokeWidth="3" />
      <circle cx="50" cy="50" r="8" fill="#fff" />
      <path d="M 50 20 L 55 35 L 70 30 L 60 40 L 70 50 L 55 45 L 50 60" fill="#fff" />
    </svg>
  ),
};

export function Home() {
  const languages = [
    { name: "JavaScript", logo: LanguageLogos.JavaScript },
    { name: "TypeScript", logo: LanguageLogos.TypeScript },
    { name: "Python", logo: LanguageLogos.Python },
    { name: "C#", logo: LanguageLogos.CSharp },
    { name: "Java", logo: LanguageLogos.Java },
    { name: "HTML / CSS", logo: LanguageLogos.HTML },
    { name: "SQL", logo: LanguageLogos.SQL },
    { name: "Go", logo: LanguageLogos.Go },
    { name: "Rust", logo: LanguageLogos.Rust },
  ];

  const features = [
    { icon: Code, title: "Kod Yazıyorum", desc: "Modern web teknolojileri ile projeler geliştiriyorum." },
    { icon: Palette, title: "Tasarım", desc: "Kullanıcı deneyimini ön planda tutan etkili arayüzler oluşturuyorum." },
    { icon: Zap, title: "İnovasyon", desc: "Yenilikçi fikirlerle problemlere çözüm üretiyorum." },
  ];

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden px-4 pt-24 pb-28">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(30,41,59,0.7),_transparent_45%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#020617_0%,#0f172a_60%,#020617_100%)] opacity-95" />
        <div className="container relative mx-auto grid gap-8 sm:gap-10 md:gap-12 lg:gap-16 grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-white/5 px-3 sm:px-4 py-2 text-xs uppercase tracking-[0.25em] text-slate-300 mb-6 sm:mb-8">
              <Sparkles className="w-3 sm:w-4 h-3 sm:h-4 text-emerald-300" />
              <span className="text-[10px] sm:text-xs">İzmir'den 17 yaşında geliştirici</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl font-semibold leading-tight px-0">
              İzmir'den 17 yaşında bir geliştiriciyim.
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-cyan-300 to-sky-400">
                Tasarımla kodu birleştiriyorum.
              </span>
            </h1>

            <p className="max-w-2xl text-sm sm:text-base md:text-lg lg:text-lg text-slate-300/90 mt-6 sm:mt-8 mb-8 sm:mb-10 leading-relaxed">
              Modern web projeleri, kullanıcı odaklı tasarım ve etkileyici içerikler üretmek için sürekli çalışıyorum. Bu sayfada teknoloji, tasarım ve yazılım yolculuğumu paylaşacağım.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto">
              <Link to="/blog" className="w-full sm:w-auto">
                <Button size="lg" className="gap-2 bg-emerald-400 text-slate-950 hover:bg-emerald-300 w-full sm:w-auto">
                  Blog Yazılarına Git
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/about" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="gap-2 border-slate-600 bg-slate-950/70 text-slate-100 hover:bg-slate-800 hover:border-slate-400 w-full sm:w-auto">
                  Hakkımda
                </Button>
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            whileHover={{ y: -10 }}
            whileTap={{ scale: 0.98 }}
            className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/20 backdrop-blur-xl shadow-2xl shadow-slate-950/25"
          >
            <ImageWithFallback
              src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80"
              alt="Modern web tasarım"
              className="h-[250px] sm:h-[380px] md:h-[450px] lg:h-[520px] w-full object-cover rounded-[2rem]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 rounded-3xl border border-white/10 bg-slate-950/40 p-6 backdrop-blur-xl text-white">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-3 py-1 text-xs uppercase tracking-[0.25em] text-emerald-200">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                Yaratıcı Tasarım
              </div>
              <h2 className="mt-4 text-3xl font-semibold">
                Tasarım ve kodu bir arada inşa ediyorum.
              </h2>
              <p className="mt-3 text-sm text-slate-300">
                Sadece güzel görünen değil, aynı zamanda performans odaklı web deneyimleri tasarlıyorum.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Articles Section */}
      <section className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="flex items-center justify-between mb-12"
        >
          <div>
            <h2 className="text-3xl font-bold text-slate-100 mb-2">Öne Çıkan Yazılar</h2>
            <p className="text-lg text-slate-400">En çok okuduğum ve değerli bulduğum içerikler</p>
          </div>
          <Link to="/projects">
            <Button className="gap-2 bg-emerald-400 text-slate-950 hover:bg-emerald-300">
              Tümünü Gör
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </motion.div>

        <div className="grid gap-6 sm:gap-8 grid-cols-1 md:grid-cols-3">
          {[
            {
              title: "React ile Modern UI Geliştirme",
              excerpt: "React'ın en güncel özellikleri ile modern ve performans odaklı arayüzler oluşturun.",
              image: "/react.jpg",
              readTime: "5 dk",
              date: "12 Mayıs 2024",
              category: "React"
            },
            {
              title: "Supabase ile Auth Sistemi",
              excerpt: "Supabase kullanarak güvenli ve ölçeklenebilir auth sistemi oluşturma rehberi.",
              image: "/supabase.png",
              readTime: "7 dk",
              date: "8 Mayıs 2024",
              category: "Backend"
            },
            {
              title: "TypeScript Best Practices",
              excerpt: "Daha temiz, sürdürülebilir ve hatasız kod yazmak için en iyi TypeScript pratikleri.",
              image: "/TypeScript.png",
              readTime: "6 dk",
              date: "1 Mayıs 2024",
              category: "TypeScript"
            }
          ].map((article, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -10 }}
              className="group rounded-2xl border border-white/10 overflow-hidden bg-slate-950/50 shadow-lg shadow-slate-950/20 transition-all hover:border-emerald-400/50 hover:shadow-emerald-500/10"
            >
              <div className="relative h-48 overflow-hidden">
                <ImageWithFallback
                  src={article.image}
                  alt={article.title}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                <div className="absolute top-4 right-4">
                  <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
                    {article.category}
                  </span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold text-slate-100 mb-2 line-clamp-2 group-hover:text-emerald-400 transition-colors">
                  {article.title}
                </h3>
                <p className="text-slate-400 text-sm mb-4 line-clamp-2">
                  {article.excerpt}
                </p>
                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {article.readTime}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {article.date}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl font-bold text-slate-100 mb-4">Neler Yapıyorum?</h2>
          <p className="text-xl text-slate-400">Tutkuyla üzerinde çalıştığım alanlar</p>
        </motion.div>

        <div className="grid gap-6 sm:gap-8 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -10, scale: 1.02 }}
              className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 sm:p-8 shadow-lg shadow-slate-950/20 transition-all"
            >
              <div className="mb-4 sm:mb-6 flex h-14 sm:h-16 w-14 sm:w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-400 to-cyan-400 text-slate-950">
                <feature.icon className="h-6 sm:h-8 w-6 sm:w-8" />
              </div>
              <h3 className="text-xl sm:text-2xl font-semibold text-slate-100 mb-2 sm:mb-3">{feature.title}</h3>
              <p className="text-slate-400">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Technology Stack Section */}
      <section className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl font-bold text-slate-100 mb-4">Teknoloji Yığını</h2>
          <p className="text-xl text-slate-400">Geliştirme sürecinde kullandığım teknolojiler</p>
        </motion.div>

        <div className="w-full overflow-hidden">
          <div className="marquee py-8">
            <div className="marquee-track flex items-center gap-8">
              {languages.concat(languages).map((lang, i) => (
                <motion.div
                  key={i}
                  whileHover={{ y: -12, scale: 1.1 }}
                  transition={{ duration: 0.3 }}
                  className="min-w-[180px] flex-shrink-0 backdrop-blur-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.1] hover:border-white/[0.25] rounded-3xl p-8 shadow-2xl hover:shadow-2xl transition-all duration-300 text-center group cursor-pointer flex flex-col items-center justify-center"
                >
                  <motion.div 
                    className="flex justify-center mb-4 group-hover:scale-125 transition-transform duration-300"
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    {lang.logo}
                  </motion.div>
                  <div className="text-sm font-semibold text-white/80 group-hover:text-white transition-colors">
                    {lang.name}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-emerald-400 via-cyan-500 to-sky-600 p-8 sm:p-12 text-center text-slate-950 shadow-2xl shadow-emerald-500/20"
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.2),_transparent_25%)]" />
          <div className="relative z-10">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4">Yeni içeriklerden ilk sen haberdar ol</h2>
            <p className="text-sm sm:text-base md:text-lg mb-6 sm:mb-8 opacity-90">
              Blog yazılarımı ve proje güncellemelerimi kaçırmamak için takipte kal.
            </p>
            <Link to="/blog">
              <Button size="lg" className="gap-2 bg-slate-950 text-white hover:bg-slate-800">
                Blog'a Git
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
