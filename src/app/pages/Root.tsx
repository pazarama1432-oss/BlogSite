import { Outlet, useLocation } from "react-router";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { Toaster } from "../components/ui/sonner";
import { VantaBackground } from "../components/VantaBackground";
import { useAuth } from "../context/AuthContext";
import { useEffect } from "react";
import { toast } from "sonner";
import { motion } from "motion/react";
import { Wrench, Clock, Mail } from "lucide-react";

export function Root() {
  const location = useLocation();
  const { user, logout, isUserBlocked, isMaintenanceMode } = useAuth();
  const hideFooter = ["/login", "/register"].includes(location.pathname);
  const isMaintenance = isMaintenanceMode();

  // Giriş yapmış kullanıcıların bloke kontrolü
  useEffect(() => {
    if (user && isUserBlocked(user.id)) {
      toast.error("Hesabınız bloke edilmiştir. Lütfen yönetici ile iletişime geçin.");
      logout();
    }
  }, [user, isUserBlocked, logout]);

  // Bakım modu sayfası
  if (isMaintenance) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <motion.div 
            animate={{ rotate: [0, -10, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="inline-block mb-6"
          >
            <Wrench className="w-24 h-24 text-amber-500 mx-auto" />
          </motion.div>
          
          <h1 className="text-4xl font-bold mb-4 text-amber-500">
            Bakım Modu
          </h1>
          
          <p className="text-slate-400 text-lg mb-6">
            Şu anda sitemiz bakım çalışması nedeniyle kapalıdır.
          </p>
          
          <div className="flex items-center justify-center gap-2 text-slate-500 mb-8">
            <Clock className="w-5 h-5" />
            <span>En kısa sürede geri döneceğiz</span>
          </div>
          
          <div className="bg-slate-900 rounded-lg p-4 border border-slate-800">
            <div className="flex items-center justify-center gap-2 text-slate-400">
              <Mail className="w-5 h-5" />
              <span>İletişim: oakpodm@gmail.com</span>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <VantaBackground className="flex flex-col min-h-screen text-slate-100">
      <Header />
      <main className="flex-1 pt-20">
        <Outlet />
      </main>
      {!hideFooter && <Footer />}
      <Toaster />
    </VantaBackground>
  );
}

