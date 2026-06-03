import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router";
import { motion } from "motion/react";
import { Mail, Lock, Eye, EyeOff, LogIn, AlertCircle } from "lucide-react";
import ReCAPTCHA from "react-google-recaptcha";
import { GoogleLogin } from "@react-oauth/google";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { processGoogleResponse } from "../lib/googleAuth";

export function Login() {
  const navigate = useNavigate();
  const { login, googleLogin } = useAuth();
  const recaptchaRef = useRef<any>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [adminLoggedOut, setAdminLoggedOut] = useState(false);

  // Logout uyarısı (admin veya normal hesap)
  useEffect(() => {
    const warning = localStorage.getItem("deviceLogoutWarning");
    if (warning) {
      try {
        const parsed = JSON.parse(warning);
        setAdminLoggedOut(true);
        toast.warning(`⚠️ ${parsed.message}`);
        localStorage.removeItem("deviceLogoutWarning");
      } catch (error) {
        console.error("Warning parse hatası:", error);
      }
    }
  }, []);

  const handleGoogleLogin = async (credentialResponse: any) => {
    try {
      setLoading(true);
      const googleToken = processGoogleResponse(credentialResponse);
      const idToken = credentialResponse?.credential;
      if (!idToken) {
        toast.error("Google kimlik doğrulama verisi alınamadı");
        return;
      }

      const success = await googleLogin(idToken);
      if (success) {
        toast.success(`Hoş geldin ${googleToken.name}! 🎉`);
        navigate("/");
      } else {
        toast.error("Bu Google hesabıyla eşleşen bir kayıt bulunamadı. Lütfen önce kayıt olun.");
      }
    } catch (error) {
      console.error("Google login error:", error);
      toast.error("Google ile giriş yapılırken bir hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Detaylı validasyon
    if (!email.trim()) {
      toast.error("E-posta boş olamaz");
      return;
    }

    if (!password.trim()) {
      toast.error("Şifre boş olamaz");
      return;
    }

    // Email format kontrolü
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Geçerli bir e-posta adresi girin");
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
      const success = await login(email.trim(), password);
      if (success) {
        toast.success("Başarıyla giriş yapıldı! 🎉");
        navigate("/");
      } else {
        // Kullanıcıyı bul ve bloke/rate limiting kontrolü yap
        const users = JSON.parse(localStorage.getItem("users") || "[]");
        const foundUser = users.find((u: any) => u.email === email.trim());

        if (foundUser) {
          if (foundUser.isBlocked) {
            toast.error("Hesabınız bloke edilmiştir. Lütfen yönetici ile iletişime geçin.");
          } else if (foundUser.blockedUntil && foundUser.blockedUntil > Date.now()) {
            const remainingMinutes = Math.ceil((foundUser.blockedUntil - Date.now()) / (60 * 1000));
            toast.error(`Çok fazla başarısız giriş denemesi. ${remainingMinutes} dakika sonra tekrar deneyin.`);
          } else {
            toast.error("E-posta veya şifre yanlış");
          }
        } else {
          toast.error("E-posta veya şifre yanlış");
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Giriş yapılırken bir hata oluştu";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center py-12 px-4 bg-gradient-to-b from-slate-950 via-slate-950 to-indigo-950/40">
      <div className="w-full max-w-md relative">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-slate-950/50 border border-slate-800/70 rounded-3xl shadow-2xl p-8 md:p-10 backdrop-blur-xl"
        >
          {/* Logout Warning */}
          {adminLoggedOut && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-orange-900/20 border border-orange-800/60 rounded-lg flex items-start gap-3"
            >
              <AlertCircle className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-orange-100">
                  Hesap Güvenliği
                </p>
                <p className="text-xs text-orange-200/90 mt-1">
                  Hesabınız başka bir cihazdan açıldığı için güvenlik nedeniyle çıkış yapıldı. Lütfen tekrar giriş yapın.
                </p>
              </div>
            </motion.div>
          )}

          {/* Logo/Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-500/20"
          >
            <LogIn className="w-8 h-8 text-white" />
          </motion.div>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center mb-8"
          >
            <h2 className="text-3xl font-bold text-indigo-200 mb-2">Hoş Geldin!</h2>
            <p className="text-slate-400">Hesabına giriş yap</p>
          </motion.div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Label htmlFor="email" className="text-slate-300">E-posta</Label>
              <div className="relative mt-2">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="ornek@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-12 bg-slate-900/40 border-slate-800 text-slate-100 placeholder:text-slate-500 focus-visible:ring-indigo-500/40"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Label htmlFor="password" className="text-slate-300">Şifre</Label>
              <div className="relative mt-2">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="flex items-center justify-between"
            >
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded border-slate-700 bg-slate-900/50" />
                <span className="text-sm text-slate-400">Beni hatırla</span>
              </label>
              <Link to="/forgot-password" className="text-sm text-indigo-300 hover:text-indigo-200 font-medium transition-colors">
                Şifremi unuttum?
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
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
              transition={{ delay: 0.8 }}
            >
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <LogIn className="w-5 h-5" />
                {loading ? "Giriş Yapılıyor..." : "Giriş Yap"}
              </Button>
            </motion.div>

            {/* Divider */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="flex items-center gap-3"
            >
              <div className="flex-1 h-px bg-slate-800"></div>
              <span className="text-sm text-slate-500">VEYA</span>
              <div className="flex-1 h-px bg-slate-800"></div>
            </motion.div>

            {/* Google Login Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
              className="flex justify-center"
            >
              <GoogleLogin
                onSuccess={handleGoogleLogin}
                onError={() => toast.error("Google ile giriş yapılırken bir hata oluştu")}
                theme="filled_black"
                shape="rectangular"
                text="signin_with"
              />
            </motion.div>
          </form>

          {/* Sign Up Link */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-6 text-center"
          >
            <p className="text-slate-400">
              Hesabın yok mu?{" "}
              <Link to="/register" className="text-indigo-300 hover:text-indigo-200 font-medium">
                Kayıt Ol
              </Link>
            </p>
          </motion.div>
        </motion.div>

        {/* Decorative Elements */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
          }}
          className="absolute top-20 left-10 w-64 h-64 bg-indigo-600/30 rounded-full blur-3xl -z-10"
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.4, 0.2]
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            delay: 1
          }}
          className="absolute bottom-20 right-10 w-80 h-80 bg-purple-600/30 rounded-full blur-3xl -z-10"
        />
      </div>
    </div>
  );
}
