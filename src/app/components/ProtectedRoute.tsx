import { ReactNode } from "react";
import { useAuth } from "../context/AuthContext";
import { useTwoFactor } from "../context/TwoFactorContext";
import { Navigate } from "react-router";

interface ProtectedRouteProps {
  children: ReactNode;
  requireAdmin?: boolean;
  require2FA?: boolean; // Admin 2FA kontrol
}

/**
 * ProtectedRoute - JWT + Role + 2FA Verification
 * - requireAdmin: true → sadece admin girebilir
 * - require2FA: true → admin ise 2FA verified olması gerekli
 */
export function ProtectedRoute({ 
  children, 
  requireAdmin = false,
  require2FA = false 
}: ProtectedRouteProps) {
  const { isLoggedIn, user, loading, token } = useAuth();
  const { hasTwoFAVerified, status, statusLoading } = useTwoFactor();

  // Yükleme sırasında render etme
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
        <p>Yükleniyor...</p>
      </div>
    </div>;
  }

  // Token veya user yoksa giriş sayfasına yönlendir
  if (!token || !user || !isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  // Admin gerekliyse ve kullanıcı admin değilse
  if (requireAdmin && !user.isAdmin) {
    return <Navigate to="/" replace />;
  }

  if (requireAdmin && require2FA && statusLoading) {
    return <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
        <p>Yükleniyor...</p>
      </div>
    </div>;
  }

  if (requireAdmin && require2FA && !status) {
    return <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
        <p>Yükleniyor...</p>
      </div>
    </div>;
  }

  // 2FA kontrol - Admin ise ve 2FA required ise
  if (requireAdmin && require2FA && !hasTwoFAVerified) {
    const hasEnrolled2FA = localStorage.getItem("twoFAEnabled") === "true";

    if (hasEnrolled2FA) {
      return <Navigate to="/admin-2fa-verify" replace />;
    }

    // Eğer 2FA aktif değilse (setup henüz yapılmadıysa) setup'a yönlendir
    if (!status?.enabled) {
      return <Navigate to="/admin-2fa-setup" replace />;
    }
    return <Navigate to="/admin-2fa-verify" replace />;
  }

  return <>{children}</>;
}

/**
 * AdminRoute - Admin + 2FA Zorunlu
 */
export function AdminRoute({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute requireAdmin={true} require2FA={true}>
      {children}
    </ProtectedRoute>
  );
}

/**
 * UserRoute - Sadece Login Zorunlu
 */
export function UserRoute({ children }: { children: ReactNode }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}

/**
 * AdminSetupRoute - Admin panel 2FA setup sayfası için
 */
export function AdminSetupRoute({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute requireAdmin={true}>
      {children}
    </ProtectedRoute>
  );
}
