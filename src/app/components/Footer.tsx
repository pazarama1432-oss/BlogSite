import { motion } from "motion/react";
import { Instagram, Github } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-950 text-white py-16 border-t border-white/5">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-20 mb-12">
          {/* Profil Bölümü */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl font-bold mb-2">Özgür Gök</h2>
            <p className="text-indigo-400 text-xs font-semibold tracking-wider mb-4">YAZILIM GELİŞTİRİCİ & TASARIMCI</p>
            <p className="text-gray-400 text-sm leading-relaxed">
              17 yaşında bir yazılım geliştirici ve tasarımcı. Teknoloji, kodlama ve yaratıcı projeler hakkında yazıyorum.
            </p>
          </motion.div>

          {/* Hızlı Bağlantılar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            viewport={{ once: true }}
          >
            <h3 className="text-indigo-400 text-xs font-semibold tracking-wider mb-6">HIZLI BAĞLANTILAR</h3>
            <ul className="space-y-3">
              <li><a href="/" className="text-gray-400 hover:text-indigo-400 transition-colors text-sm">Ana Sayfa</a></li>
              <li><a href="/blog" className="text-gray-400 hover:text-indigo-400 transition-colors text-sm">Blog</a></li>
              <li><a href="/about" className="text-gray-400 hover:text-indigo-400 transition-colors text-sm">Hakkımda</a></li>
              <li><a href="/contact" className="text-gray-400 hover:text-indigo-400 transition-colors text-sm">İletişim</a></li>
            </ul>
          </motion.div>

          {/* Sosyal Medya */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <h3 className="text-indigo-400 text-xs font-semibold tracking-wider mb-6">SOSYAL MEDYA</h3>
            <div className="flex flex-col gap-4">
              <motion.a
                href="https://www.instagram.com/ozgurgkk.0/"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-3 text-gray-400 hover:text-indigo-400 transition-colors"
                aria-label="Instagram"
              >
                <div className="w-8 h-8 bg-indigo-600/20 rounded-lg flex items-center justify-center">
                  <Instagram className="w-4 h-4" />
                </div>
                <span className="text-sm">Instagram</span>
              </motion.a>
              <motion.a
                href="https://github.com/ozgurgok"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-3 text-gray-400 hover:text-indigo-400 transition-colors"
                aria-label="GitHub"
              >
                <div className="w-8 h-8 bg-indigo-600/20 rounded-lg flex items-center justify-center">
                  <Github className="w-4 h-4" />
                </div>
                <span className="text-sm">GitHub</span>
              </motion.a>
            </div>
          </motion.div>
        </div>

        {/* Alt Bilgi */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          viewport={{ once: true }}
          className="border-t border-white/10 pt-8 flex flex-col sm:flex-row justify-between items-center text-gray-500 text-xs"
        >
          <p>© {currentYear} Özgür Gök. Tüm hakları saklıdır.</p>
          <div className="flex gap-4 mt-4 sm:mt-0">
            <a href="/privacy" className="hover:text-gray-300 transition-colors">Gizlilik</a>
            <a href="/terms" className="hover:text-gray-300 transition-colors">Kullanım Koşulları</a>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
