import { motion } from "motion/react";

export function TermsOfService() {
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
          Kullanım Şartları
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="space-y-8 text-gray-300 leading-relaxed"
        >
          <section>
            <h2 className="text-2xl font-bold text-indigo-400 mb-4">1. Hizmet Şartları</h2>
            <p>
              Bu web sitesi ("Hizmet"), Özgür Gök tarafından sağlanmaktadır. Siteyi kullanarak, bu şartların kabul ettiğiniz anlaşılır.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-indigo-400 mb-4">2. Kullanım Lisansı</h2>
            <p>
              Bu sitede sunulan tüm içerik, siteyi kişisel, ticari olmayan amaçlarla görüntülemek için geçici bir lisans ile verilir. Bu, siteyi indirme veya siteyi veya herhangi bir kısmını kopyalama hakkı vermez, indirilenler hariç, yasal kullanım için kişisel olmayan kopyalama.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-indigo-400 mb-4">3. Sorumluluk Sınırlaması</h2>
            <p>
              Bu sitedeki bilgiler "olduğu gibi" sağlanır. Özgür Gök, herhangi bir hata veya eksiklik hakkında hiçbir garanti vermez veya hiçbir sorumluluk üstlenmez.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-indigo-400 mb-4">4. Fikri Mülkiyet Hakları</h2>
            <p>
              Bu web sitesinde yer alan tüm içerik, tasarım ve grafikler, Özgür Gök'ün fikri mülkiyet hakkıyla korunmaktadır. Kimin telif hakkı sahibi olduğunun açıkça belirtilmesi dışında, herhangi bir içeriğin çoğaltılması yasaktır.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-indigo-400 mb-4">5. Harici Bağlantılar</h2>
            <p>
              Bu site harici web sitelerine bağlantılar içerebilir. Bu harici sitelerin içeriğinden sorumlu değiliz ve bu bağlantılar herhangi bir onay anlamına gelmez.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-indigo-400 mb-4">6. Değişiklikler</h2>
            <p>
              Bu şartları herhangi bir zamanda hiçbir uyarı olmadan değiştirme hakkını saklı tutarız. Siteyi kullanmaya devam ederek, yapılan değişiklikleri kabul etmiş olursunuz.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-indigo-400 mb-4">7. Yasalar</h2>
            <p>
              Bu şartlar ve koşullar Türkiye yasaları tarafından yönetilir ve uygulanır.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-indigo-400 mb-4">8. İletişim</h2>
            <p>
              Bu şartlar hakkında herhangi bir sorunuz varsa, lütfen <a href="/contact" className="text-indigo-400 hover:text-indigo-300">iletişim</a> sayfamız aracılığıyla bize ulaşın.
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
