import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { motion } from "motion/react";
import { Mail, Lock, ArrowLeft, CheckCircle2, Key } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";

type Step = "email" | "code" | "password" | "success";

export function ForgotPassword() {
  const navigate = useNavigate();
  const { requestPasswordReset, verifyResetCode, resetPassword } = useAuth();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim()) {
      toast.error("E-posta adresi boş olamaz");
      return;
    }

    setLoading(true);
    try {
      const result = await requestPasswordReset(email.trim());
      if (result.success) {
        toast.success("Onay kodu e-posta gönderildi! 📧");
        setStep("code");
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("İstek gönderilirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!resetCode.trim()) {
      toast.error("Onay kodunu girin");
      return;
    }

    setLoading(true);
    try {
      const isValid = await verifyResetCode(email.trim(), resetCode.trim());
      if (isValid) {
        toast.success("Onay kodu doğrulandı! ✓");
        setStep("password");
      } else {
        toast.error("Onay kodu geçersiz veya süresi dolmuş");
      }
    } catch (error) {
      toast.error("Doğrulama başarısız");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newPassword.trim()) {
      toast.error("Yeni şifre boş olamaz");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("Şifre en az 6 karakter olmalıdır");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Şifreler eşleşmiyor");
      return;
    }

    setLoading(true);
    try {
      const success = await resetPassword(email.trim(), newPassword);
      if (success) {
        toast.success("Şifreniz başarıyla değiştirildi! 🔒");
        setStep("success");
      } else {
        toast.error("Şifre değiştirilirken hata oluştu");
      }
    } catch (error) {
      toast.error("Şifre sıfırlama başarısız");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl p-8 md:p-10"
        >
          {/* Header */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-6"
          >
            {step === "success" ? (
              <CheckCircle2 className="w-8 h-8 text-white" />
            ) : step === "code" ? (
              <Key className="w-8 h-8 text-white" />
            ) : (
              <Mail className="w-8 h-8 text-white" />
            )}
          </motion.div>

          {/* Header Text */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center mb-8"
          >
            {step === "success" ? (
              <>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Başarılı! ✨</h2>
                <p className="text-gray-600">Şifreniz sıfırlanmıştır</p>
              </>
            ) : step === "password" ? (
              <>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Yeni Şifre</h2>
                <p className="text-gray-600">Güvenli bir şifre belirleyin</p>
              </>
            ) : step === "code" ? (
              <>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Onay Kodu</h2>
                <p className="text-gray-600">E-posta adresine gönderilen kodu girin</p>
              </>
            ) : (
              <>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Şifremi Unuttum</h2>
                <p className="text-gray-600">Hesabınızı kurtarın</p>
              </>
            )}
          </motion.div>

          {/* Coming Soon Notice */}
          {step === "email" && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg"
            >
              <p className="text-amber-900 text-sm text-center">
                <span className="font-semibold">⚠️ Yakında Eklenecek:</span> Şifre sıfırlama özelliği hemen müsait değildir. Lütfen admin ile iletişime geçiniz.
              </p>
            </motion.div>
          )}

          {/* Form Content */}
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {step === "success" ? (
              <div className="space-y-6">
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-gray-700 text-center">
                    Şifreniz başarıyla değiştirildi. Yeni şifrenizle giriş yapabilirsiniz.
                  </p>
                </div>
                <Button
                  onClick={() => navigate("/login")}
                  className="w-full bg-indigo-600 hover:bg-indigo-700"
                >
                  Giriş Sayfasına Git
                </Button>
              </div>
            ) : step === "password" ? (
              <form onSubmit={handleResetPassword} className="space-y-6">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <Label htmlFor="newPassword" className="text-gray-700">Yeni Şifre</Label>
                  <div className="relative mt-2">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="newPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="Yeni şifre"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="pl-10 h-12"
                    />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <Label htmlFor="confirmPassword" className="text-gray-700">Şifreyi Onayla</Label>
                  <div className="relative mt-2">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="confirmPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="Şifreyi tekrar girin"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="pl-10 h-12"
                    />
                  </div>
                </motion.div>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={(e) => setShowPassword(e.target.checked)}
                    className="w-4 h-4 rounded"
                  />
                  <span className="text-sm text-gray-600">Şifreyi göster</span>
                </label>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-700"
                >
                  {loading ? "Değiştiriliyor..." : "Şifreyi Değiştir"}
                </Button>
              </form>
            ) : step === "code" ? (
              <form onSubmit={handleVerifyCode} className="space-y-6">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <Label htmlFor="code" className="text-gray-700">Onay Kodu</Label>
                  <Input
                    id="code"
                    placeholder="6 haneli kodu girin"
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    maxLength={6}
                    className="mt-2 h-12 text-center text-2xl tracking-widest font-mono"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    E-posta adresinize gönderilen 6 haneli kodu girin
                  </p>
                </motion.div>

                <Button
                  type="submit"
                  disabled={loading || resetCode.length !== 6}
                  className="w-full bg-indigo-600 hover:bg-indigo-700"
                >
                  {loading ? "Doğrulanıyor..." : "Kodu Doğrula"}
                </Button>

                <button
                  type="button"
                  onClick={() => setStep("email")}
                  className="w-full text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                >
                  Önceki Adıma Dön
                </button>
              </form>
            ) : (
              <form onSubmit={handleRequestReset} className="space-y-6">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <Label htmlFor="email" className="text-gray-700">E-posta Adresi</Label>
                  <div className="relative mt-2">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="ornek@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 h-12"
                    />
                  </div>
                </motion.div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-700"
                >
                  {loading ? "Gönderiliyor..." : "Onay Kodu Gönder"}
                </Button>
              </form>
            )}
          </motion.div>

          {/* Footer Links */}
          {step === "success" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-8 pt-6 border-t border-gray-200 text-center"
            >
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Giriş Yap
              </Link>
            </motion.div>
          )}

          {step !== "success" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-8 pt-6 border-t border-gray-200 text-center"
            >
              <p className="text-sm text-gray-600 mb-2">
                Hesabınız mi var?
              </p>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Giriş Sayfasına Dön
              </Link>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
