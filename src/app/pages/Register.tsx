import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router";
import { motion } from "motion/react";
import { Mail, Lock, Eye, EyeOff, UserPlus, User, X } from "lucide-react";
import ReCAPTCHA from "react-google-recaptcha";
import { GoogleLogin } from "@react-oauth/google";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "../components/ui/dialog";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { processGoogleResponse } from "../lib/googleAuth";

export function Register() {
  const navigate = useNavigate();
  const { register, googleRegister } = useAuth();
  const recaptchaRef = useRef<any>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [openTerms, setOpenTerms] = useState(false);
  const [openPrivacy, setOpenPrivacy] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Detaylı validasyon
    if (!formData.name.trim()) {
      toast.error("Ad Soyad boş olamaz");
      return;
    }

    if (!formData.email.trim()) {
      toast.error("E-posta boş olamaz");
      return;
    }

    // Email format kontrolü
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error("Geçerli bir e-posta adresi girin");
      return;
    }

    if (!formData.password.trim()) {
      toast.error("Şifre boş olamaz");
      return;
    }

    if (!formData.confirmPassword.trim()) {
      toast.error("Şifre onayı boş olamaz");
      return;
    }

    if (formData.password.length < 6) {
      toast.error("Şifre en az 6 karakter olmalıdır");
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      toast.error("Şifreler eşleşmiyor");
      return;
    }

    // reCAPTCHA kontrolü
    const recaptchaToken = recaptchaRef.current?.getValue();
    if (!recaptchaToken) {
      toast.error("Lütfen 'Ben robot değilim' kutusunu işaretleyin");
      return;
    }

    setLoading(true);
    try {
      const success = await register(formData.name.trim(), formData.email.trim(), formData.password);
      if (success) {
        toast.success("Başarıyla kayıt oldunuz! 🎉");
        navigate("/");
      } else {
        toast.error("Bu e-posta zaten kayıtlı veya geçersiz bilgiler");
      }
    } catch (error) {
      toast.error("Kayıt olurken bir hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleGoogleRegister = async (credentialResponse: any) => {
    try {
      setLoading(true);
      const googleToken = processGoogleResponse(credentialResponse);
      const idToken = credentialResponse?.credential;
      if (!idToken) {
        toast.error("Google kimlik doğrulama verisi alınamadı");
        return;
      }
      const success = await googleRegister(idToken);
      
      if (success) {
        toast.success(`Hoş geldin ${googleToken.name}! 🎉`);
        navigate("/");
      } else {
        toast.error("Bu Google hesabıyla kayıt yapılamıyor. Lütfen normal kayıt veya farklı bir hesap deneyin.");
      }
    } catch (error) {
      console.error("Google register error:", error);
      toast.error("Google ile kayıt olurken bir hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Kullanım Şartları Modal */}
      <Dialog open={openTerms} onOpenChange={setOpenTerms}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950/95 border border-slate-700/50 shadow-2xl shadow-purple-500/10">
          <DialogHeader className="border-b border-slate-700/50 pb-4 bg-gradient-to-r from-purple-600/10 to-indigo-600/10">
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-indigo-300 to-purple-300 bg-clip-text text-transparent">
              📋 Kullanım Şartları
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 overflow-y-auto pr-4 text-slate-300 space-y-4 text-sm leading-relaxed scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-900">
            <div>
              <h3 className="text-lg font-bold text-indigo-300 mb-3">1. Genel Bilgilendirme</h3>
              <p>
                Bu web sitesini kullanan tüm ziyaretçiler aşağıdaki kullanım şartlarını kabul etmiş sayılır. Site yönetimi, önceden haber vermeksizin içeriklerde ve kullanım koşullarında değişiklik yapma hakkını saklı tutar.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-indigo-300 mb-3">2. İçerik Kullanımı ve Telif Hakları</h3>
              <p className="mb-3">Bu sitede bulunan:</p>
              <ul className="list-disc list-inside space-y-1 ml-2 mb-3 text-slate-400">
                <li>yazılar,</li>
                <li>görseller,</li>
                <li>logolar,</li>
                <li>tasarımlar,</li>
                <li>kod yapıları,</li>
                <li>medya içerikleri</li>
              </ul>
              <p className="mb-3">telif hakkı kapsamında korunmaktadır.</p>
              <p className="mb-3">İzinsiz:</p>
              <ul className="list-disc list-inside space-y-1 ml-2 mb-3 text-slate-400">
                <li>kopyalama,</li>
                <li>çoğaltma,</li>
                <li>ticari kullanım,</li>
                <li>yeniden yayınlama</li>
              </ul>
              <p>yasaktır.</p>
              <p className="mt-3">Kaynak belirtilmeden içerik paylaşılması durumunda yasal işlem başlatılabilir.</p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-indigo-300 mb-3">3. Kullanıcı Sorumluluğu</h3>
              <p className="mb-3">Kullanıcılar:</p>
              <ul className="list-disc list-inside space-y-1 ml-2 text-slate-400">
                <li>yürürlükteki yasalara uygun davranmayı,</li>
                <li>site güvenliğini tehdit edecek işlemler yapmamayı,</li>
                <li>spam, bot, saldırı veya zararlı yazılım kullanmamayı kabul eder.</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-bold text-indigo-300 mb-3">4. Yorumlar ve Kullanıcı İçerikleri</h3>
              <p className="mb-3">Kullanıcıların yaptığı yorumlardan ve paylaşımlarından kullanıcıların kendisi sorumludur.</p>
              <p className="mb-3">Aşağıdaki içerikler kaldırılabilir:</p>
              <ul className="list-disc list-inside space-y-1 ml-2 mb-3 text-slate-400">
                <li>hakaret,</li>
                <li>nefret söylemi,</li>
                <li>yasa dışı içerik,</li>
                <li>spam,</li>
                <li>telif ihlali oluşturan paylaşımlar.</li>
              </ul>
              <p>Site yönetimi içerikleri kaldırma veya kullanıcı erişimini engelleme hakkına sahiptir.</p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-indigo-300 mb-3">5. Üyelik Sözleşmesi</h3>
              <p className="mb-3">Siteye üye olan kullanıcılar:</p>
              <ul className="list-disc list-inside space-y-1 ml-2 mb-3 text-slate-400">
                <li>doğru bilgi vermeyi,</li>
                <li>hesap güvenliğini korumayı,</li>
                <li>hesaplarını üçüncü kişilerle paylaşmamayı kabul eder.</li>
              </ul>
              <p>Kuralları ihlal eden hesaplar askıya alınabilir veya silinebilir.</p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-indigo-300 mb-3">6. Reklam Politikası</h3>
              <p className="mb-3">Web sitesinde:</p>
              <ul className="list-disc list-inside space-y-1 ml-2 mb-3 text-slate-400">
                <li>sponsorlu içerikler,</li>
                <li>reklam bannerları,</li>
                <li>iş ortaklığı bağlantıları (affiliate linkler)</li>
              </ul>
              <p className="mb-3">yer alabilir.</p>
              <p>Reklam içeriklerinden doğabilecek üçüncü taraf sorumlulukları ilgili firmalara aittir.</p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-indigo-300 mb-3">7. Dış Bağlantılar</h3>
              <p>Sitede üçüncü taraf web sitelerine bağlantılar bulunabilir. Bu sitelerin içeriklerinden veya gizlilik uygulamalarından sorumluluk kabul edilmez.</p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-indigo-300 mb-3">8. Hizmet Değişiklikleri</h3>
              <p className="mb-3">Site yönetimi:</p>
              <ul className="list-disc list-inside space-y-1 ml-2 text-slate-400">
                <li>hizmetleri değiştirme,</li>
                <li>geçici olarak durdurma,</li>
                <li>tamamen kaldırma hakkını saklı tutar.</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-bold text-indigo-300 mb-3">9. DMCA ve İçerik Kaldırma Talepleri</h3>
              <p className="mb-3">Telif hakkınızı ihlal eden bir içerik bulunduğunu düşünüyorsanız bizimle iletişime geçebilirsiniz.</p>
              <p className="mb-3">Başvuruda:</p>
              <ul className="list-disc list-inside space-y-1 ml-2 mb-3 text-slate-400">
                <li>içerik bağlantısı,</li>
                <li>telif kanıtı,</li>
                <li>iletişim bilgileriniz</li>
              </ul>
              <p>yer almalıdır.</p>
              <p className="mt-3">Doğrulanan içerikler kaldırılacaktır.</p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-indigo-300 mb-3">10. Sorumluluk Reddi</h3>
              <p>Sitedeki içerikler yalnızca bilgilendirme amaçlıdır. İçeriklerin doğruluğu veya güncelliği konusunda kesin garanti verilmez.</p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-indigo-300 mb-3">11. İletişim</h3>
              <p>Sorularınız için iletişim sayfasından bizimle ulaşabilirsiniz.</p>
            </div>
          </div>

          <div className="border-t border-slate-700/50 mt-4 pt-4 bg-gradient-to-r from-slate-900/50 to-slate-950/50 flex justify-end gap-3">
            <Button
              type="button"
              onClick={() => setOpenTerms(false)}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold px-8 py-2 rounded-lg transition-all duration-300 shadow-lg shadow-green-500/20"
            >
              ✓ Okudum
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Gizlilik Politikası Modal */}
      <Dialog open={openPrivacy} onOpenChange={setOpenPrivacy}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950/95 border border-slate-700/50 shadow-2xl shadow-blue-500/10">
          <DialogHeader className="border-b border-slate-700/50 pb-4 bg-gradient-to-r from-blue-600/10 to-cyan-600/10">
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text text-transparent">
              🔒 Gizlilik Politikası
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto pr-4 text-slate-300 space-y-4 text-sm leading-relaxed scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-900">
            <div>
              <h3 className="text-lg font-bold text-cyan-300 mb-3">1. Toplanan Veriler</h3>
              <p className="mb-3">Web sitemizi kullandığınızda aşağıdaki bilgiler toplanabilir:</p>
              <ul className="list-disc list-inside space-y-1 ml-2 text-slate-400">
                <li>ad soyad,</li>
                <li>kullanıcı adı,</li>
                <li>e-posta adresi,</li>
                <li>IP adresi,</li>
                <li>cihaz bilgileri,</li>
                <li>tarayıcı verileri,</li>
                <li>çerez verileri.</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-bold text-cyan-300 mb-3">2. Verilerin Kullanım Amaçları</h3>
              <p className="mb-3">Toplanan bilgiler:</p>
              <ul className="list-disc list-inside space-y-1 ml-2 mb-3 text-slate-400">
                <li>kullanıcı deneyimini geliştirmek,</li>
                <li>güvenliği sağlamak,</li>
                <li>analiz yapmak,</li>
                <li>iletişim kurmak,</li>
                <li>hizmet kalitesini artırmak</li>
              </ul>
              <p>amacıyla kullanılabilir.</p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-cyan-300 mb-3">3. Çerez Politikası (Cookies)</h3>
              <p className="mb-3">Sitemiz kullanıcı deneyimini geliştirmek amacıyla çerezler kullanır.</p>
              <p className="mb-3">Çerezler:</p>
              <ul className="list-disc list-inside space-y-1 ml-2 mb-3 text-slate-400">
                <li>oturum yönetimi,</li>
                <li>analiz,</li>
                <li>tercih kayıtları,</li>
                <li>reklam optimizasyonu</li>
              </ul>
              <p>için kullanılabilir.</p>
              <p className="mt-3">Tarayıcı ayarlarınızdan çerezleri devre dışı bırakabilirsiniz.</p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-cyan-300 mb-3">4. KVKK ve GDPR Uyumluluğu</h3>
              <p className="mb-3">Web sitemiz:</p>
              <ul className="list-disc list-inside space-y-1 ml-2 mb-3 text-slate-400">
                <li>6698 Sayılı KVKK,</li>
                <li>Avrupa Birliği GDPR düzenlemelerine</li>
              </ul>
              <p className="mb-3">uygun şekilde kullanıcı verilerini korumayı hedeflemektedir.</p>
              <p className="mb-3">Kullanıcılar:</p>
              <ul className="list-disc list-inside space-y-1 ml-2 text-slate-400">
                <li>veri talep etme,</li>
                <li>düzeltme,</li>
                <li>silme,</li>
                <li>işlemeyi sınırlandırma</li>
              </ul>
              <p className="mt-3">haklarına sahiptir.</p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-cyan-300 mb-3">5. Veri Güvenliği</h3>
              <p className="mb-3">Kişisel verilerin korunması için gerekli teknik ve idari güvenlik önlemleri uygulanmaktadır.</p>
              <p>Ancak internet üzerinden yapılan veri aktarımının tamamen güvenli olduğu garanti edilemez.</p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-cyan-300 mb-3">6. Üçüncü Taraf Hizmetleri</h3>
              <p className="mb-3">Web sitemizde aşağıdaki üçüncü taraf servisler kullanılabilir:</p>
              <ul className="list-disc list-inside space-y-1 ml-2 mb-3 text-slate-400">
                <li>analiz araçları,</li>
                <li>reklam servisleri,</li>
                <li>sosyal medya entegrasyonları,</li>
                <li>istatistik hizmetleri.</li>
              </ul>
              <p>Bu servislerin kendi gizlilik politikaları geçerlidir.</p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-cyan-300 mb-3">7. Reklam ve Sponsorlu İçerikler</h3>
              <p className="mb-3">Sitemizde gösterilen reklamlar çerez teknolojileri kullanabilir.</p>
              <p>Üçüncü taraf reklam sağlayıcıları kullanıcı davranışlarını analiz edebilir.</p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-cyan-300 mb-3">8. Veri Saklama Süresi</h3>
              <p>Kişisel veriler yalnızca gerekli süre boyunca saklanır ve süre sonunda silinir veya anonim hale getirilir.</p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-cyan-300 mb-3">9. Kullanıcı Hakları</h3>
              <p className="mb-3">Kullanıcılar:</p>
              <ul className="list-disc list-inside space-y-1 ml-2 text-slate-400">
                <li>hangi verilerin toplandığını öğrenme,</li>
                <li>verileri düzeltme,</li>
                <li>verileri silme,</li>
                <li>veri işlemeye itiraz etme</li>
              </ul>
              <p className="mt-3">haklarına sahiptir.</p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-cyan-300 mb-3">10. Politika Güncellemeleri</h3>
              <p>Bu gizlilik politikası gerektiğinde güncellenebilir. Güncel sürüm her zaman web sitesinde yayınlanır.</p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-cyan-300 mb-3">11. İletişim</h3>
              <p>Gizlilik politikasıyla ilgili tüm sorular için iletişim sayfasından bize ulaşabilirsiniz.</p>
            </div>
          </div>

          <div className="border-t border-slate-700/50 mt-4 pt-4 bg-gradient-to-r from-slate-900/50 to-slate-950/50 flex justify-end gap-3">
            <Button
              type="button"
              onClick={() => setOpenPrivacy(false)}
              className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold px-8 py-2 rounded-lg transition-all duration-300 shadow-lg shadow-blue-500/20"
            >
              ✓ Okudum
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Register Form */}
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center py-12 px-4 bg-gradient-to-b from-slate-950 via-slate-950 to-indigo-950/40">
      <div className="w-full max-w-md relative">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-slate-950/50 border border-slate-800/70 rounded-3xl shadow-2xl p-8 md:p-10 backdrop-blur-xl"
        >
          {/* Logo/Icon */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-16 h-16 bg-gradient-to-br from-purple-600 to-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-purple-500/20"
          >
            <UserPlus className="w-8 h-8 text-white" />
          </motion.div>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center mb-8"
          >
            <h2 className="text-3xl font-bold text-indigo-200 mb-2">Aramıza Katıl!</h2>
            <p className="text-slate-400">Yeni bir hesap oluştur</p>
          </motion.div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Label htmlFor="name" className="text-slate-300">Ad Soyad</Label>
              <div className="relative mt-2">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Adınız Soyadınız"
                  value={formData.name}
                  onChange={handleChange}
                  className="pl-10 h-12 bg-slate-900/40 border-slate-800 text-slate-100 placeholder:text-slate-500 focus-visible:ring-indigo-500/40"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Label htmlFor="email" className="text-slate-300">E-posta</Label>
              <div className="relative mt-2">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="ornek@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="pl-10 h-12 bg-slate-900/40 border-slate-800 text-slate-100 placeholder:text-slate-500 focus-visible:ring-indigo-500/40"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Label htmlFor="password" className="text-slate-300">Şifre</Label>
              <div className="relative mt-2">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="pl-10 pr-10 h-12 bg-slate-900/40 border-slate-800 text-slate-100 placeholder:text-slate-500 focus-visible:ring-indigo-500/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
            >
              <Label htmlFor="confirmPassword" className="text-slate-300">Şifre Tekrar</Label>
              <div className="relative mt-2">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="pl-10 pr-10 h-12 bg-slate-900/40 border-slate-800 text-slate-100 placeholder:text-slate-500 focus-visible:ring-indigo-500/40"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <label className="flex items-start gap-2">
                <input type="checkbox" className="mt-1 rounded border-slate-700 bg-slate-900/50" required />
                <span className="text-sm text-slate-400">
                  <button
                    type="button"
                    onClick={() => setOpenTerms(true)}
                    className="text-indigo-300 hover:text-indigo-200 underline"
                  >
                    Kullanım Şartları
                  </button>
                  {'\''}nı 
                  ve{" "}
                  <button
                    type="button"
                    onClick={() => setOpenPrivacy(true)}
                    className="text-indigo-300 hover:text-indigo-200 underline"
                  >
                    Gizlilik Politikası
                  </button>
                  {'\''}nı 
                  okudum ve kabul ediyorum
                </span>
              </label>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              className="flex justify-center"
            >
              <ReCAPTCHA
                ref={recaptchaRef}
                sitekey="6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI"
                theme="dark"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
            >
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <UserPlus className="w-5 h-5" />
                {loading ? "Kayıt Yapılıyor..." : "Kayıt Ol"}
              </Button>
            </motion.div>

            {/* Divider */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1 }}
              className="flex items-center gap-3"
            >
              <div className="flex-1 h-px bg-slate-800"></div>
              <span className="text-sm text-slate-500">VEYA</span>
              <div className="flex-1 h-px bg-slate-800"></div>
            </motion.div>

            {/* Google Register Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 }}
              className="flex justify-center"
            >
              <GoogleLogin
                onSuccess={handleGoogleRegister}
                onError={() => toast.error("Google ile kayıt olurken bir hata oluştu")}
                theme="filled_black"
                shape="rectangular"
                text="signup_with"
              />
            </motion.div>
          </form>

          {/* Login Link */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="mt-6 text-center"
          >
            <p className="text-slate-400">
              Zaten hesabın var mı?{" "}
              <Link to="/login" className="text-indigo-300 hover:text-indigo-200 font-medium">
                Giriş Yap
              </Link>
            </p>
          </motion.div>
        </motion.div>

        {/* Decorative Elements */}
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.4, 0.2]
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
          }}
          className="absolute top-10 right-10 w-72 h-72 bg-purple-600/30 rounded-full blur-3xl -z-10"
        />
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            delay: 1
          }}
          className="absolute bottom-10 left-10 w-64 h-64 bg-indigo-600/30 rounded-full blur-3xl -z-10"
        />
      </div>
    </div>
    </>
  );
}
