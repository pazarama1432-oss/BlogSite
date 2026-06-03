import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Instagram } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { toast } from "sonner";
import { insertMessage, enableNotificationsOnUserMessage } from "../lib/messageDb";
import { useAuth } from "../context/AuthContext";
import { PageLoader } from "../components/PageLoader";

export function Contact() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });

  useEffect(() => {
    // 2 saniye sonra yükleniyor ekranını kapat
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (user?.email && formData.email !== user.email) {
      setFormData(prev => ({
        ...prev,
        email: user.email,
      }));
    }
  }, [user?.email, formData.email]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      toast.error("Lütfen tüm alanları doldurun");
      return;
    }

    setLoading(true);
    try {
      // Demo amaçlı - gerçek uyglamada backend'e gönderirsin
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      insertMessage({
        id: Date.now(),
        ...formData,
        timestamp: new Date().toISOString(),
        isRead: false,
      });

      // Eğer kayıtlı kullanıcı ise bildirimleri otomatik aç
      if (user && user.id) {
        enableNotificationsOnUserMessage(user.id, user.email);
      }

      toast.success("Mesajınız alındı! Mobil üzerinden size otomatik yanıt gönderilcektir. 📱");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      toast.error("Mesaj gönderilirken bir hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const pricingPackages = [
    {
      price: "1000₺ - 2000₺",
      title: "Temel Web Sitesi",
      details: "1-3 sayfa, modern tasarım, mobil uyumlu, iletişim formu"
    },
    {
      price: "2000₺ - 3000₺",
      title: "Kurumsal / Blog",
      details: "Blog sayfası, içerik yönetimi, SEO, hız optimizasyonu"
    },
    {
      price: "3000₺ - 4000₺",
      title: "Özel Çözüm",
      details: "E-Ticaret, üyelik, API entegrasyonu, özel animasyonlar"
    }
  ];

  return (
    <AnimatePresence>
      {isInitialLoading ? (
        <PageLoader
          key="loader"
          duration={2000}
          onComplete={() => setIsInitialLoading(false)}
        />
      ) : (
        <div key="content" className="min-h-screen py-8 sm:py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 sm:mb-16"
        >
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-indigo-500 to-purple-500 mb-3 sm:mb-4 px-2">
            Benimle İletişime Geç
          </h1>
          <p className="text-sm sm:text-base md:text-lg lg:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed px-2">
            Sorularınız, önerileriniz veya işbirliği teklifleriniz için bana ulaşabilirsiniz. Hemen geri dönüş yaparak iletişimi başlatalım.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 md:gap-10 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-4 sm:space-y-6 rounded-[2rem] border border-white/10 bg-slate-900/70 p-6 sm:p-8 shadow-2xl backdrop-blur-xl"
          >
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3 sm:mb-4">Web Sitesi Teklifleri</h2>
            <p className="text-sm sm:text-base text-slate-400 max-w-xl mb-6 sm:mb-8">
              İşletmenize özel, İzmir merkezli web tasarım teklifleri. Hemen bütçenize uygun paketi seçin ve WhatsApp üzerinden hızlıca iletişime geçin.
            </p>

            <div className="grid gap-3 sm:gap-4">
              {pricingPackages.map((pkg, index) => (
                <div
                  key={pkg.price}
                  className={`rounded-3xl border p-4 sm:p-6 transition-all duration-300 ${index === 1 ? "border-emerald-400/30 bg-emerald-500/10 shadow-2xl" : "border-white/10 bg-slate-950/80 hover:border-slate-400/40 hover:bg-slate-900/90"}`}
                >
                  <div className="flex items-start justify-between gap-2 sm:gap-4 mb-3 sm:mb-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.25em] text-slate-300 mb-1 sm:mb-2">{pkg.title}</p>
                      <h3 className="text-xl sm:text-2xl font-semibold text-white">{pkg.price}</h3>
                    </div>
                    <span className="rounded-full bg-white/10 px-2 sm:px-3 py-1 sm:py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-200 whitespace-nowrap">
                      Paket
                    </span>
                  </div>
                  <p className="text-slate-300 mb-3 sm:mb-5 text-sm sm:text-base">{pkg.details}</p>
                  <ul className="space-y-2 sm:space-y-3 text-xs sm:text-sm text-slate-400">
                    {pkg.title === "Temel Web Sitesi" && [
                      "Özgün tasarım",
                      "Mobil uyumlu düzen",
                      "Hızlı iletişim formu"
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-300 mt-0.5" />
                        {item}
                      </li>
                    ))}
                    {pkg.title === "Kurumsal / Blog" && [
                      "SEO uyumlu içerik",
                      "Blog ve portföy sayfaları",
                      "Hız optimizasyonu"
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-300 mt-0.5" />
                        {item}
                      </li>
                    ))}
                    {pkg.title === "Özel Çözüm" && [
                      "E-Ticaret entegrasyonu",
                      "Üyelik / API bağlantısı",
                      "Özel animasyonlar"
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-300 mt-0.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 mt-4">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.25em] text-sky-300">İzmir</p>
                  <p className="text-xl font-semibold text-white">1000₺ - 4000₺ arası web sitesi paketleri</p>
                </div>
                <span className="rounded-full bg-emerald-400/10 px-3 py-2 text-sm font-semibold text-emerald-300">
                  Hızlı Teklif
                </span>
              </div>
              <p className="text-slate-400 mb-6">
                Bu paketler küçük işletmelerden kurumsal projelere kadar geniş kapsam sunar. Tasarım, içerik, SEO ve özel entegrasyonlar için hazır teklifler.
              </p>
              <Button asChild className="w-full bg-emerald-400 text-slate-950 hover:bg-emerald-300">
                <a
                  href="https://wa.me/905304799538?text=Merhaba%20%C3%96zg%C3%BCr%2C%20web%20sitesi%20i%C3%A7in%20teklif%20almak%20istiyorum.%20L%C3%BCTfen%20detayl%C4%B1%20bilgi%20g%C3%B6nderir%20misiniz?"
                  target="_blank"
                  rel="noreferrer"
                >
                  Teklif Al
                </a>
              </Button>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 mt-4">
              <p className="text-sm uppercase tracking-[0.25em] text-pink-300">Sosyal Medya</p>
              <div className="mt-4 flex items-center gap-4">
                <span className="grid h-12 w-12 place-items-center rounded-3xl bg-pink-500/10 text-pink-300">
                  <Instagram className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-white font-semibold">Instagram</p>
                  <a
                    href="https://www.instagram.com/ozgurgkk.0/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-300 hover:text-white transition"
                  >
                    @ozgurgkk.0
                  </a>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-slate-950/95 rounded-[2rem] border border-white/10 shadow-2xl p-6 sm:p-8"
          >
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
              <div>
                <Label htmlFor="name" className="text-gray-700 dark:text-gray-300">
                  Ad Soyad
                </Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Adınız Soyadınız"
                  value={formData.name}
                  onChange={handleChange}
                  className="mt-2 bg-slate-900 border border-white/10 text-white placeholder:text-slate-500 focus:border-sky-400"
                />
              </div>

              <div>
                <Label htmlFor="email" className="text-gray-700 dark:text-gray-300">
                  E-posta
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="ornek@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={!!user?.email}
                  className="mt-2 bg-slate-900 border border-white/10 text-white placeholder:text-slate-500 focus:border-sky-400"
                />
              </div>

              <div>
                <Label htmlFor="subject" className="text-gray-700 dark:text-gray-300">
                  Konu
                </Label>
                <Input
                  id="subject"
                  name="subject"
                  type="text"
                  placeholder="Mesajınızın konusu"
                  value={formData.subject}
                  onChange={handleChange}
                  className="mt-2 bg-slate-900 border border-white/10 text-white placeholder:text-slate-500 focus:border-sky-400"
                />
              </div>

              <div>
                <Label htmlFor="message" className="text-gray-700 dark:text-gray-300">
                  Mesaj
                </Label>
                <textarea
                  id="message"
                  name="message"
                  placeholder="Lütfen mesajınızı yazın..."
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  className="mt-1 sm:mt-2 w-full px-3 sm:px-4 py-2 sm:py-3 rounded-2xl bg-slate-900 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-400 text-sm"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
                {loading ? "Gönderiliyor..." : "Mesajı Gönder"}
              </Button>
            </form>
          </motion.div>
        </div>
      </div>
        </div>
      )}
    </AnimatePresence>
  );
}
