import { Link } from "react-router";
import { motion } from "motion/react";
import { Calendar, Clock, ArrowRight, Tag, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "../components/ui/button";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { useState } from "react";

// Örnek blog verileri
const blogPosts = [
  {
    id: 1,
    title: "React ile Modern Web Uygulamaları Geliştirmek",
    excerpt: "React kullanarak nasıl daha verimli ve modern web uygulamaları geliştirebileceğinizi öğrenin.",
    image: "https://images.unsplash.com/photo-1657812159077-90649115008c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3ZWIlMjBkZXZlbG9wbWVudCUyMGRlc2lnbnxlbnwxfHx8fDE3NzU1NTQ2ODN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "5 Nisan 2026",
    readTime: "8 dk",
    category: "Web Geliştirme",
    tags: ["React", "JavaScript", "Frontend"]
  },
  {
    id: 2,
    title: "UI/UX Tasarımında Renk Psikolojisi",
    excerpt: "Renkler kullanıcı deneyimini nasıl etkiler? Modern tasarım prensipleriyle renk kullanımını keşfedin.",
    image: "https://images.unsplash.com/photo-1774649704786-298b96807db5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjcmVhdGl2ZSUyMGNvZGluZyUyMGFydHxlbnwxfHx8fDE3NzU1NTQ2ODR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "2 Nisan 2026",
    readTime: "6 dk",
    category: "Tasarım",
    tags: ["UI/UX", "Tasarım", "Renkler"]
  },
  {
    id: 3,
    title: "TypeScript ile Tip Güvenli Kodlama",
    excerpt: "TypeScript kullanarak daha güvenli ve sürdürülebilir kod yazmayı öğrenin.",
    image: "https://images.unsplash.com/photo-1607798748738-b15c40d33d57?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzb2Z0d2FyZSUyMGRldmVsb3BlciUyMHNldHVwfGVufDF8fHx8MTc3NTU1NDY4NHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "28 Mart 2026",
    readTime: "10 dk",
    category: "Programlama",
    tags: ["TypeScript", "JavaScript", "Best Practices"]
  },
  {
    id: 4,
    title: "CSS Animasyonları ile Etkileşimli Tasarımlar",
    excerpt: "Modern CSS animasyon teknikleriyle web sitenizi canlandırın.",
    image: "https://images.unsplash.com/photo-1775185172785-4bbd6b0fc8f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaWdpdGFsJTIwaW5ub3ZhdGlvbiUyMGFic3RyYWN0fGVufDF8fHx8MTc3NTU0NTM1NHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "25 Mart 2026",
    readTime: "7 dk",
    category: "Frontend",
    tags: ["CSS", "Animasyon", "Web Tasarım"]
  },
  {
    id: 5,
    title: "API Entegrasyonu: REST vs GraphQL",
    excerpt: "Backend ile iletişim kurarken hangi yaklaşımı seçmelisiniz?",
    image: "https://images.unsplash.com/photo-1683701251422-912fe98f2b5e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjB0ZWNobm9sb2d5JTIwd29ya3NwYWNlfGVufDF8fHx8MTc3NTQ4MjIzNXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "20 Mart 2026",
    readTime: "12 dk",
    category: "Backend",
    tags: ["API", "REST", "GraphQL"]
  },
  {
    id: 6,
    title: "Responsive Tasarım İlkeleri 2026",
    excerpt: "Mobil-first yaklaşımla her cihazda mükemmel görünen siteler oluşturun.",
    image: "https://images.unsplash.com/photo-1732210038531-9cefab37885a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMHByb2dyYW1tZXIlMjBjb2Rpbmd8ZW58MXx8fHwxNzc1NTU0NjgyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "15 Mart 2026",
    readTime: "9 dk",
    category: "Responsive",
    tags: ["Responsive", "Mobile", "Design"]
  },
];

export function BlogList() {
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 4;

  const totalPages = Math.ceil(blogPosts.length / postsPerPage);
  const startIndex = (currentPage - 1) * postsPerPage;
  const endIndex = startIndex + postsPerPage;
  const currentPosts = blogPosts.slice(startIndex, endIndex);

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const hasPosts = currentPosts.length > 0;

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 sm:mb-16"
        >
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white mb-3 sm:mb-4 max-w-4xl mx-auto break-words">
            Blog Yazılarım
          </h1>
          <p className="text-sm sm:text-base md:text-lg lg:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed px-2">
            Yazılım geliştirme, tasarım ve teknoloji hakkında düşüncelerimi paylaşıyorum.
          </p>
        </motion.div>

        {hasPosts ? (
          <div className="grid gap-6 sm:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mb-12">
            {currentPosts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -10 }}
                className="rounded-3xl border border-white/10 bg-slate-900/85 overflow-hidden shadow-2xl shadow-black/20 transition-all"
              >
                <div className="relative overflow-hidden h-56">
                  <motion.div whileHover={{ scale: 1.08 }} transition={{ duration: 0.4 }}>
                    <ImageWithFallback
                      src={post.image}
                      alt={post.title}
                      className="h-56 w-full object-cover"
                    />
                  </motion.div>
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-200 backdrop-blur-sm">
                    {post.category}
                  </span>
                </div>

                <div className="p-6">
                  <div className="mb-4 flex flex-wrap gap-3 text-sm text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {post.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {post.readTime}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold text-white mb-3 line-clamp-2 break-words">{post.title}</h3>
                  <p className="text-slate-400 mb-6 line-clamp-3 break-words">{post.excerpt}</p>
                  <div className="mb-6 flex flex-wrap gap-2">
                    {post.tags.map((tag, i) => (
                      <span
                        key={i}
                        className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <Link to={`/blog/${post.id}`}>
                    <Button variant="secondary" className="w-full justify-center gap-2">
                      Devamını Oku
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4 mb-12">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="rounded-3xl border border-dashed border-slate-700 bg-slate-900/70 p-8 text-center text-slate-400">
                <div className="mb-4 h-32 rounded-3xl bg-slate-800/90" />
                <h3 className="mb-3 text-xl font-semibold">Yazı geçici olarak yok</h3>
                <p className="text-sm text-slate-500">Yeni içerik eklenene kadar burayı takip et.</p>
              </div>
            ))}
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col items-center gap-4 md:flex-row md:justify-between"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Button
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              variant="outline"
              className="gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Önceki
            </Button>
            <Button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              variant="outline"
              className="gap-2"
            >
              Sonraki
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => {
                  setCurrentPage(page);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`min-w-[44px] rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                  page === currentPage
                    ? "bg-emerald-400 text-slate-950"
                    : "border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
                }`}
              >
                {page}
              </button>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-8 text-center text-slate-400"
        >
          <p>
            Sayfa {currentPage} / {totalPages} ({blogPosts.length} yazı)
          </p>
        </motion.div>
      </div>
    </div>
  );
}
