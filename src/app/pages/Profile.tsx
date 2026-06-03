import { useEffect, useState } from "react";
import { Navigate } from "react-router";
import { motion } from "motion/react";
import { User, Lock, BookmarkPlus, Settings, Save, X, MessageSquare, Bell, Key, Copy } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { getUserReplies, getUserPreferences, markNotificationAsUserChanged } from "../lib/messageDb";

export function Profile() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<"profile" | "security" | "preferences" | "bookmarks" | "replies">("profile");
  const [editingProfile, setEditingProfile] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);

  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [savedPosts, setSavedPosts] = useState<any[]>(() => {
    const saved = localStorage.getItem("saved_posts");
    return saved ? JSON.parse(saved) : [];
  });

  // Kullanıcının yanıtlarını ve bildirim tercihlerini al
  const [userReplies] = useState<any[]>(() => {
    if (!user) return [];
    return getUserReplies(user.email);
  });

  const [userPreferences, setUserPreferences] = useState(() => {
    if (!user) return null;
    return getUserPreferences(user.id, user.email);
  });

  const [adminRecoveryCode, setAdminRecoveryCode] = useState<string>("");
  const [adminRecoveryExpiresAt, setAdminRecoveryExpiresAt] = useState<string>("");
  const [adminRecoveryTtlSeconds, setAdminRecoveryTtlSeconds] = useState<number>(0);
  const [adminRecoveryLoading, setAdminRecoveryLoading] = useState(false);

  const loadAdminRecoveryCode = async (refresh: boolean) => {
    setAdminRecoveryLoading(true);
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`/api/admin/2fa/recovery-code${refresh ? "?refresh=1" : ""}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": token ? `Bearer ${token}` : "",
        },
      });

      const contentType = response.headers.get("content-type") || "";
      const raw = await response.text();

      if (!contentType.includes("application/json")) {
        throw new Error("API yanıtı JSON değil. Geliştirme modunda /api proxy ayarını kontrol edin.");
      }

      const data = raw ? JSON.parse(raw) : {};

      if (!response.ok) {
        const message = data?.error || data?.message || "Yedek kod alınamadı";
        throw new Error(message);
      }
      setAdminRecoveryCode(data.code || "");
      setAdminRecoveryExpiresAt(data.expiresAt || "");
      setAdminRecoveryTtlSeconds(typeof data.ttlSeconds === "number" ? data.ttlSeconds : 0);
    } catch (error: any) {
      toast.error(error?.message || "Yedek kod alınamadı");
    } finally {
      setAdminRecoveryLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.isAdmin) return;
    if (activeTab !== "preferences") return;
    loadAdminRecoveryCode(true);
  }, [activeTab, user?.isAdmin]);

  useEffect(() => {
    if (!user?.isAdmin) return;
    if (activeTab !== "preferences") return;
    if (!adminRecoveryExpiresAt) return;

    const t = setInterval(() => {
      const exp = new Date(adminRecoveryExpiresAt);
      if (Number.isNaN(exp.getTime())) return;
      const diff = Math.max(0, Math.floor((exp.getTime() - Date.now()) / 1000));
      setAdminRecoveryTtlSeconds(diff);
    }, 1000);

    return () => clearInterval(t);
  }, [activeTab, user?.isAdmin, adminRecoveryExpiresAt]);

  if (!user) {
    return <Navigate to="/" />;
  }

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveProfile = async () => {
    if (!profileData.name || !profileData.email) {
      toast.error("Ad ve e-posta alanları gereklidir");
      return;
    }

    setLoadingProfile(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const updatedUser = {
        ...user,
        name: profileData.name,
        email: profileData.email,
      };
      
      localStorage.setItem("user", JSON.stringify(updatedUser));
      toast.success("Profil başarıyla güncellendi! 🎉");
      setEditingProfile(false);
    } catch (error) {
      toast.error("Profil güncellenirken hata oluştu");
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      toast.error("Tüm şifre alanlarını doldurun");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("Yeni şifreler eşleşmiyor");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error("Şifre en az 6 karakter olmalıdır");
      return;
    }

    setLoadingPassword(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock password verification
      const users = JSON.parse(localStorage.getItem("users") || "[]");
      const userIndex = users.findIndex((u: any) => u.email === user.email && u.password === passwordData.currentPassword);

      if (userIndex === -1) {
        toast.error("Mevcut şifre yanlış");
        return;
      }

      users[userIndex].password = passwordData.newPassword;
      localStorage.setItem("users", JSON.stringify(users));

      toast.success("Şifre başarıyla değiştirildi! 🔒");
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error) {
      toast.error("Şifre değiştirilirken hata oluştu");
    } finally {
      setLoadingPassword(false);
    }
  };

  const handleRemoveBookmark = (postId: number) => {
    const updated = savedPosts.filter(post => post.id !== postId);
    setSavedPosts(updated);
    localStorage.setItem("saved_posts", JSON.stringify(updated));
    toast.success("Yazı kütüphaneden kaldırıldı");
  };

  return (
    <div className="min-h-screen py-8 sm:py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8 sm:mb-12"
        >
          <div className="w-16 sm:w-20 md:w-24 h-16 sm:h-20 md:h-24 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
            <span className="text-2xl sm:text-3xl md:text-4xl text-white font-bold">
              {user?.name ? user.name.charAt(0).toUpperCase() : "?"}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            {user.name}
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">{user.email}</p>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex gap-2 sm:gap-4 mb-6 sm:mb-8 border-b border-gray-200 dark:border-gray-700 overflow-x-auto pb-2 sm:pb-0"
        >
          {[
            { id: "profile", label: "Profil", icon: User },
            { id: "security", label: "Güvenlik", icon: Lock },
            { id: "preferences", label: "Tercihler", icon: Settings },
            { id: "replies", label: "Alınan Yanıtlar", icon: MessageSquare },
            { id: "bookmarks", label: "Kaydedilen", icon: BookmarkPlus },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-3 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-gray-600 hover:text-gray-900"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          key={activeTab}
          className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200"
        >
          {/* Profile Tab */}
          {activeTab === "profile" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Profil Bilgileri
                </h2>
                {!editingProfile && (
                  <Button
                    onClick={() => setEditingProfile(true)}
                    variant="outline"
                    className="gap-2"
                  >
                    <User className="w-4 h-4" />
                    Düzenle
                  </Button>
                )}
              </div>

              {editingProfile ? (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Ad Soyad</Label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      value={profileData.name}
                      onChange={handleProfileChange}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">E-posta</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={profileData.email}
                      onChange={handleProfileChange}
                      className="mt-2"
                    />
                  </div>
                  <div className="flex gap-3 pt-4">
                    <Button
                      onClick={handleSaveProfile}
                      disabled={loadingProfile}
                      className="gap-2 bg-indigo-600"
                    >
                      <Save className="w-4 h-4" />
                      {loadingProfile ? "Kaydediliyor..." : "Kaydet"}
                    </Button>
                    <Button
                      onClick={() => setEditingProfile(false)}
                      variant="outline"
                      className="gap-2"
                    >
                      <X className="w-4 h-4" />
                      İptal
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-sm text-gray-600">Ad Soyad</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {profileData.name}
                    </p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-sm text-gray-600">E-posta</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {profileData.email}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Security Tab */}
          {activeTab === "security" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Şifre Değiştir
              </h2>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="current">Mevcut Şifre</Label>
                  <Input
                    id="current"
                    type="password"
                    placeholder="Mevcut şifrenzi girin"
                    value={passwordData.currentPassword}
                    onChange={(e) =>
                      setPasswordData(prev => ({
                        ...prev,
                        currentPassword: e.target.value
                      }))
                    }
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="new">Yeni Şifre</Label>
                  <Input
                    id="new"
                    type="password"
                    placeholder="Yeni şifre girin"
                    value={passwordData.newPassword}
                    onChange={(e) =>
                      setPasswordData(prev => ({
                        ...prev,
                        newPassword: e.target.value
                      }))
                    }
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="confirm">Yeni Şifreyi Onayla</Label>
                  <Input
                    id="confirm"
                    type="password"
                    placeholder="Yeni şifreyi tekrar girin"
                    value={passwordData.confirmPassword}
                    onChange={(e) =>
                      setPasswordData(prev => ({
                        ...prev,
                        confirmPassword: e.target.value
                      }))
                    }
                    className="mt-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <Button
                  onClick={handleChangePassword}
                  disabled={loadingPassword}
                  className="gap-2 bg-indigo-600 mt-4"
                >
                  <Lock className="w-4 h-4" />
                  {loadingPassword ? "Değiştiriliyor..." : "Şifreyi Değiştir"}
                </Button>
              </div>
            </div>
          )}

          {/* Preferences Tab */}
          {activeTab === "preferences" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Tercihler
              </h2>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-blue-800">
                  <span className="font-semibold">📌 Bildirim Yönetimi:</span> Mesaj gönderdiğinizde otomatik açılır, admin cevap verdiğinde otomatik kapanır. Siz manuel değiştirmedikçe sistem tarafından yönetilir.
                </p>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div>
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-indigo-600" />
                      <p className="font-semibold text-gray-900">Admin Yanıtlarından Bildirim</p>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      Admin panelinden gelen yanıtlar hakkında bildirim al
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={userPreferences?.emailNotifications || false}
                    onChange={(e) => {
                      const newValue = e.target.checked;
                      markNotificationAsUserChanged(user.id, user.email, newValue);
                      if (userPreferences) {
                        setUserPreferences({
                          ...userPreferences,
                          emailNotifications: newValue,
                          userMessageSent: true,
                        });
                      }
                      toast.success(newValue ? "Bildirimler açıldı" : "Bildirimler kapatıldı");
                    }}
                    className="w-5 h-5 rounded"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div>
                    <p className="font-semibold text-gray-900">Yorum Bildirimleri</p>
                    <p className="text-sm text-gray-600 mt-1">
                      Yazılarıma yapılan yorumlar hakkında bildirim al
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    defaultChecked
                    className="w-5 h-5 rounded"
                  />
                </div>
              </div>

              {user?.isAdmin && (
                <div className="mt-8 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <Key className="w-4 h-4 text-indigo-600" />
                      <p className="font-semibold text-gray-900">2FA Yedek Kod (5 dk)</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={adminRecoveryLoading}
                      onClick={() => loadAdminRecoveryCode(true)}
                      className="gap-2"
                    >
                      Yenile
                    </Button>
                  </div>

                  <div className="flex gap-2">
                    <Input
                      value={adminRecoveryCode || ""}
                      readOnly
                      placeholder="Kod üretmek için Yenile"
                      className="font-mono tracking-widest text-center bg-white"
                    />
                    <Button
                      variant="outline"
                      disabled={!adminRecoveryCode}
                      onClick={() => {
                        if (!adminRecoveryCode) return;
                        navigator.clipboard.writeText(adminRecoveryCode);
                        toast.success("Yedek kod panoya kopyalandı");
                      }}
                      className="gap-2"
                    >
                      <Copy className="w-4 h-4" />
                      Kopyala
                    </Button>
                  </div>

                  <p className="text-xs text-gray-600 mt-2">
                    Kalan süre: {Math.floor(adminRecoveryTtlSeconds / 60)}:{String(adminRecoveryTtlSeconds % 60).padStart(2, "0")}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Received Replies Tab */}
          {activeTab === "replies" && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Alınan Yanıtlar
              </h2>
              {userReplies.length === 0 ? (
                <div className="text-center py-12">
                  <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">
                    Henüz yanıt alınmamış
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    Admin paneline mesaj gönderdiğinizde, aldığınız yanıtlar burada görünecek
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {userReplies.map((reply) => (
                    <motion.div
                      key={reply.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <p className="font-semibold text-gray-900 text-lg">
                            {reply.subject}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">
                            Başlık: {reply.subject}
                          </p>
                        </div>
                      </div>

                      <div className="bg-gray-50 rounded p-4 mb-4 border-l-4 border-indigo-600">
                        <p className="text-sm text-gray-700 font-semibold mb-2">
                          Sizin Mesajınız:
                        </p>
                        <p className="text-gray-600 text-sm">
                          {reply.message}
                        </p>
                      </div>

                      {reply.reply && (
                        <div className="bg-green-50 rounded p-4 border-l-4 border-green-600">
                          <p className="text-sm text-gray-700 font-semibold mb-2 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-600"></span>
                            Admin Yanıtı:
                          </p>
                          <p className="text-gray-700 text-sm whitespace-pre-wrap">
                            {reply.reply}
                          </p>
                          {reply.repliedAt && (
                            <p className="text-xs text-gray-500 mt-3 pt-3 border-t border-green-200">
                              ⏰ {new Date(reply.repliedAt).toLocaleString("tr-TR")}
                            </p>
                          )}
                        </div>
                      )}

                      <p className="text-xs text-gray-400 mt-4 pt-4 border-t border-gray-200">
                        📅 Gönderilen: {new Date(reply.timestamp).toLocaleString("tr-TR")}
                      </p>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Bookmarks Tab */}
          {activeTab === "bookmarks" && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Kaydedilen Yazılar
              </h2>
              {savedPosts.length === 0 ? (
                <div className="text-center py-12">
                  <BookmarkPlus className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">
                    Henüz kaydedilen yazınız yok
                  </p>
                </div>
              ) : (
                savedPosts.map((post) => (
                  <div
                    key={post.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div>
                      <p className="font-semibold text-gray-900">
                        {post.title || "Yazı"}
                      </p>
                      <p className="text-sm text-gray-600">
                        {post.date}
                      </p>
                    </div>
                    <Button
                      onClick={() => handleRemoveBookmark(post.id)}
                      variant="outline"
                      size="sm"
                      className="gap-2"
                    >
                      <X className="w-4 h-4" />
                      Kaldır
                    </Button>
                  </div>
                ))
              )}
            </div>
          )}
        </motion.div>

        {/* Logout Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-8 text-center"
        >
          <Button
            onClick={() => {
              logout();
              window.location.href = "/";
            }}
            variant="outline"
            className="gap-2 text-red-600 hover:text-red-700"
          >
            Çıkış Yap
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
