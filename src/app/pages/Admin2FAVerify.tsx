import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useTwoFactor } from "../context/TwoFactorContext";
import { apiClient } from "../lib/apiClient";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Loader2, ArrowRight, ShieldCheck, Key } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

/**
 * Admin 2FA Verify Sayfası
 */
export function Admin2FAVerify() {
  const navigate = useNavigate();
  const { twoFAToken, setTwoFAToken } = useTwoFactor();

  // Eğer zaten 2FA verified ise admin'e yönlendir
  useEffect(() => {
    if (twoFAToken) {
      navigate("/admin", { replace: true });
    }
  }, [twoFAToken, navigate]);

  const [verificationCode, setVerificationCode] = useState("");
  const [backupCode, setBackupCode] = useState("");
  const [showAuthenticator, setShowAuthenticator] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);

  const handleCloseAuthenticator = () => {
    setShowAuthenticator(false);
    setVerificationCode("");
  };

  useEffect(() => {
    if (!showAuthenticator) return;
    const t = window.setTimeout(() => {
      const first = document.querySelector('input[data-index="0"]') as HTMLInputElement | null;
      first?.focus();
    }, 0);
    return () => window.clearTimeout(t);
  }, [showAuthenticator]);

  /**
   * 2FA kodunu doğrula (Authenticator)
   */
  const handleVerifyCode = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setVerifyError("Lütfen 6 haneli kodu girin");
      return;
    }

    setVerifyLoading(true);
    setVerifyError(null);

    try {
      const data = await apiClient.post('/admin/2fa/verify-code', {
        code: verificationCode,
      }) as any;
      if (data.twoFAToken) {
        setTwoFAToken(data.twoFAToken);
        toast.success("Giriş başarılı! Hoş geldiniz.");
        navigate("/admin", { replace: true });
      }
    } catch (error: any) {
      setAttempts((prev) => prev + 1);
      setVerifyError(error.message);
      toast.error(error.message);
      
      if (attempts >= 4) {
        setVerifyError("Çok fazla hatalı deneme. Lütfen biraz bekleyin.");
      }
    } finally {
      setVerifyLoading(false);
    }
  };

  /**
   * Backup code'u doğrula
   */
  const handleVerifyBackupCode = async () => {
    if (!backupCode) {
      setVerifyError("Yedek kodunu girin");
      return;
    }

    setVerifyLoading(true);
    setVerifyError(null);

    try {
      const data = await apiClient.post('/admin/2fa/verify-recovery-code', {
        code: backupCode,
      }) as any;

      if (data.twoFAToken) {
        setTwoFAToken(data.twoFAToken);
        toast.success("Yedek kod doğrulandı. Lütfen yeni bir 2FA kurmayı unutmayın!");
        navigate("/admin", { replace: true });
      }
    } catch (error: any) {
      setVerifyError(error.message);
      toast.error(error.message);
    } finally {
      setVerifyLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-80px)] p-4">
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-xl shadow-2xl overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
            <CardHeader className="text-center pt-8">
              <div className="mx-auto w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mb-4">
                <ShieldCheck className="w-8 h-8 text-indigo-400" />
              </div>
              <CardTitle className="text-2xl font-bold text-white">İkinci Adım</CardTitle>
              <CardDescription className="text-slate-400">
                Güvenliğiniz için yedek kodunuzu ya da Authenticator kodunuzu girin.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6 pb-8">
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-center gap-2 text-sm text-slate-400">
                    <Key className="w-4 h-4" />
                    Yedek kod ile giriş
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase px-1">Yedek Kod</label>
                    <Input
                      type="text"
                      placeholder="XXXXXXXX"
                      value={backupCode}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setBackupCode(
                          e.target.value
                            .toUpperCase()
                            .replace(/[^A-Z0-9]/g, "")
                            .slice(0, 8)
                        )
                      }
                      className="h-12 bg-slate-800 border-slate-700 font-mono text-center tracking-widest"
                      autoFocus
                      disabled={verifyLoading}
                    />
                  </div>

                  <Button
                    onClick={handleVerifyBackupCode}
                    disabled={verifyLoading || !backupCode}
                    className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                  >
                    {verifyLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Yedek Kodu Doğrula"}
                  </Button>
                </div>

                {!showAuthenticator ? (
                  <Button
                    onClick={() => setShowAuthenticator(true)}
                    disabled={verifyLoading}
                    className="w-full h-12 bg-slate-800 hover:bg-slate-700 text-white font-semibold"
                  >
                    Authenticator kodu ile doğrula
                  </Button>
                ) : (
                  <>
                    <div className="h-px bg-slate-800" />

                    <div className="space-y-3">
                      <Button
                        onClick={handleCloseAuthenticator}
                        disabled={verifyLoading}
                        className="w-full h-12 bg-slate-800 hover:bg-slate-700 text-white font-semibold"
                      >
                        Kapat
                      </Button>

                      <div className="flex justify-center gap-2">
                        {[...Array(6)].map((_, i) => (
                          <Input
                            key={i}
                            type="text"
                            maxLength={1}
                            placeholder="•"
                            value={verificationCode[i] || ""}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                              const newCode = verificationCode.split("");
                              newCode[i] = e.target.value.replace(/\D/g, "");
                              setVerificationCode(newCode.join(""));
                              if (e.target.value && i < 5) {
                                const nextInput = document.querySelector(`input[data-index="${i + 1}"]`) as HTMLInputElement;
                                if (nextInput) nextInput.focus();
                              }
                            }}
                            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                              if (e.key === "Backspace" && !verificationCode[i] && i > 0) {
                                const prevInput = document.querySelector(`input[data-index="${i - 1}"]`) as HTMLInputElement;
                                if (prevInput) prevInput.focus();
                              }
                            }}
                            data-index={i}
                            className="w-12 h-14 text-center text-2xl font-bold bg-slate-800 border-slate-700 focus:border-indigo-500 transition-all"
                            disabled={verifyLoading || attempts >= 5}
                          />
                        ))}
                      </div>

                      <Button
                        onClick={handleVerifyCode}
                        disabled={verifyLoading || verificationCode.length !== 6 || attempts >= 5}
                        className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-all group"
                      >
                        {verifyLoading ? (
                          <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                        ) : (
                          <span className="flex items-center justify-center">
                            Doğrula ve Giriş Yap
                            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                          </span>
                        )}
                      </Button>

                      <button
                        onClick={() => navigate("/admin-2fa-setup?reset=1")}
                        className="w-full text-sm text-red-500/70 hover:text-red-400 transition-colors flex items-center justify-center gap-2 mt-2"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        Kodlarım çalışmıyor, yeniden kur
                      </button>
                    </div>
                  </>
                )}
              </div>

              {verifyError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
                  {verifyError}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
