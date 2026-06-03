import { motion } from "motion/react";
import { Link } from "react-router";
import {
  ExternalLink,
  Star,
  FolderKanban,
  Code2,
  Rocket,
  Mail,
} from "lucide-react";
import { 
  SiJavascript, 
  SiTypescript, 
  SiReact,
  SiNodedotjs,
  SiMongodb,
  SiTailwindcss,
  SiStripe,
  SiCss
} from "react-icons/si";
import { Button } from "../components/ui/button";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";

// Technology icon mapping
const techIcons: { [key: string]: React.ComponentType<{ className?: string }> } = {
  "React": SiReact,
  "TypeScript": SiTypescript,
  "JavaScript": SiJavascript,
  "Node.js": SiNodedotjs,
  "MongoDB": SiMongodb,
  "Tailwind CSS": SiTailwindcss,
  "Stripe": SiStripe,
  "CSS": SiCss,
  "API": SiJavascript,
  "Geolocation": SiJavascript,
  "TMDB API": SiJavascript,
  "Chart.js": SiJavascript,
  "Real-time": SiJavascript,
};

export function Projects() {
  const projects = [
    {
      id: 1,
      title: "Blog Sitesi",
      description: "React ve TypeScript ile oluşturduğum modern blog platformu. Giriş, kayıt, profil yönetimi ve admin paneli içeriyor.",
      image: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60",
      tags: ["React", "TypeScript", "Tailwind CSS"],
      github: "https://github.com/ozgurgk99/blog-sitesi",
      live: "https://ozgurgk99.github.io",
      featured: true,
      stars: 245
    },
    {
      id: 2,
      title: "E-Ticaret Uygulaması",
      description: "Tam feature'lı e-ticaret platformu. Ürün yönetimi, sepet, ödeme sistemi ve admin paneli.",
      image: "https://images.unsplash.com/photo-1503602642458-232111445657?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60",
      tags: ["React", "Node.js", "MongoDB", "Stripe"],
      github: "https://github.com/ozgurgk99/e-ticaret-uygulamasi",
      live: "https://www.shopify.com",
      featured: false,
      stars: 189
    },
    {
      id: 3,
      title: "Todo Uygulaması",
      description: "React Hooks ve Context API kullanılarak yapılmış görev yönetim uygulaması. İşaretleme, silme ve filtreleme özelliği.",
      image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60",
      tags: ["React", "JavaScript", "CSS"],
      github: "https://github.com/ozgurgk99/todo-uygulamasi",
      live: "https://todoist.com",
      featured: false,
      stars: 123
    },
    {
      id: 4,
      title: "Weather Uygulaması",
      description: "Hava durumu API'si kullanılarak yapılmış dinamik hava durumu uygulaması. Şehir arama ve gerçek zamanlı veri.",
      image: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60",
      tags: ["React", "API", "Geolocation"],
      github: "https://github.com/ozgurgk99/weather-uygulamasi",
      live: "https://weather.com",
      featured: false,
      stars: 156
    },
    {
      id: 5,
      title: "Movie Database",
      description: "TMDB API'sini kullanarak film veritabanı uygulaması. Film arama, detay görüntüleme ve puanlama sistemi.",
      image: "https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60",
      tags: ["React", "TMDB API", "Tailwind CSS"],
      github: "https://github.com/ozgurgk99/movie-database",
      live: "https://www.themoviedb.org",
      featured: false,
      stars: 201
    },
    {
      id: 6,
      title: "Social Media Dashboard",
      description: "Sosyal medya verilerini görselleştiren dashboard. Grafikler, istatistikler ve gerçek zamanlı güncellemeler.",
      image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60",
      tags: ["React", "Chart.js", "Real-time"],
      github: "https://github.com/ozgurgk99/social-dashboard",
      live: "https://hootsuite.com",
      featured: true,
      stars: 312
    },
  ];

  const stats = [
    {
      label: "Tamamlanan Projeler",
      value: projects.length,
      icon: FolderKanban,
    },
    {
      label: "Star",
      value: projects.reduce((sum, p) => sum + p.stars, 0),
      icon: Code2,
    },
    { label: "Teknolojiler", value: "15+", icon: Rocket },
  ];

  return (
    <div className="min-h-screen py-10 sm:py-14">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10 sm:mb-14"
        >
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-indigo-400 to-purple-400 mb-3 sm:mb-4 px-2">
            Projelerim
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-slate-300 max-w-2xl mx-auto px-2">
            Yapılan projelerim ve deneyimlerim. Tüm kodlar açık kaynak olarak GitHub'da mevcuttur.
          </p>
          <div className="mt-4 flex justify-center">
            <div className="h-[3px] w-14 rounded-full bg-gradient-to-r from-indigo-400 to-purple-500" />
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-12 sm:mb-16">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -6 }}
              className="group relative rounded-2xl p-[1px] bg-gradient-to-br from-white/15 via-white/5 to-purple-500/20"
            >
              <div className="relative rounded-2xl p-5 sm:p-6 text-center backdrop-blur-xl bg-slate-950/35 border border-white/10 overflow-hidden">
                <div className="pointer-events-none absolute -top-20 left-1/2 h-36 w-36 -translate-x-1/2 rounded-full bg-purple-500/20 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.04] to-transparent" />

                <div className="relative z-10 mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/90 to-purple-600/90 shadow-[0_0_0_1px_rgba(255,255,255,0.2),0_10px_30px_rgba(124,58,237,0.35)]">
                  <stat.icon className="h-5 w-5 text-white" />
                </div>

                <p className="relative z-10 text-xs sm:text-sm text-slate-300/90 mb-2">{stat.label}</p>
                <p className="relative z-10 text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
                  {stat.value}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Featured Projects */}
        <div className="mb-16 sm:mb-20">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="flex items-center gap-2 mb-6 sm:mb-8 px-2"
          >
            <Star className="w-4 h-4 fill-purple-400 text-purple-400" />
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-100">
              Öne Çıkan Projeler
            </h2>
          </motion.div>

          <div className="space-y-6 sm:space-y-8">
            {projects.filter(p => p.featured).map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="group relative rounded-2xl p-[1px] bg-gradient-to-br from-white/15 via-white/5 to-purple-500/20"
              >
                <div className="relative rounded-2xl overflow-hidden backdrop-blur-xl bg-slate-950/35 border border-white/10">
                  <div className="pointer-events-none absolute -top-24 right-0 h-48 w-48 rounded-full bg-purple-500/15 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.04] to-transparent" />

                  <div className="relative z-10 grid grid-cols-1 md:grid-cols-2">
                    <motion.div whileHover={{ scale: 1.02 }} className="overflow-hidden">
                      <ImageWithFallback
                        src={project.image}
                        alt={project.title}
                        className="w-full h-56 sm:h-64 md:h-full object-cover"
                      />
                    </motion.div>

                    <div className="p-5 sm:p-8 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-4">
                          <h3 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight">
                            {project.title}
                          </h3>
                          <div className="flex items-center gap-1 rounded-full bg-white/5 border border-white/10 px-2.5 py-1">
                            <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                            <span className="text-sm font-semibold text-slate-100">
                              {project.stars}
                            </span>
                          </div>
                        </div>

                        <p className="text-sm sm:text-base text-slate-300/90 mb-5 leading-relaxed">
                          {project.description}
                        </p>

                        <div className="flex flex-wrap gap-2 mb-7">
                          {project.tags.map((tag, i) => {
                            const IconComponent = techIcons[tag];
                            return (
                              <span
                                key={i}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-sm font-semibold bg-white/5 border border-white/10 text-slate-200"
                              >
                                {IconComponent && <IconComponent className="w-3.5 h-3.5" />}
                                {tag}
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      <Button
                        asChild
                        className="gap-2 w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white"
                      >
                        <a href={project.live} target="_blank" rel="noreferrer">
                          <ExternalLink className="w-4 h-4" />
                          Canlı Gör
                        </a>
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* All Projects */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="flex items-center gap-2 mb-8"
        >
          <ExternalLink className="w-4 h-4 text-purple-300" />
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-100">
            Diğer Projeler
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.filter(p => !p.featured).map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -10 }}
              className="group relative rounded-2xl p-[1px] bg-gradient-to-br from-white/15 via-white/5 to-purple-500/20"
            >
              <div className="relative rounded-2xl overflow-hidden backdrop-blur-xl bg-slate-950/35 border border-white/10">
                <div className="pointer-events-none absolute -top-20 left-1/2 h-36 w-36 -translate-x-1/2 rounded-full bg-purple-500/15 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.04] to-transparent" />

                <div className="relative overflow-hidden h-40">
                  <motion.div whileHover={{ scale: 1.06 }} transition={{ duration: 0.4 }}>
                    <ImageWithFallback
                      src={project.image}
                      alt={project.title}
                      className="w-full h-40 object-cover"
                    />
                  </motion.div>
                </div>

                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-bold text-slate-100 tracking-tight">
                      {project.title}
                    </h3>
                    <div className="flex items-center gap-1 rounded-full bg-white/5 border border-white/10 px-2 py-1">
                      <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                      <span className="text-sm font-semibold text-slate-100">{project.stars}</span>
                    </div>
                  </div>

                  <p className="text-slate-300/90 text-sm mb-4 line-clamp-2">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {project.tags.map((tag, i) => {
                      const IconComponent = techIcons[tag];
                      return (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-full font-semibold bg-white/5 border border-white/10 text-slate-200"
                        >
                          {IconComponent && <IconComponent className="w-3 h-3" />}
                          {tag}
                        </span>
                      );
                    })}
                  </div>

                  <Button
                    asChild
                    size="sm"
                    className="gap-2 w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white"
                  >
                    <a href={project.live} target="_blank" rel="noreferrer">
                      <ExternalLink className="w-4 h-4" />
                      Canlı Gör
                    </a>
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mt-20 relative rounded-3xl p-[1px] bg-gradient-to-r from-indigo-500/60 via-purple-500/60 to-pink-500/60"
        >
          <div className="relative rounded-3xl overflow-hidden backdrop-blur-xl bg-slate-950/35 border border-white/10 px-6 py-10 sm:p-12 text-slate-100">
            <div className="pointer-events-none absolute -bottom-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-purple-500/20 blur-3xl" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.04] to-transparent" />

            <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="text-center sm:text-left">
                <h2 className="text-2xl sm:text-3xl font-bold mb-2 tracking-tight">
                  Birlikte Harika Projeler Üretelim
                </h2>
                <p className="text-sm sm:text-base text-slate-300/90">
                  Yeni bir proje fikrin mi var? Hadi birlikte hayata geçirelim.
                </p>
              </div>

              <Button
                asChild
                size="lg"
                className="gap-2 bg-white hover:bg-gray-100 text-slate-950 font-semibold"
              >
                <Link to="/contact">
                  <Mail className="w-5 h-5" />
                  Bana Ulaş
                </Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
