import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { verifyJWT } from "../lib/jwtUtils";
import { apiClient } from "../lib/apiClient";

interface User {
  id: string;
  name: string;
  email: string;
  isAdmin?: boolean;
  googleId?: string;
  profilePicture?: string;
}

interface StoredUser extends User {
  password: string;
  createdAt: string;
  resetCode?: string;
  resetCodeExpiry?: number;
  lastDeviceId?: string;
  isBlocked?: boolean;
  failedLoginAttempts?: number;
  lastFailedLoginTime?: number;
  blockedUntil?: number;
  googleId?: string;
  profilePicture?: string;
  lastLoginIP?: string;
  lastLoginTime?: string;
  loginHistory?: { ip: string; time: string }[];
}

function mapApiUserToStoredUser(apiUser: any): StoredUser {
  const id = apiUser?.id ?? apiUser?._id;
  const createdAtValue = apiUser?.createdAt;
  const createdAt = createdAtValue
    ? new Date(createdAtValue).toLocaleString("tr-TR")
    : new Date().toLocaleString("tr-TR");

  const isBlocked = apiUser?.status?.isActive === false;

  return {
    ...apiUser,
    id,
    password: "***",
    createdAt,
    isAdmin: apiUser?.role === 'admin',
    isBlocked,
  };
}

interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  loading: boolean;
  token: string | null;
  adminDeviceConflict: boolean;
  setAdminDeviceConflict: (value: boolean) => void;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  requestPasswordReset: (email: string) => Promise<{ success: boolean; message: string }>;
  verifyResetCode: (email: string, code: string) => Promise<boolean>;
  resetPassword: (email: string, newPassword: string) => Promise<boolean>;
  getAllUsers: () => Promise<StoredUser[]>;
  toggleUserBlock: (userId: string) => Promise<boolean>;
  isUserBlocked: (userId: string) => boolean;
  googleLogin: (idToken: string) => Promise<boolean>;
  googleRegister: (idToken: string) => Promise<boolean>;
  // JWT ve Yeni özellikler
  getCurrentIP: () => string;
  getLoginLogs: () => LoginLog[];
  getBlockedIPs: () => string[];
  addBlockedIP: (ip: string) => void;
  removeBlockedIP: (ip: string) => void;
  isIPBlocked: (ip: string) => boolean;
  isMaintenanceMode: () => boolean;
  setMaintenanceMode: (enabled: boolean) => void;
  getMessageTemplates: () => MessageTemplate[];
  addMessageTemplate: (template: MessageTemplate) => void;
  deleteMessageTemplate: (id: number) => void;
  getToken: () => string | null;
  isTokenValid: () => boolean;
  deleteUser: (userId: string) => Promise<boolean>;
  getUserAccountDetails: (userId: string) => Promise<StoredUser | null>;
}

interface LoginLog {
  id: number;
  email: string;
  ip: string;
  timestamp: string;
  success: boolean;
  userAgent?: string;
}

interface MessageTemplate {
  id: number;
  title: string;
  content: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Device ID oluştur (her cihazın benzersiz kimliği)
function generateDeviceId(): string {
  let deviceId = localStorage.getItem("deviceId");
  if (!deviceId) {
    deviceId = "device-" + Date.now() + "-" + Math.random().toString(36).substr(2, 9);
    localStorage.setItem("deviceId", deviceId);
  }
  return deviceId;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [adminDeviceConflict, setAdminDeviceConflict] = useState(false);

  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('authToken');
      const storedRefreshToken = localStorage.getItem('refreshToken');

      if (storedToken) {
        try {
          const verified = verifyJWT(storedToken);
          if (verified) {
            setToken(storedToken);
            const profileResponse = await apiClient.getProfile();
            const profileData = profileResponse.user;
            setUser({
              id: profileData.id,
              name: profileData.name,
              email: profileData.email,
              isAdmin: profileData.role === 'admin',
            });
          } else {
            if (storedRefreshToken) {
              try {
                const refreshResponse = await apiClient.refreshToken(storedRefreshToken);
                localStorage.setItem('authToken', refreshResponse.accessToken);
                setToken(refreshResponse.accessToken);
                const profileResponse = (await apiClient.getProfile()) as any;
                const profileData = profileResponse.user;
                setUser({
                  id: profileData.id,
                  name: profileData.name,
                  email: profileData.email,
                  isAdmin: profileData.role === 'admin',
                });
              } catch (refreshError) {
                console.warn('Token refresh failed:', refreshError);
                localStorage.removeItem('authToken');
                localStorage.removeItem('refreshToken');
              }
            }
          }
        } catch (error) {
          console.warn('Auth initialization failed:', error);
          localStorage.removeItem('authToken');
          localStorage.removeItem('refreshToken');
        }
      }

      setLoading(false);
    };

    void initializeAuth();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await apiClient.login(email, password);
      if (response.accessToken) {
        localStorage.setItem('authToken', response.accessToken);
        localStorage.setItem('refreshToken', response.refreshToken);
        setUser({
          id: response.user.id,
          name: response.user.name,
          email: response.user.email,
          isAdmin: response.user.role === 'admin',
        });
        setToken(response.accessToken);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const logout = useCallback(() => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    if (!user) return;

    const IDLE_TIMEOUT_MS = 15 * 60 * 1000;
    let timeoutId: number | undefined;

    const resetIdleTimer = () => {
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
      timeoutId = window.setTimeout(() => {
        logout();
      }, IDLE_TIMEOUT_MS);
    };

    const events: Array<keyof WindowEventMap> = [
      'mousemove',
      'mousedown',
      'keydown',
      'scroll',
      'touchstart',
      'click',
    ];

    for (const event of events) {
      window.addEventListener(event, resetIdleTimer, { passive: true });
    }

    document.addEventListener('visibilitychange', resetIdleTimer);

    resetIdleTimer();

    return () => {
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
      for (const event of events) {
        window.removeEventListener(event, resetIdleTimer);
      }
      document.removeEventListener('visibilitychange', resetIdleTimer);
    };
  }, [user, logout]);

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    try {
      const response = await apiClient.register(email, password, name);
      if (response.accessToken) {
        localStorage.setItem('authToken', response.accessToken);
        localStorage.setItem('refreshToken', response.refreshToken);
        setUser({
          id: response.user.id,
          name: response.user.name,
          email: response.user.email,
          isAdmin: response.user.role === 'admin',
        });
        setToken(response.accessToken);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    }
  };

  const requestPasswordReset = async (email: string): Promise<{ success: boolean; message: string }> => {
    // Şimdilik backend endpoint'i olmadığı için basit bir mesaj döndür
    return { success: false, message: "Şifre sıfırlama özelliği yakında eklenecek. Lütfen admin ile iletişime geçin." };
  };

  const verifyResetCode = async (email: string, code: string): Promise<boolean> => {
    // Şimdilik backend endpoint'i olmadığı için false döndür
    return false;
  };

  const resetPassword = async (email: string, newPassword: string): Promise<boolean> => {
    // Şimdilik backend endpoint'i olmadığı için false döndür
    return false;
  };

  const getAllUsers = async (): Promise<StoredUser[]> => {
    try {
      const response = (await apiClient.getUsers()) as any;
      const users = Array.isArray(response)
        ? response
        : Array.isArray(response?.users)
        ? response.users
        : [];

      return users.map((u: any) => mapApiUserToStoredUser(u));
    } catch (error) {
      console.error('Get users error:', error);
      return [];
    }
  };

  const toggleUserBlock = async (userId: string): Promise<boolean> => {
    try {
      const details = (await apiClient.get(`/users/${encodeURIComponent(userId)}`)) as any;
      const apiUser = details?.user;
      const currentIsActive = apiUser?.status?.isActive !== false;
      await apiClient.put(`/users/${encodeURIComponent(userId)}`, {
        isActive: !currentIsActive,
      });
      return true;
    } catch (error) {
      console.error('Toggle user block error:', error);
      return false;
    }
  };

  const isUserBlocked = (userId: string): boolean => {
    // Backend'de user block kontrolü yok, şimdilik false döndür
    return false;
  };

  const googleLogin = async (idToken: string): Promise<boolean> => {
    try {
      const response = await apiClient.googleLogin(idToken);
      if (response.accessToken) {
        localStorage.setItem('authToken', response.accessToken);
        localStorage.setItem('refreshToken', response.refreshToken);
        setUser({
          id: response.user.id,
          name: response.user.name,
          email: response.user.email,
          isAdmin: response.user.role === 'admin',
        });
        setToken(response.accessToken);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Google login error:', error);
      return false;
    }
  };

  const googleRegister = async (idToken: string): Promise<boolean> => {
    try {
      const response = await apiClient.googleRegister(idToken);
      if (response.accessToken) {
        localStorage.setItem('authToken', response.accessToken);
        localStorage.setItem('refreshToken', response.refreshToken);
        setUser({
          id: response.user.id,
          name: response.user.name,
          email: response.user.email,
          isAdmin: response.user.role === 'admin',
        });
        setToken(response.accessToken);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Google register error:', error);
      return false;
    }
  };

  // IP adresi alma fonksiyonu (simülasyon - gerçek IP için backend gerekir)
  const getCurrentIP = (): string => {
    // Demo için rastgele IP döndür
    return "192.168.1." + Math.floor(Math.random() * 255);
  };

  // Giriş loglarını alma
  const getLoginLogs = (): LoginLog[] => {
    // Backend'de login logs endpoint'i yok, şimdilik boş array döndür
    return [];
  };

  // Engellenmiş IP'leri alma
  const getBlockedIPs = (): string[] => {
    // Backend'de blocked IPs endpoint'i yok, şimdilik boş array döndür
    return [];
  };

  // IP engelleme
  const addBlockedIP = (ip: string) => {
    // Backend'de add blocked IP endpoint'i yok, şimdilik console log
    console.warn('IP blocking özelliği henüz backend\'de mevcut değil');
  };

  // IP engelini kaldırma
  const removeBlockedIP = (ip: string) => {
    // Backend'de remove blocked IP endpoint'i yok, şimdilik console log
    console.warn('IP unblocking özelliği henüz backend\'de mevcut değil');
  };

  // IP engelli mi kontrolü
  const isIPBlocked = (ip: string): boolean => {
    // Backend'de IP block kontrolü yok, şimdilik false döndür
    return false;
  };

  // Bakım modu kontrolü
  const isMaintenanceMode = (): boolean => {
    // Backend'de maintenance mode endpoint'i yok, şimdilik false döndür
    return false;
  };

  // Bakım modu ayarla
  const setMaintenanceMode = (enabled: boolean) => {
    // Backend'de set maintenance mode endpoint'i yok, şimdilik console log
    console.warn('Maintenance mode özelliği henüz backend\'de mevcut değil');
  };

  // Mesaj şablonlarını alma
  const getMessageTemplates = (): MessageTemplate[] => {
    // Backend'de message templates endpoint'i yok, şimdilik varsayılan şablonları döndür
    return [
      {
        id: 1,
        title: "WhatsApp İletişim",
        content: "Merhaba! Size 0 530 479 95 39 numaram üzerinden WhatsApp ile ulaşabilirsiniz. En kısa sürede size dönüş yapacağım. 😊",
      },
      {
        id: 2,
        title: "Teşekkür",
        content: "Mesajınız için teşekkür ederim. En kısa sürede size dönüş yapacağım.",
      },
      {
        id: 3,
        title: "Bilgi Talebi",
        content: "Talep ettiğiniz bilgi hakkında detaylı bilgi almak için lütfen daha spesifik sorular sorun.",
      },
    ];
  };

  // Mesaj şablonu ekleme
  const addMessageTemplate = (template: MessageTemplate) => {
    // Backend'de add message template endpoint'i yok, şimdilik console log
    console.warn('Message template ekleme özelliği henüz backend\'de mevcut değil');
  };

  // Mesaj şablonu silme
  const deleteMessageTemplate = (id: number) => {
    // Backend'de delete message template endpoint'i yok, şimdilik console log
    console.warn('Message template silme özelliği henüz backend\'de mevcut değil');
  };

  // Token fonksiyonları
  const getToken = (): string | null => {
    return token;
  };

  const isTokenValid = (): boolean => {
    if (!token) {
      return false;
    }
    try {
      const payload = verifyJWT(token);
      return payload !== null;
    } catch (error) {
      console.error("Token validation error:", error);
      return false;
    }
  };

  // Kullanıcı silme fonksiyonu
  const deleteUser = async (userId: string): Promise<boolean> => {
    try {
      await apiClient.delete(`/users/${encodeURIComponent(userId)}`);
      return true;
    } catch (error) {
      console.error('Delete user error:', error);
      return false;
    }
  };

  // Kullanıcı hesap detaylarını alma
  const getUserAccountDetails = async (userId: string): Promise<StoredUser | null> => {
    try {
      const response = (await apiClient.get(`/users/${encodeURIComponent(userId)}`)) as any;
      const apiUser = response?.user;
      if (!apiUser) return null;
      return mapApiUserToStoredUser(apiUser);
    } catch (error) {
      console.error('Get user details error:', error);
      return null;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        loading,
        token,
        adminDeviceConflict,
        setAdminDeviceConflict,
        register,
        login,
        logout,
        requestPasswordReset,
        verifyResetCode,
        resetPassword,
        getAllUsers,
        toggleUserBlock,
        isUserBlocked,
        googleLogin,
        googleRegister,
        getCurrentIP,
        getLoginLogs,
        getBlockedIPs,
        addBlockedIP,
        removeBlockedIP,
        isIPBlocked,
        isMaintenanceMode,
        setMaintenanceMode,
        getMessageTemplates,
        addMessageTemplate,
        deleteMessageTemplate,
        getToken,
        isTokenValid,
        deleteUser,
        getUserAccountDetails,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
