import { motion } from "motion/react";
import { Code, Palette, Rocket, Heart, Award, BookOpen } from "lucide-react";
import { 
  SiJavascript, 
  SiTypescript, 
  SiPython, 
  SiSharp, 
  SiHtml5, 
  SiCss, 
  SiMysql, 
  SiGo, 
  SiRust
} from "react-icons/si";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";

// Technology icons using react-icons
const LanguageLogos = {
  JavaScript: <SiJavascript className="w-16 h-16 text-yellow-400 drop-shadow-lg" />,
  TypeScript: <SiTypescript className="w-16 h-16 text-blue-500 drop-shadow-lg" />,
  Python: <SiPython className="w-16 h-16 text-blue-400 drop-shadow-lg" />,
  "C#": <SiSharp className="w-16 h-16 text-purple-500 drop-shadow-lg" />,
  Java: <div className="w-16 h-16 bg-red-600 rounded-xl flex items-center justify-center text-white font-bold text-xl drop-shadow-lg">Java</div>,
  HTML: <SiHtml5 className="w-16 h-16 text-orange-500 drop-shadow-lg" />,
  CSS: <SiCss className="w-16 h-16 text-blue-600 drop-shadow-lg" />,
  SQL: <SiMysql className="w-16 h-16 text-blue-700 drop-shadow-lg" />,
  Go: <SiGo className="w-16 h-16 text-cyan-500 drop-shadow-lg" />,
  Rust: <SiRust className="w-16 h-16 text-orange-600 drop-shadow-lg" />,
};

export function About() {
  const languages = [
    { name: "JavaScript", logo: LanguageLogos.JavaScript },
    { name: "TypeScript", logo: LanguageLogos.TypeScript },
    { name: "Python", logo: LanguageLogos.Python },
    { name: "C#", logo: LanguageLogos["C#"] },
    { name: "Java", logo: LanguageLogos.Java },
    { name: "HTML / CSS", logo: LanguageLogos.HTML },
    { name: "SQL", logo: LanguageLogos.SQL },
    { name: "Go", logo: LanguageLogos.Go },
    { name: "Rust", logo: LanguageLogos.Rust },
  ];

  const achievements = [
    { icon: Code, value: "15+", title: "Proje", desc: "Tamamlanan web projesi" },
    { icon: Award, title: "Sertifikalar", desc: "Web geliştirme sertifikaları" },
    { icon: BookOpen, value: "50+", title: "Makale", desc: "Yazılan blog içeriği" },
    { icon: Code, title: "Kodlama", desc: "Temiz ve verimli kod yazmayı seviyorum" },
    { icon: Palette, title: "Tasarım", desc: "Görsel estetiğe önem veriyorum" },
    { icon: Rocket, title: "İnovasyon", desc: "Yeni teknolojileri keşfetmeyi seviyorum" },
  ];

  return (
    <div className="min-h-screen py-8 sm:py-12">
      {/* Hero Section */}
      <section className="container mx-auto px-4 mb-16 sm:mb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="relative order-2 md:order-1"
          >
            <motion.div
              animate={{ 
                y: [0, -15, 0],
              }}
              transition={{ 
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1683701251422-912fe98f2b5e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjB0ZWNobm9sb2d5JTIwd29ya3NwYWNlfGVufDF8fHx8MTc3NTQ4MjIzNXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Özgür Gök"
                className="rounded-3xl shadow-2xl w-full h-[300px] sm:h-[350px] md:h-[400px] object-cover"
              />
            </motion.div>
            <motion.div
              animate={{ 
                scale: [1, 1.1, 1],
                rotate: [0, -5, 0]
              }}
              transition={{ 
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute -z-10 -top-10 -left-10 w-48 sm:w-64 md:w-72 h-48 sm:h-64 md:h-72 bg-gradient-to-br from-indigo-400 to-purple-400 rounded-full blur-3xl opacity-40"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="order-1 md:order-2"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 sm:px-5 py-2 sm:py-3 text-xs sm:text-sm font-medium text-slate-100 mb-4 sm:mb-6"
            >
              <Heart className="w-3 sm:w-4 h-3 sm:h-4 text-violet-300" />
              <span>Hakkımda</span>
            </motion.div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-indigo-500 to-purple-500 mb-4 sm:mb-6 leading-tight">
              Ben <span className="text-white">Özgür Gök</span>
            </h1>

            <p className="text-base sm:text-lg md:text-xl text-slate-300 mb-4 sm:mb-6 leading-relaxed sm:leading-8 max-w-2xl">
              Merhaba! Ben 17 yaşında bir yazılım geliştirici ve tasarımcıyım. Web teknolojilerine olan tutkum, beni sürekli yeni şeyler öğrenmeye ve yaratıcı projeler geliştirmeye yönlendiriyor.
            </p>

            <p className="text-sm sm:text-base md:text-lg text-slate-400 mb-4 sm:mb-6 leading-relaxed sm:leading-8 max-w-2xl">
              React, TypeScript ve modern web teknolojileri kullanarak kullanıcı dostu ve estetik web uygulamaları geliştiriyorum. Tasarım ve kod arasındaki köprüyü kurmayı seviyorum.
            </p>

            <p className="text-sm sm:text-base md:text-lg text-slate-400 leading-relaxed sm:leading-8 max-w-2xl">
              Bu blogda öğrendiğim teknolojileri, projelerimi ve deneyimlerimi paylaşıyorum. Amacım, hem kendimi geliştirmek hem de başkalarına ilham vermek.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Languages carousel (replaces Skills Section) */}
      <section className="container mx-auto px-4 mb-16 sm:mb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-8 sm:mb-12"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2 sm:mb-4">Teknoloji Yığını</h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-400">Geliştirme sürecinde kullandığım teknolojiler</p>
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

      {/* Achievements Section */}
      <section className="container mx-auto px-4 mb-16 sm:mb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-10 sm:mb-12"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-indigo-400 to-purple-400 mb-3">
            Başarılarım
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-slate-300">
            Şimdiye kadar elde ettiğim kazanımlar
          </p>
          <div className="mt-4 flex justify-center">
            <div className="h-[3px] w-14 rounded-full bg-gradient-to-r from-indigo-400 to-purple-500" />
          </div>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
          {achievements.map((achievement, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: index * 0.07 }}
              viewport={{ once: true }}
              whileHover={{ y: -6 }}
              className="group relative rounded-2xl p-[1px] bg-gradient-to-br from-white/15 via-white/5 to-purple-500/20"
            >
              <div className="relative rounded-2xl px-8 py-8 sm:px-10 sm:py-10 text-center backdrop-blur-xl bg-slate-950/35 border border-white/10 overflow-hidden">
                <div className="pointer-events-none absolute -top-24 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-purple-500/20 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.04] to-transparent" />

                <div className="relative z-10 mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/90 to-purple-600/90 shadow-[0_0_0_1px_rgba(255,255,255,0.2),0_10px_30px_rgba(124,58,237,0.35)]">
                  <achievement.icon className="h-7 w-7 text-white" />
                </div>

                <div className="relative z-10">
                  <h3 className="text-2xl sm:text-[28px] font-bold text-slate-100 tracking-tight">
                    {achievement.value ? (
                      <>
                        <span className="text-purple-300">{achievement.value}</span>{" "}
                        <span>{achievement.title}</span>
                      </>
                    ) : (
                      <span>{achievement.title}</span>
                    )}
                  </h3>
                  <p className="mt-3 text-sm sm:text-[15px] text-slate-300/90 leading-relaxed">
                    {achievement.desc}
                  </p>
                  <div className="mt-5 flex justify-center">
                    <div className="h-[3px] w-10 rounded-full bg-gradient-to-r from-purple-500/70 to-indigo-400/70" />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
