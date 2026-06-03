import { motion } from "motion/react";

export function Privacy() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-slate-950 text-white py-12 md:py-20"
    >
      <div className="container mx-auto px-4 max-w-3xl">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl md:text-5xl font-bold mb-8 text-indigo-400"
        >
          Gizlilik Politikası
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="space-y-8 text-gray-300 leading-relaxed"
        >
          <section>
            <h2 className="text-2xl font-bold text-indigo-400 mb-4">1. Giriş</h2>
            <p>
              Özgür Gök ("biz", "bizim" veya "Şirket"), gizliliğinize ve kişisel verilerinizi korumaya önem vermektedir. Bu Gizlilik Politikası, web sitesi ziyaretçilerinizin gizliliğini nasıl koruduğumuzu açıklamaktadır.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-indigo-400 mb-4">2. Topladığımız Bilgiler</h2>
            <p>
              Aşağıdaki bilgileri toplayabiliriz:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>İletişim formları aracılığıyla gönderilen bilgiler (ad, e-posta, konu)</li>
              <li>Web sunucusu günlükleri (IP adresi, tarayıcı türü, sayfalar)</li>
              <li>Kimlik doğrulama sistemi tarafından tutulan veriler (hesap bilgileri)</li>
              <li>Site içi aktivite ve kullanım veriler</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-indigo-400 mb-4">3. Bilgilerin Nasıl Kullanılacağı</h2>
            <p>
              Topladığımız bilgileri aşağıdaki amaçlarla kullanırız:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Site işlevselliğini ve hizmetini sağlamak</li>
              <li>Sizinle iletişim kurmak ve sorularınıza yanıt vermek</li>
              <li>Siteyi geliştirmek ve iyileştirmek</li>
              <li>Güvenlik ve dolandırıcılık önleme amacıyla</li>
              <li>Yasal yükümlülüklerimizi yerine getirmek</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-indigo-400 mb-4">4. Veri Güvenliği</h2>
            <p>
              Kişisel verilerinizi korumak için uygun teknik ve organizasyonel önlemleri alıyoruz. Ancak, internet üzerinde hiçbir aktarım tamamen güvenli değildir ve herhangi bir veri aktarımının güvenliğini garantilleyemeyiz.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-indigo-400 mb-4">5. Çerezler</h2>
            <p>
              Site, tarayıcınız tarafından saklanan küçük metin dosyaları (çerezler) kullanabilir. Bu çerezler oturum yönetimi ve kullanıcı tercihleri gibi amaçlarla kullanılır.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-indigo-400 mb-4">6. Veri Saklama</h2>
            <p>
              Kişisel verilerinizi, sağlanan hizmetlerin süresi boyunca veya yasal gereklilik olana kadar saklıyoruz. Verilerinizi herhangi bir zamanda silme talebinde bulunabilirsiniz.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-indigo-400 mb-4">7. Üçüncü Taraf Hizmetler</h2>
            <p>
              Site, Google Analytics ve diğer üçüncü taraf hizmetleri kullanabilir. Bu hizmetlerin gizlilik politikaları onların web sitelerine başvurunuz.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-indigo-400 mb-4">8. Haklarınız</h2>
            <p>
              Türkiye'de yaşıyorsanız, Kişisel Verilerin Korunması Kanunu (KVKK) uyarınca, kişisel verilerinizi erişme, düzeltme, silme ve taşıtma haklarına sahipsiniz.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-indigo-400 mb-4">9. İletişim</h2>
            <p>
              Bu gizlilik politikası hakkında sorularınız varsa, lütfen <a href="/contact" className="text-indigo-400 hover:text-indigo-300">iletişim</a> sayfamız aracılığıyla bize ulaşın.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-indigo-400 mb-4">10. Politika Değişiklikleri</h2>
            <p>
              Bu politikayı herhangi bir zamanda güncelleyebiliriz. Değişiklikler bu sayfada yayınlandığında yürürlüğe girer.
            </p>
          </section>

          <div className="pt-8 border-t border-white/10">
            <p className="text-gray-400 text-sm">
              Son güncelleme: {new Date().toLocaleDateString("tr-TR")}
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
