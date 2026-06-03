import { Link, useLocation } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { Home, BookOpen, User, Briefcase, ShieldCheck, Menu, X, Cloud, CloudRain, CloudSun, Sun, Wind } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";

type IzmirWeatherState =
  | { status: "idle" | "loading"; data?: undefined; error?: undefined }
  | { status: "success"; data: { temperatureC: number; windKmh?: number; code?: number; time?: string }; error?: undefined }
  | { status: "error"; data?: undefined; error: string };

function formatWeatherText(code?: number) {
  if (code === undefined || code === null) return "Durum";
  if (code === 0) return "Açık";
  if (code === 1 || code === 2) return "Az Bulutlu";
  if (code === 3) return "Bulutlu";
  if (code === 45 || code === 48) return "Sisli";
  if ((code >= 51 && code <= 57) || (code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "Yağışlı";
  if (code >= 71 && code <= 77) return "Karlı";
  if (code >= 95) return "Fırtına";
  return "Hava";
}

function WeatherIcon({ code }: { code?: number }) {
  if (code === 0) return <Sun className="h-5 w-5" />;
  if (code === 1 || code === 2) return <CloudSun className="h-5 w-5" />;
  if (code === 3) return <Cloud className="h-5 w-5" />;
  if ((code !== undefined && code >= 51 && code <= 82) || code === 45 || code === 48) return <CloudRain className="h-5 w-5" />;
  return <Cloud className="h-5 w-5" />;
}

function IzmirWeatherHover() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<IzmirWeatherState>({ status: "idle" });
  const closeTimerRef = useRef<number | null>(null);
  const refreshTimerRef = useRef<number | null>(null);

  const title = useMemo(() => {
    if (state.status !== "success") return "İzmir";
    return `İzmir, TR`;
  }, [state.status]);

  const fetchWeather = async (signal?: AbortSignal) => {
    setState((prev) => (prev.status === "success" ? prev : { status: "loading" }));
    try {
      const url =
        "https://api.open-meteo.com/v1/forecast?latitude=38.4237&longitude=27.1428&current=temperature_2m,weather_code,wind_speed_10m&timezone=Europe%2FIstanbul";
      const res = await fetch(url, { signal });
      if (!res.ok) throw new Error(`Hava durumu alınamadı (${res.status})`);
      const json = await res.json();
      const current = json?.current;
      const temperatureC = Number(current?.temperature_2m);
      const windKmh = current?.wind_speed_10m !== undefined ? Number(current?.wind_speed_10m) : undefined;
      const code = current?.weather_code !== undefined ? Number(current?.weather_code) : undefined;
      const time = typeof current?.time === "string" ? current.time : undefined;
      if (!Number.isFinite(temperatureC)) throw new Error("Hava durumu verisi hatalı");
      setState({ status: "success", data: { temperatureC, windKmh, code, time } });
    } catch (e) {
      const message = e instanceof Error ? e.message : "Bilinmeyen hata";
      if (message.toLowerCase().includes("aborted")) return;
      setState({ status: "error", error: message });
    }
  };

  useEffect(() => {
    if (!open) return;

    const controller = new AbortController();
    void fetchWeather(controller.signal);

    refreshTimerRef.current = window.setInterval(() => {
      void fetchWeather(controller.signal);
    }, 5 * 60 * 1000);

    return () => {
      controller.abort();
      if (refreshTimerRef.current) window.clearInterval(refreshTimerRef.current);
      refreshTimerRef.current = null;
    };
  }, [open]);

  const handleMouseEnter = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
    setOpen(true);
  };

  const handleMouseLeave = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
    }, 120);
  };

  const weatherText = state.status === "success" ? formatWeatherText(state.data.code) : "Yükleniyor";

  return (
    <div onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <div className="hidden md:flex cursor-default select-none items-center rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-slate-300">
            <span className="h-2 w-2 rounded-full bg-emerald-300 mr-2 shadow-sm shadow-emerald-300/50" />
            İzmir
          </div>
        </PopoverTrigger>
        <PopoverContent
          sideOffset={10}
          align="end"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="w-80 rounded-3xl border border-white/10 bg-slate-950/80 p-5 text-slate-100 shadow-2xl backdrop-blur-xl"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-slate-100">{title}</div>
              <div className="mt-0.5 text-xs text-slate-300">{weatherText}</div>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/5 text-slate-100">
              <WeatherIcon code={state.status === "success" ? state.data.code : undefined} />
            </div>
          </div>

          <div className="mt-4 flex items-end justify-between">
            <div className="text-5xl font-light tracking-tight">
              {state.status === "success" ? Math.round(state.data.temperatureC) : "--"}
              <span className="ml-1 text-2xl text-slate-400">°C</span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Wind className="h-4 w-4" />
                Rüzgar
              </div>
              <div className="mt-1 text-sm font-semibold">
                {state.status === "success" && state.data.windKmh !== undefined ? `${Math.round(state.data.windKmh)} km/h` : "--"}
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <div className="text-xs text-slate-300">Güncelleme</div>
              <div className="mt-1 text-sm font-semibold">
                {state.status === "success" && state.data.time ? new Date(state.data.time).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) : "--"}
              </div>
            </div>
          </div>

          {state.status === "error" && (
            <div className="mt-3 text-xs text-rose-300">{state.error}</div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function Header() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const isAdminUser = user?.isAdmin === true;
  const isLoggedIn = !!user;

  const isActive = (path: string) => {
    if (path === "/admin") {
      return location.pathname.startsWith("/admin");
    }
    return location.pathname === path;
  };

  const handleNavClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-slate-950/30 border-b border-white/10"
    >
      <div className="container mx-auto flex items-center justify-center px-3 sm:px-4 py-3 sm:py-4">
        <nav className="flex items-center gap-2 sm:gap-4 flex-wrap justify-center">
          <Link to="/" className="relative inline-flex items-center rounded-full px-4 py-2 text-sm font-medium text-slate-100 transition hover:bg-white/10">
            <Home className="w-3 sm:w-4 h-3 sm:h-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Ana Sayfa</span>
            <span className="sm:hidden">Ana Sayfa</span>
          </Link>
          <Link to="/blog" className={`relative inline-flex items-center rounded-full px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium transition ${
            isActive("/blog") ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
          }`}>
            <BookOpen className="w-4 h-4 mr-2" />
            Blog
          </Link>
          <Link to="/about" className={`relative inline-flex items-center rounded-full px-4 py-2 text-sm font-medium transition ${
            isActive("/about") ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
          }`}>
            <User className="w-4 h-4 mr-2" />
            Hakkımda
          </Link>
          <Link to="/projects" className={`relative inline-flex items-center rounded-full px-4 py-2 text-sm font-medium transition ${
            isActive("/projects") ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
          }`}>
            <Briefcase className="w-4 h-4 mr-2" />
            Projeler
          </Link>
          {!isLoggedIn ? (
            <>
              <Link to="/login" className={`relative inline-flex items-center rounded-full px-4 py-2 text-sm font-medium transition ${
                isActive("/login") ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}>
                Giriş Yap
              </Link>
              <Link to="/register" className={`relative inline-flex items-center rounded-full px-4 py-2 text-sm font-medium transition ${
                isActive("/register") ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}>
                Üye Ol
              </Link>
            </>
          ) : (
            <Link to="/profile" className={`relative inline-flex items-center rounded-full px-4 py-2 text-sm font-medium transition ${
              isActive("/profile") ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}>
              <User className="w-4 h-4 mr-2" />
              Profil
            </Link>
          )}
          {isAdminUser && (
            <Link to="/admin" className={`relative inline-flex items-center rounded-full px-4 py-2 text-sm font-medium transition ${
              isActive("/admin") ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}>
              <ShieldCheck className="w-4 h-4 mr-2" />
              Admin
            </Link>
          )}
        </nav>

        <div className="absolute right-4 flex items-center gap-3">
          <IzmirWeatherHover />
          <Link
            to="/contact"
            className="hidden md:inline-flex items-center rounded-full bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300"
          >
            Bize Ulaş
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-100 transition hover:bg-white/10 md:hidden"
            aria-label="Mobil navigasyon"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden border-t border-white/10 bg-slate-950/95"
          >
            <nav className="container mx-auto flex flex-col gap-2 px-4 py-4">
              <Link to="/" onClick={handleNavClick} className="rounded-2xl px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10">
                Ana Sayfa
              </Link>
              <Link to="/blog" onClick={handleNavClick} className="rounded-2xl px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10">
                Blog
              </Link>
              <Link to="/about" onClick={handleNavClick} className="rounded-2xl px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10">
                Hakkımda
              </Link>
              <Link to="/projects" onClick={handleNavClick} className="rounded-2xl px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10">
                Projeler
              </Link>
              <Link to="/contact" onClick={handleNavClick} className="rounded-2xl px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10">
                İletişim
              </Link>
              {!isLoggedIn ? (
                <>
                  <Link to="/login" onClick={handleNavClick} className="rounded-2xl px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10">
                    Giriş Yap
                  </Link>
                  <Link to="/register" onClick={handleNavClick} className="rounded-2xl px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10">
                    Üye Ol
                  </Link>
                </>
              ) : (
                <Link to="/profile" onClick={handleNavClick} className="rounded-2xl px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10">
                  Profil
                </Link>
              )}
              {isAdminUser && (
                <Link to="/admin" onClick={handleNavClick} className="rounded-2xl px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10">
                  Admin
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
      </motion.header>
    );
  }
