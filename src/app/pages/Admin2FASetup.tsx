import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { useTwoFactor } from "../context/TwoFactorContext";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Alert, AlertDescription } from "../components/ui/alert";
import { Input } from "../components/ui/input";
import { Loader2, Copy, Check, AlertTriangle, QrCode, ShieldCheck, ArrowRight, Key } from "lucide-react";
import { toast } from "sonner";

/**
 * Admin 2FA Setup Sayfası
 * - QR code göster
 * - Authenticator'dan kod taraması yap
 */
export function Admin2FASetup() {
  const navigate = useNavigate();
  const { startSetup, setup, setupLoading, setupError, verifyCode, verifyWithRecoveryCode, verifyLoading, verifyError, status, statusLoading } = useTwoFactor();

  const [stage, setStage] = useState<"start" | "qrcode" | "verify" | "backup">("start");
  const [verificationCode, setVerificationCode] = useState("");
  const [useRecoveryCode, setUseRecoveryCode] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const hasAutoStartedRef = useRef(false);

  // Sayfaya gelince otomatik QR üret (ilk kurulum veya reset)
  useEffect(() => {
    // Eğer zaten bir setup varsa veya yükleniyorsa başlama
    if (setup || setupLoading || statusLoading) return;
    if (hasAutoStartedRef.current) return;
    if (stage !== "start") return;

    hasAutoStartedRef.current = true;
    startSetup().then((setupData) => {
      if (setupData) {
        setStage("qrcode");
      } else {
        hasAutoStartedRef.current = false;
      }
    });
  }, [stage, setup, setupLoading, statusLoading, startSetup]);

  /**
   * Setup başlat
   */
  const handleStartSetup = async () => {
    const setupData = await startSetup();
    if (setupData) {
      setStage("qrcode");
    }
  };

  /**
   * 2FA kodunu doğrula
   */
  const handleVerifyCode = async () => {
    if (setup) {
      const token = useRecoveryCode
        ? await verifyWithRecoveryCode(setup.secret, recoveryCode, setup.backupCodes)
        : await verifyCode(setup.secret, verificationCode, setup.backupCodes);
      if (token) {
        toast.success("2FA başarıyla aktifleştirildi!");
        setStage("backup");
      }
    }
  };

  /**
   * Manuel secret kopyala
   */
  const handleCopySecret = () => {
    if (setup?.secret) {
      navigator.clipboard.writeText(setup.secret);
      toast.success("Secret key panoya kopyalandı");
    }
  };


  /**
   * Backup code'u clipboard'a kopyala
   */
  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  /**
   * Backup codes'ı indir (txt file)
   */
  const downloadBackupCodes = () => {
    if (!setup?.backupCodes) return;

    const content = `2FA Backup Codes
Generated: ${new Date().toLocaleString("tr-TR")}

IMPORTANT: Save these codes in a safe place!
Each code can only be used once.

${setup.backupCodes.map((code, i) => `${i + 1}. ${code}`).join("\n")}`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "backup-codes.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  /**
   * Tamamla
   */
  const handleComplete = () => {
    navigate("/admin");
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-80px)] p-4">
      <div className="w-full max-w-md">
        {/* Stage 1: Start */}
        {stage === "start" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-xl shadow-2xl">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mb-4">
                  <ShieldCheck className="w-8 h-8 text-indigo-400" />
                </div>
                <CardTitle className="text-2xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                  Güvenlik Kurulumu
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Admin panelini korumak için iki faktörlü doğrulamayı aktifleştirin.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                    <QrCode className="w-5 h-5 text-indigo-400 mt-0.5" />
                    <div className="text-sm text-slate-300">
                      Google Authenticator veya Authy gibi bir uygulama gereklidir.
                    </div>
                  </div>
                </div>

                <Button
                  onClick={handleStartSetup}
                  disabled={setupLoading || statusLoading || !status}
                  className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-all"
                >
                  {setupLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      Kuruluma Başla
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>

                {setupError && (
                  <Alert variant="destructive" className="bg-red-500/10 border-red-500/20 text-red-400">
                    <AlertDescription>{setupError}</AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Stage 2: QR Code */}
        {stage === "qrcode" && setup && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-xl shadow-2xl">
              <CardHeader className="text-center">
                <CardTitle className="text-xl font-bold">Uygulamayı Bağlayın</CardTitle>
                <CardDescription>
                  Aşağıdaki QR kodu telefonunuzdaki Authenticator uygulamasına taratın.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-white p-3 rounded-2xl mx-auto w-fit shadow-inner">
                  <img src={setup.qrCode} alt="2FA QR Code" className="w-48 h-48" />
                </div>

                <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700 space-y-2">
                  <div className="text-xs text-slate-500 uppercase font-bold">Kurulum Anahtarı (Manuel)</div>
                  <div className="flex items-center justify-between gap-2">
                    <code className="text-indigo-300 font-mono text-sm break-all select-all">
                      {setup.secret}
                    </code>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-slate-400 hover:text-white"
                      onClick={handleCopySecret}
                      title="Anahtarı Kopyala"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-[10px] text-slate-500 italic">
                    QR kodu taratamıyorsanız, uygulamanızdaki "Kurulum Anahtarı Girin" kısmına bu kodu yazın.
                  </p>
                </div>

                <Button
                  onClick={() => setStage("verify")}
                  className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                >
                  Kod Aldım, Devam Et
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Stage 3: Verify */}
        {stage === "verify" && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-xl shadow-2xl">
              <CardHeader className="text-center">
                <CardTitle className="text-xl font-bold">Son Adım: Doğrulama</CardTitle>
                <CardDescription>
                  Uygulamanın ürettiği 6 haneli kodu girin.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  {!useRecoveryCode ? (
                    <Input
                      type="text"
                      placeholder="000 000"
                      maxLength={6}
                      value={verificationCode}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setVerificationCode(e.target.value.replace(/\D/g, ""))}
                      className="h-14 text-center text-3xl tracking-[0.5em] font-bold bg-slate-800 border-slate-700 focus:ring-indigo-500"
                      autoFocus
                    />
                  ) : (
                    <Input
                      type="text"
                      placeholder="XXXXXXXX"
                      maxLength={8}
                      value={recoveryCode}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRecoveryCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8))}
                      className="h-14 text-center text-3xl tracking-[0.35em] font-bold bg-slate-800 border-slate-700 focus:ring-indigo-500"
                      autoFocus
                    />
                  )}
                </div>

                {verifyError && (
                  <Alert variant="destructive" className="bg-red-500/10 border-red-500/20 text-red-400 text-center">
                    <AlertDescription>{verifyError}</AlertDescription>
                  </Alert>
                )}

                <Button
                  onClick={handleVerifyCode}
                  disabled={
                    verifyLoading ||
                    (!useRecoveryCode && verificationCode.length !== 6) ||
                    (useRecoveryCode && recoveryCode.length !== 8)
                  }
                  className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                >
                  {verifyLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Kurulumu Tamamla"}
                </Button>

                <button
                  onClick={() => setUseRecoveryCode((p) => !p)}
                  className="w-full text-sm text-slate-500 hover:text-indigo-400 transition-colors flex items-center justify-center gap-2"
                >
                  <Key className="w-4 h-4" />
                  {useRecoveryCode ? "Authenticator koduna geri dön" : "Yedek kod kullan"}
                </button>

                <button 
                  onClick={() => setStage("qrcode")}
                  className="w-full text-sm text-slate-500 hover:text-slate-300 transition-colors"
                >
                  QR Kodu tekrar göster
                </button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Stage 4: Backup Codes */}
        {stage === "backup" && setup && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-xl shadow-2xl">
              <CardHeader className="text-center">
                <CardTitle className="text-xl font-bold text-emerald-400">Kurulum Başarılı!</CardTitle>
                <CardDescription>
                  Bu yedek kodları güvenli bir yerde saklayın.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert className="bg-amber-500/10 border-amber-500/20 text-amber-400">
                  <AlertTriangle className="w-4 h-4" />
                  <AlertDescription className="text-xs">
                    Cihazınızı kaybederseniz bu kodlar olmadan hesabınıza erişemezsiniz.
                  </AlertDescription>
                </Alert>

                <div className="grid grid-cols-2 gap-2 p-3 bg-slate-800/50 rounded-xl border border-slate-700 font-mono text-sm">
                  {setup.backupCodes.map((code, i) => (
                    <div key={i} className="flex items-center justify-between p-2 rounded bg-slate-900/50">
                      <span>{code}</span>
                      <button onClick={() => copyToClipboard(code)} className="text-slate-500 hover:text-white">
                        {copiedCode === code ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" onClick={downloadBackupCodes} className="flex-1 border-slate-700">
                    İndir (.txt)
                  </Button>
                  <Button onClick={handleComplete} className="flex-1 bg-indigo-600 hover:bg-indigo-700">
                    Panele Git
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
