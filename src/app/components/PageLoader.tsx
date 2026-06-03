import { useEffect } from "react";
import { motion } from "motion/react";

interface PageLoaderProps {
  duration?: number; // milliseconds
  onComplete: () => void;
}

export const PageLoader: React.FC<PageLoaderProps> = ({
  duration = 2000,
  onComplete,
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="fixed inset-0 z-50 w-screen h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 flex items-center justify-center overflow-hidden"
    >
      {/* Arka plan dekoratif elementler */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-20 right-20 w-72 h-72 bg-indigo-500 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute bottom-20 left-20 w-96 h-96 bg-purple-500 rounded-full blur-3xl"
        />
      </div>

      {/* İçerik */}
      <div className="relative z-10 text-center flex flex-col items-center justify-center">
        {/* Dönen spinner - daha büyük ve profesyonel */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="mb-8 relative"
        >
          <div className="w-20 h-20 border-4 border-indigo-300/30 rounded-full" />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 border-4 border-transparent border-t-indigo-400 border-r-indigo-300 rounded-full"
          />
        </motion.div>

        {/* Yükleniyor yazısı */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="text-3xl font-bold text-white mb-2 tracking-wide"
        >
          Yükleniyor
        </motion.h1>

        {/* Alt metni */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="text-indigo-200 text-sm tracking-widest uppercase"
        >
          Lütfen bekleyiniz
        </motion.p>

        {/* Progress bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-12 w-32 h-1 bg-indigo-400/20 rounded-full overflow-hidden"
        >
          <motion.div
            animate={{ scaleX: [0, 1] }}
            transition={{
              duration: duration / 1000,
              ease: "easeInOut",
            }}
            className="h-full w-full bg-gradient-to-r from-indigo-400 to-purple-400 origin-left"
          />
        </motion.div>
      </div>
    </motion.div>
  );
};
