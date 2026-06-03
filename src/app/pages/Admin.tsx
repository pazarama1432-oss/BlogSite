import { useEffect, useState } from "react";
import { Navigate } from "react-router";
import { motion } from "motion/react";
import { Plus, Edit2, Trash2, Users, FileText, BarChart3, X, Send, ChevronDown, ChevronUp, UserCheck, Shield, Wrench, Ban, FileCode, History, Save, Copy, Eye, Trash, Database, Lock, Key } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { DatabaseTableViewer } from "../components/DatabaseTableViewer";
import { SSLCertificateViewer } from "../components/SSLCertificateViewer";
import { Label } from "../components/ui/label";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { useTwoFactor } from "../context/TwoFactorContext";
import { useNavigate } from "react-router";
import { generateJWT } from "../lib/jwtUtils";
import { getMessages, deleteMessage, replyToMessage, markMessageAsRead, MessageRecord, disableNotificationsOnAdminReply } from "../lib/messageDb";

export function Admin() {
  const navigate = useNavigate();
  const { user, getAllUsers, getLoginLogs, getBlockedIPs, addBlockedIP, removeBlockedIP, isMaintenanceMode, setMaintenanceMode, getMessageTemplates, addMessageTemplate, deleteMessageTemplate, deleteUser, getUserAccountDetails, toggleUserBlock } = useAuth();
  const { status } = useTwoFactor();
  const [activeTab, setActiveTab] = useState<"dashboard" | "posts" | "users" | "messages" | "logs" | "security" | "templates" | "database" | "ssl">("dashboard");
  const [showNewPostForm, setShowNewPostForm] = useState(false);
  const [posts, setPosts] = useState<any[]>(() => {
    const saved = localStorage.getItem("admin_posts");
    return saved ? JSON.parse(saved) : [];
  });
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [expandedMessage, setExpandedMessage] = useState<number | null>(null);
  const [replyText, setReplyText] = useState<{ [key: number]: string }>({});
  const [allUsers, setAllUsers] = useState<any[]>([]);
  
  // Yeni state'ler
  const [loginLogs, setLoginLogs] = useState<any[]>([]);
  const [blockedIPs, setBlockedIPs] = useState<string[]>([]);
  const [newBlockedIP, setNewBlockedIP] = useState("");
  const [maintenanceMode, setMaintenanceModeState] = useState(false);
  const [messageTemplates, setMessageTemplates] = useState<any[]>([]);
  const [newTemplate, setNewTemplate] = useState({ title: "", content: "" });
  const [selectedTemplate, setSelectedTemplate] = useState<number | null>(null);
  
  // Hesap erişimi ve silme için state'ler
  const [showAccessAccountModal, setShowAccessAccountModal] = useState(false);
  const [selectedUserForAccess, setSelectedUserForAccess] = useState<any>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);
  const [togglingUserId, setTogglingUserId] = useState<string | null>(null);
  const [wsConnected, setWsConnected] = useState(false);

  useEffect(() => {
    // WebSocket bağlantısı kur
    const connectWebSocket = () => {
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.hostname}:5001`;
        console.log('🔌 WebSocket bağlanılıyor:', wsUrl);
        
        const ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          console.log('✅ WebSocket bağlandı');
          setWsConnected(true);
          // Admin paneline bağlı olduğumuzu bildir
          ws.send(JSON.stringify({ type: 'admin' }));
          toast.success('Admin paneli canlı moda geçti 🔴');
        };

        ws.onmessage = (event: MessageEvent) => {
          try {
            const data = JSON.parse(event.data);
            
            if (data.type === 'new_user_registered') {
              console.log('👤 Yeni kullanıcı kaydı alındı (canlı):', data.user);
              
              // Yeni kullanıcıyı hemen state'e ekle
              setAllUsers((prevUsers) => {
                // Duplikasyon kontrolü
                if (prevUsers.some(u => u._id === data.user.id || u.email === data.user.email)) {
                  return prevUsers;
                }
                return [data.user, ...prevUsers];
              });

              // Toast bildirim
              toast.success(`✨ Yeni kullanıcı: ${data.user.name} (${data.user.email})`, {
                description: `Saat: ${new Date(data.timestamp).toLocaleTimeString('tr-TR')}`,
                duration: 5000,
              });

              // Ses bildirim
              try {
                const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                oscillator.frequency.value = 1000;
                oscillator.type = 'sine';
                gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.5);
              } catch (err) {
                // Ses hatası sessizce geç
              }
            }
          } catch (err) {
            console.error('WebSocket mesaj işleme hatası:', err);
          }
        };

        ws.onerror = (error) => {
          console.error('❌ WebSocket hatası:', error);
          setWsConnected(false);
        };

        ws.onclose = () => {
          console.log('❌ WebSocket kapalı');
          setWsConnected(false);
          // 5 saniye sonra yeniden bağlanmayı dene
          setTimeout(() => {
            connectWebSocket();
          }, 5000);
        };

        return ws;
      } catch (err) {
        console.error('WebSocket bağlantı hatası:', err);
        setWsConnected(false);
        return null;
      }
    };

    const ws = connectWebSocket();

    // Component mount olduğunda mesajları ve kullanıcıları yükle
    const loadMessages = () => {
      const msgs = getMessages();
      console.log("📬 Mesajlar yüklendi:", msgs.length, "adet");
      setMessages(msgs);
    };

    const loadUsers = async () => {
      try {
        const users = await getAllUsers();
        console.log('Yüklenen kullanıcılar:', users);
        if (Array.isArray(users)) {
          setAllUsers(users);
        }
      } catch (err) {
        console.error('Kullanıcılar yüklenirken hata:', err);
        setAllUsers([]);
      }
    };

    // Yeni verileri yükle
    const loadSecurityData = () => {
      setLoginLogs(getLoginLogs());
      setBlockedIPs(getBlockedIPs());
      setMaintenanceModeState(isMaintenanceMode());
      setMessageTemplates(getMessageTemplates());
    };

    loadMessages();
    loadUsers();
    loadSecurityData();
    
    // Her 3 saniyede bir tüm verileri güncelle
    const interval = setInterval(() => {
      loadMessages();
      loadUsers();
      loadSecurityData();
    }, 3000);
    
    return () => {
      clearInterval(interval);
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, []);

  const handleRefreshMessages = () => {
    const msgs = getMessages();
    console.log("🔄 Mesajlar yenilendi:", msgs.length, "adet");
    setMessages(msgs);
    toast.success("Mesajlar yenilendi");
  };

  const handleDeleteMessage = (id: number) => {
    deleteMessage(id);
    setMessages(getMessages());
    toast.success("Mesaj silindi");
  };

  const handleSendReply = (messageId: number, message: MessageRecord) => {
    const reply = replyText[messageId]?.trim();
    if (!reply) {
      toast.error("Lütfen bir yanıt yazın");
      return;
    }

    replyToMessage(messageId, reply);
    
    // Admin cevap gönderdiğinde, kullanıcının bildirimlerini otomatik kapat
    disableNotificationsOnAdminReply(message.email);
    
    setMessages(getMessages());
    setReplyText({ ...replyText, [messageId]: "" });
    setExpandedMessage(null);
    toast.success("Yanıt gönderildi! ✉️");

    // Email simulation - copy to clipboard
    const emailTemplate = `
Konu: Re: ${message.subject}

${message.name} adına,

${reply}

En iyi dileklerimle,
Yönetici
    `.trim();

    navigator.clipboard.writeText(emailTemplate);
    toast.success("Email şablonu panoya kopyalandı (Ctrl+V ile yapıştırın)");
  };

  const [formData, setFormData] = useState({
    title: "",
    excerpt: "",
    category: "",
    content: "",
    tags: "",
  });

  // Admin kontrolü: isAdmin flag'ı kontrol et
  const isAdmin = user?.isAdmin === true;

  if (!user) {
    return <Navigate to="/" />;
  }

  // TODO: Test amaçlı geçici bypass - sonra geri eklenecek
  // if (!isAdmin) {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center">
  //       <div className="text-center">
  //         <h2 className="text-2xl font-bold text-slate-100 mb-4">
  //           Erişim Reddedildi
  //         </h2>
  //         <p className="text-slate-400">
  //           Sadece yöneticiler bu sayfaya erişebilir
  //         </p>
  //       </div>
  //     </div>
  //   );
  // }

  const handleAddPost = () => {
    if (!formData.title || !formData.excerpt || !formData.category || !formData.content) {
      toast.error("Lütfen tüm alanları doldurun");
      return;
    }

    const newPost = {
      id: Date.now(),
      ...formData,
      tags: formData.tags.split(",").map(t => t.trim()),
      date: new Date().toLocaleDateString("tr-TR"),
      readTime: Math.ceil(formData.content.length / 1000) + " dk",
      image: "https://images.unsplash.com/photo-1732210038531-9cefab37885a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg"
    };

    const updated = [newPost, ...posts];
    setPosts(updated);
    localStorage.setItem("admin_posts", JSON.stringify(updated));
    
    setFormData({ title: "", excerpt: "", category: "", content: "", tags: "" });
    setShowNewPostForm(false);
    toast.success("Yazı başarıyla eklendi! 🎉");
  };

  const handleDeletePost = (postId: number) => {
    const updated = posts.filter(p => p.id !== postId);
    setPosts(updated);
    localStorage.setItem("admin_posts", JSON.stringify(updated));
    toast.success("Yazı silindi");
  };



  const handleLoginAsUser = (u: any) => {
    if (!u) return;
    if (!confirm(`${u.name} olarak giriş yapmak istediğinize emin misiniz? Mevcut yönetici oturumu kapanabilir.`)) return;

    const token = generateJWT({ id: u.id, email: u.email, name: u.name, isAdmin: !!u.isAdmin });
    // Set token and user in localStorage and reload so AuthProvider picks it up
    localStorage.setItem("authToken", token);
    localStorage.setItem("user", JSON.stringify({ id: u.id, email: u.email, name: u.name, isAdmin: !!u.isAdmin }));
    toast.success(`${u.name} olarak giriş yapılıyor...`);
    setTimeout(() => location.reload(), 400);
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    setDeletingUserId(userId);
    try {
      const ok = await deleteUser(userId);
      if (!ok) {
        toast.error("Kullanıcı silinemedi");
        return;
      }
      const users = await getAllUsers();
      setAllUsers(users);
      setDeleteConfirm(null);
      toast.success(`${userName} hesabı silindi`);
    } finally {
      setDeletingUserId(null);
    }
  };

  const handleAccessUserAccount = async (user: any) => {
    const accountDetails = await getUserAccountDetails(user.id);
    if (!accountDetails) {
      toast.error("Hesap detayları alınamadı");
      return;
    }
    setSelectedUserForAccess(accountDetails);
    setShowAccessAccountModal(true);
  };

  const handleToggleUserStatus = async (userId: string, userName: string, currentStatus: boolean) => {
    setTogglingUserId(userId);
    try {
      const ok = await toggleUserBlock(userId);
      if (!ok) {
        toast.error("Durum değiştirilemedi");
        return;
      }
      const users = await getAllUsers();
      setAllUsers(users);
      const newStatus = !currentStatus;
      toast.success(`${userName} ${newStatus ? "bloke edildi" : "aktif hale getirildi"}`);
    } finally {
      setTogglingUserId(null);
    }
  };


  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-900">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-800 border-b md:border-b-0 md:border-r border-slate-700 p-4 md:p-6">
        {/* Logo/Title */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-cyan-400 flex items-center gap-2">
            <BarChart3 className="w-6 h-6" />
           Admin Paneli
          </h2>
          <p className="text-sm text-slate-400 mt-1">Blog yazılarını ve kullanıcıları yönetin</p>
        </div>

        {/* Menu Sections */}
        <nav className="space-y-6">
          {/* ANA MENU */}
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">ANA MENU</p>
            <ul className="space-y-2">
              {[
                { id: "dashboard", label: "Pano", icon: BarChart3 },
                { id: "posts", label: "Yazılar", icon: FileText },
                { id: "messages", label: "Mesajlar", icon: Users },
                { id: "users", label: "Kullanıcılar", icon: UserCheck },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => setActiveTab(item.id as any)}
                    className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-all ${
                      activeTab === item.id
                        ? "bg-indigo-600 text-white"
                        : "text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* SİSTEM */}
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">SİSTEM</p>
            <ul className="space-y-2">
              {[
                { id: "database", label: "Veritabanı", icon: Database },
                { id: "logs", label: "Giriş Logları", icon: History },
                { id: "security", label: "Güvenlik", icon: Shield },
                { id: "ssl", label: "SSL Sertifikası", icon: Lock },
                { id: "templates", label: "Sablonlar", icon: FileCode },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => setActiveTab(item.id as any)}
                    className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-all ${
                      activeTab === item.id
                        ? "bg-indigo-600 text-white"
                        : "text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* User Info */}
        <div className="mt-8 pt-8 border-t border-slate-700">
          <div className="flex items-center gap-3 px-4">
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">{user.name?.[0]?.toUpperCase()}</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{user.name}</p>
              <p className="text-xs text-slate-400">Admin Kullanıcı</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {/* Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="w-full"
        >
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">
              {[
                { id: "dashboard", label: "Yönetim Paneli" },
                { id: "posts", label: "Blog Yazıları" },
                { id: "messages", label: "İletişim Mesajları" },
                { id: "users", label: "Kullanıcıları Yönet" },
                { id: "database", label: "Veritabanı Tabloları" },
                { id: "logs", label: "Giriş Logları" },
                { id: "security", label: "Güvenlik Ayarları" },
                { id: "templates", label: "Mesaj Şablonları" },
              ].find(x => x.id === activeTab)?.label}
            </h1>
            <p className="text-slate-300">
              {[
                { id: "dashboard", label: "Hoşgeldiniz, Blog yönetim panelinden yazılarınızı ve kullanıcıları yönetebilirsiniz." },
                { id: "posts", label: "Blog yazılarını ekleyin, düzenleyin ve silin." },
                { id: "messages", label: "Formdan gelen mesajları buradan görebilir ve silebilirsiniz." },
                { id: "users", label: "Tüm kullanıcıları yönetin ve durumlarını kontrol edin." },
                { id: "database", label: "Veritabanı tablolarını görüntüleyin." },
                { id: "logs", label: "Sistem giriş loglarını takip edin." },
                { id: "security", label: "Sistem güvenliği ayarlarını yönetin." },
                { id: "templates", label: "Mesaj şablonlarını oluşturun ve yönetin." },
              ].find(x => x.id === activeTab)?.label}
            </p>
          </div>

          {/* Stats - Dashboard Only */}
          {activeTab === "dashboard" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { icon: FileText, label: "Blog Yazıları", value: posts.length + 6, color: "from-blue-500 to-cyan-500" },
                { icon: UserCheck, label: "Yöneticiler", value: allUsers.filter((u: any) => u.isAdmin).length, color: "from-purple-500 to-pink-500" },
                { icon: Users, label: "Kullanıcılar", value: allUsers.filter((u: any) => !u.isAdmin).length, color: "from-green-500 to-emerald-500" },
                { icon: BarChart3, label: "İletişim Mesajları", value: messages.length, color: "from-orange-500 to-red-500" },
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-lg"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-slate-400 mb-2">
                        {stat.label}
                      </p>
                      <p className="text-3xl font-bold text-white">
                        {stat.value}
                      </p>
                    </div>
                    <div className={`w-14 h-14 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center`}>
                      <stat.icon className="w-7 h-7 text-white" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              {/* Ana Sayfa */}
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-2">Ana Sayfa</h2>
                <p className="text-slate-300">
                  Hoşgeldiniz, {user.name}! Blog yönetim panelinden yazılarınızı ve kullanıcıları yönetebilirsiniz.
                </p>
              </div>

              {/* Features Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 2FA */}
                <div className="bg-gradient-to-br from-indigo-900/30 to-purple-900/30 border border-indigo-700 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-white text-lg flex items-center gap-2">
                      <Key className="w-5 h-5" />
                      İki Faktörlü Doğrulama (2FA)
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${status?.enabled ? 'bg-green-500/20 text-green-300' : 'bg-yellow-500/20 text-yellow-300'}`}>
                      {status?.enabled ? 'Aktif' : 'Pasif'}
                    </span>
                  </div>
                  <p className="text-slate-300 text-sm mb-4">
                    Hesabınızın güvenliğini artırmak için Authenticator uygulamasını bağlayın.
                  </p>
                  {!status?.enabled && (
                    <Button 
                      onClick={() => navigate('/admin-2fa-setup')}
                      size="sm"
                      className="bg-indigo-600 hover:bg-indigo-700 text-white"
                    >
                      <Lock className="w-4 h-4 mr-2" />
                      Authenticator Kurulumu
                    </Button>
                  )}
                </div>

                {/* Tips & Features */}
                <div className="space-y-4">
                  {/* Tip */}
                  <div className="bg-blue-900/30 border border-blue-700 rounded-xl p-6">
                    <h3 className="font-bold text-white mb-2">💡 İpucu</h3>
                    <p className="text-slate-300 text-sm">
                      Yeni bir blog yazısı eklemek için "Blog Yazıları" sekmesine gidin
                    </p>
                  </div>

                  {/* Feature */}
                  <div className="bg-green-900/30 border border-green-700 rounded-xl p-6">
                    <h3 className="font-bold text-white mb-2">✨ Özellik</h3>
                    <p className="text-slate-300 text-sm">
                      Tüm yazılarınız otomatik olarak kaydedilir
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "posts" && (
            <div>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-6 mb-6">
                <h2 className="text-2xl font-bold text-white">
                  Blog Yazılarını Yönet
                </h2>
                <Button
                  onClick={() => setShowNewPostForm(!showNewPostForm)}
                  className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  <Plus className="w-4 h-4" />
                  Yeni Yazı
                </Button>
              </div>

              {showNewPostForm && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg mb-6"
                >
                  <div className="space-y-4">
                    <div>
                      <Label className="text-white">Başlık</Label>
                      <Input
                        placeholder="Yazı başlığı"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="mt-2 bg-slate-700 border-slate-600 text-white placeholder-slate-500"
                      />
                    </div>
                    <div>
                      <Label className="text-white">Özet</Label>
                      <Input
                        placeholder="Kısa özet"
                        value={formData.excerpt}
                        onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                        className="mt-2 bg-slate-700 border-slate-600 text-white placeholder-slate-500"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-white">Kategori</Label>
                        <Input
                          placeholder="Kategori adı"
                          value={formData.category}
                          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                          className="mt-2 bg-slate-700 border-slate-600 text-white placeholder-slate-500"
                        />
                      </div>
                      <div>
                        <Label className="text-white">Etiketler (virgülle ayrılı)</Label>
                        <Input
                          placeholder="React, JavaScript, Web"
                          value={formData.tags}
                          onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                          className="mt-2 bg-slate-700 border-slate-600 text-white placeholder-slate-500"
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-white">İçerik</Label>
                      <textarea
                        placeholder="Yazı içeriğini yazın..."
                        rows={6}
                        value={formData.content}
                        onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                        className="mt-2 w-full px-4 py-3 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-slate-500"
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <Button
                        onClick={handleAddPost}
                        className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white flex-1 sm:flex-none"
                      >
                        <Plus className="w-4 h-4" />
                        Yazıyı Ekle
                      </Button>
                      <Button
                        onClick={() => setShowNewPostForm(false)}
                        variant="outline"
                        className="gap-2 flex-1 sm:flex-none border-slate-600 text-slate-300 hover:bg-slate-700"
                      >
                        <X className="w-4 h-4" />
                        İptal
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}

              <div className="space-y-4">
                {posts.map((post) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="bg-slate-800 border border-slate-700 p-4 rounded-lg shadow flex items-center justify-between"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-white">
                        {post.title}
                      </h3>
                      <p className="text-sm text-slate-400">
                        {post.category} • {post.date}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="gap-1 border-slate-600 text-slate-300 hover:bg-slate-700">
                        <Edit2 className="w-4 h-4" />
                        Düzenle
                      </Button>
                      <Button
                        onClick={() => handleDeletePost(post.id)}
                        variant="outline"
                        size="sm"
                        className="gap-1 text-red-400 border-red-900 hover:bg-red-900/30"
                      >
                        <Trash2 className="w-4 h-4" />
                        Sil
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "messages" && (
            <div>
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    İletişim Mesajları
                  </h2>
                  <p className="text-slate-400 mt-1">
                    Formdan gelen mesajları buradan görebilir ve silebilirsiniz.
                  </p>
                </div>
                <button
                  onClick={handleRefreshMessages}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 transition"
                >
                  Yenile
                </button>
              </div>

              {messages.length === 0 ? (
                <div className="bg-slate-800 border border-slate-700 rounded-xl p-8 shadow-lg text-slate-400">
                  Henüz yeni bir mesaj yok.
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`rounded-xl shadow-lg transition-all p-6 ${
                        expandedMessage === message.id
                          ? "bg-gradient-to-br from-indigo-900/50 to-purple-900/50 border-2 border-indigo-600"
                          : "bg-slate-800 border border-slate-700"
                      }`}
                    >
                      <div className="flex flex-col gap-4">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="text-lg font-semibold text-white">
                                {message.subject}
                              </h3>
                              {message.reply && (
                                <span className="px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded-full font-semibold">
                                  Yanıtlandı
                                </span>
                              )}
                              {!message.isRead && (
                                <span className="px-2 py-1 bg-yellow-500/20 text-yellow-300 text-xs rounded-full font-semibold">
                                  Yeni
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-slate-400 mt-1">
                              {message.timestamp
                                ? new Date(message.timestamp).toLocaleString("tr-TR")
                                : "Tarih bilinmiyor"}
                            </p>
                          </div>
                          <div className="flex gap-2 flex-wrap">
                            <button
                              onClick={() => {
                                const newExpandedId = expandedMessage === message.id ? null : message.id;
                                setExpandedMessage(newExpandedId);
                                
                                if (newExpandedId === message.id && !message.isRead) {
                                  markMessageAsRead(message.id);
                                  setMessages(getMessages());
                                }
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-indigo-600 px-3 py-1 text-sm text-indigo-400 hover:bg-indigo-900/30 transition"
                            >
                              {expandedMessage === message.id ? (
                                <>
                                  <ChevronUp className="w-4 h-4" />
                                  Kapat
                                </>
                              ) : (
                                <>
                                  <ChevronDown className="w-4 h-4" />
                                  Açılı Görünüm
                                </>
                              )}
                            </button>
                            <button
                              onClick={() => handleDeleteMessage(message.id)}
                              className="rounded-lg border border-red-900 px-3 py-1 text-sm text-red-400 hover:bg-red-900/30 transition"
                            >
                              Sil
                            </button>
                          </div>
                        </div>

                        {expandedMessage === message.id && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-4 border-t border-slate-700 pt-4"
                          >
                            {/* Sender Info */}
                            <div className="bg-slate-700/50 p-4 rounded-lg border border-slate-600">
                              <p className="text-sm font-semibold text-slate-400 mb-3">
                                📧 Gönderici Bilgileri
                              </p>
                              <div className="space-y-2">
                                <p className="text-sm text-slate-300">
                                  <span className="font-semibold">Ad:</span> {message.name}
                                </p>
                                <p className="text-sm text-slate-300">
                                  <span className="font-semibold">Email:</span>{" "}
                                  <a
                                    href={`mailto:${message.email}`}
                                    className="text-indigo-400 hover:underline"
                                  >
                                    {message.email}
                                  </a>
                                </p>
                              </div>
                            </div>

                            {/* Message */}
                            <div className="bg-slate-700/50 p-4 rounded-lg border border-slate-600">
                              <p className="text-sm font-semibold text-slate-400 mb-3">
                                💬 Gönderilen Mesaj
                              </p>
                              <p className="text-slate-300 whitespace-pre-wrap">
                                {message.message}
                              </p>
                            </div>

                            {/* Current Reply */}
                            {message.reply && (
                              <div className="bg-green-900/30 p-4 rounded-lg border border-green-700">
                                <p className="text-sm font-semibold text-green-400 mb-3">
                                  ✅ Gönderilen Yanıt
                                </p>
                                <p className="text-green-100 whitespace-pre-wrap">
                                  {message.reply}
                                </p>
                                {message.repliedAt && (
                                  <p className="text-xs text-green-400 mt-3">
                                    Yanıtlandığı Zaman: {new Date(message.repliedAt).toLocaleString("tr-TR")}
                                  </p>
                                )}
                              </div>
                            )}

                            {/* Reply Form */}
                            <div className="bg-slate-700/50 p-4 rounded-lg border border-slate-600">
                              <p className="text-sm font-semibold text-slate-400 mb-3">
                                {message.reply ? "📝 Yanıtı Güncelle" : "📝 Yanıt Gönder"}
                              </p>
                              <div className="space-y-3">
                                <textarea
                                  placeholder="Gönderene döndürmek istediğiniz yanıtı yazın..."
                                  rows={4}
                                  value={replyText[message.id] || ""}
                                  onChange={(e) =>
                                    setReplyText({
                                      ...replyText,
                                      [message.id]: e.target.value,
                                    })
                                  }
                                  className="w-full px-3 py-2 rounded-lg bg-slate-600 border border-slate-500 text-white placeholder-slate-400"
                                />
                                <div className="flex gap-2 flex-col sm:flex-row">
                                  <Button
                                    onClick={() => handleSendReply(message.id, message)}
                                    className="gap-2 bg-green-600 hover:bg-green-700 text-white flex-1"
                                  >
                                    <Send className="w-4 h-4" />
                                    Yanıtı Gönder
                                  </Button>
                                  <button
                                    onClick={() => {
                                      const emailText = `
Konu: Re: ${message.subject}

${message.name} adına,

${replyText[message.id] || ""}

En iyi dileklerimle,
Yönetici`.trim();
                                        navigator.clipboard.writeText(emailText);
                                        toast.success("Email şablonu panoya kopyalandı!");
                                      }}
                                      className="px-4 py-2 rounded-lg border border-blue-600 bg-blue-900/30 text-blue-400 hover:bg-blue-900/50 transition"
                                    >
                                      📋 Pano'ya Kopyala
                                    </button>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}

                        {/* Compact View */}
                        {expandedMessage !== message.id && (
                          <div className="space-y-2 border-t border-slate-700 pt-4">
                            <p className="text-slate-300 line-clamp-2">
                              {message.message}
                            </p>
                            <p className="text-sm text-slate-400">
                              👤 {message.name} • 📧 {message.email}
                            </p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "users" && (
            <div>
              <div className="mb-6 p-4 rounded-lg border-2" style={{
                borderColor: wsConnected ? '#10b981' : '#ef4444',
                backgroundColor: wsConnected ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'
              }}>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${wsConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                    <span className={`font-semibold ${wsConnected ? 'text-green-400' : 'text-red-400'}`}>
                      {wsConnected ? '🔴 CANLI MOD AÇIK' : '⚪ Çevrimdışı (polling)'}
                    </span>
                  </div>
                  {wsConnected && <span className="text-green-300 text-sm">✨ Yeni kayıtlar anında gösterilecek</span>}
                </div>
              </div>

              <h2 className="text-2xl font-bold text-white mb-6">
                Kullanıcıları Yönet ({allUsers.filter(u => !u.isAdmin).length} kullanıcı)
              </h2>
              <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden shadow-lg">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-700">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">
                          Ad
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">
                          E-posta
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">
                          Kayıt Türü
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">
                          Durum
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">
                          İşlemler
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {allUsers.filter(u => !u.isAdmin).map((u: any, index: number) => (
                        <tr
                          key={index}
                          className="border-t border-slate-700 hover:bg-slate-700/50 transition"
                        >
                          <td className="px-6 py-4 text-white font-medium">
                            {u.name}
                          </td>
                          <td className="px-6 py-4 text-slate-300">
                            {u.email}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              u.googleId
                                ? "bg-blue-500/20 text-blue-300"
                                : "bg-slate-600 text-slate-300"
                            }`}>
                              {u.googleId ? "🔵 Google" : "📝 Normal"}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-sm font-bold ${
                                u.isBlocked
                                  ? "bg-red-500/20 text-red-400"
                                  : "bg-green-500/20 text-green-400"
                              }`}>
                                {u.isBlocked ? "🔴" : "🟢"}
                              </span>
                              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                u.isBlocked
                                  ? "bg-red-500/20 text-red-300"
                                  : "bg-green-500/20 text-green-300"
                              }`}>
                                {u.isBlocked ? "🔒 Bloke" : "✅ Aktif"}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex gap-2 flex-wrap">
                              <Button
                                onClick={() => handleAccessUserAccount(u)}
                                variant="outline"
                                size="sm"
                                className="gap-2 text-xs border-slate-600 text-slate-300 hover:bg-slate-700"
                              >
                                <Eye className="w-4 h-4" />
                                Eriş
                              </Button>


                              {/* Her zaman iki buton göster */}
                              <Button
                                onClick={() => handleToggleUserStatus(u.id, u.name, false)}
                                disabled={togglingUserId === u.id || !u.isBlocked}
                                size="sm"
                                className={`gap-2 text-xs bg-green-600 hover:bg-green-700 ${togglingUserId === u.id || !u.isBlocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                              >
                                {togglingUserId === u.id && !u.isBlocked ? (
                                  <span className="inline-block animate-spin">⏳</span>
                                ) : (
                                  <>
                                    <UserCheck className="w-4 h-4" />
                                    Aktif Et
                                  </>
                                )}
                              </Button>
                              <Button
                                onClick={() => handleToggleUserStatus(u.id, u.name, true)}
                                disabled={togglingUserId === u.id || u.isBlocked}
                                size="sm"
                                className={`gap-2 text-xs bg-orange-600 hover:bg-orange-700 ${togglingUserId === u.id || u.isBlocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                              >
                                {togglingUserId === u.id && u.isBlocked ? (
                                  <span className="inline-block animate-spin">⏳</span>
                                ) : (
                                  <>
                                    <Ban className="w-4 h-4" />
                                    Bloke Et
                                  </>
                                )}
                              </Button>

                              <Button
                                onClick={() => setDeleteConfirm(u.id)}
                                disabled={deletingUserId === u.id}
                                size="sm"
                                className={`gap-2 text-xs bg-red-600 hover:bg-red-700 ${deletingUserId === u.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                              >
                                {deletingUserId === u.id ? (
                                  <span className="inline-block animate-spin">⏳</span>
                                ) : (
                                  <>
                                    <Trash className="w-4 h-4" />
                                    Sil
                                  </>
                                )}
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {allUsers.filter(u => !u.isAdmin).length === 0 && (
                  <div className="p-8 text-center text-slate-400">
                    Henüz kayıtlı kullanıcı yok.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Login Logs */}
          {activeTab === "logs" && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">
                Giriş Logları
              </h2>
              <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden shadow-lg">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-700">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">
                          📧 E-posta
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">
                          🌐 IP Adresi
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">
                          ⏰ Zaman
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">
                          ✅ Durum
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {loginLogs.length > 0 ? (
                        loginLogs.map((log: any, index: number) => (
                          <tr
                            key={index}
                            className="border-t border-slate-700 hover:bg-slate-700/50 transition"
                          >
                            <td className="px-6 py-4 text-white font-medium">
                              {log.email}
                            </td>
                            <td className="px-6 py-4 text-slate-300 font-mono">
                              {log.ip}
                            </td>
                            <td className="px-6 py-4 text-slate-300">
                              {log.timestamp}
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                log.success
                                  ? "bg-green-500/20 text-green-300"
                                  : "bg-red-500/20 text-red-300"
                              }`}>
                                {log.success ? "✅ Başarılı" : "❌ Başarısız"}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="px-6 py-8 text-center text-slate-400">
                            Henüz giriş logu yok.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Güvenlik */}
          {activeTab === "security" && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-indigo-900/30 to-purple-900/30 border border-indigo-700 rounded-xl p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${status?.enabled ? "bg-green-500/20" : "bg-yellow-500/20"}`}>
                      <Key className={`w-6 h-6 ${status?.enabled ? "text-green-400" : "text-yellow-400"}`} />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        İki Faktörlü Doğrulama (2FA)
                      </h3>
                      <p className="text-sm text-slate-300">
                        {status?.enabled
                          ? "2FA aktif. Yeni bir cihaz eklemek için yeniden kurulum başlatabilirsiniz."
                          : "Admin paneli için 2FA kurarak her girişte doğrulama kodu isteyin."}
                      </p>
                    </div>
                  </div>

                  {!status?.enabled && (
                    <Button
                      onClick={() => navigate('/admin-2fa-setup')}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2"
                    >
                      <Lock className="w-4 h-4" />
                      2FA Kur
                    </Button>
                  )}
                </div>
              </div>
              
              {/* Maintenance Mode */}
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${maintenanceMode ? "bg-amber-500/20" : "bg-slate-700"}`}>
                      <Wrench className={`w-6 h-6 ${maintenanceMode ? "text-amber-400" : "text-slate-400"}`} />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        🔧 Bakım Modu
                      </h3>
                      <p className="text-sm text-slate-300">
                        Bakım modunu aktif ettiğinizde tüm kullanıcılar siteye erişemez
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const newMode = !maintenanceMode;
                      setMaintenanceMode(newMode);
                      setMaintenanceModeState(newMode);
                      toast.success(newMode ? "🔧 Bakım modu aktif edildi" : "✅ Bakım modu kapatıldı");
                    }}
                    className={`px-6 py-3 rounded-lg font-semibold transition ${
                      maintenanceMode
                        ? "bg-amber-500 hover:bg-amber-600 text-white"
                        : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                    }`}
                  >
                    {maintenanceMode ? "🔴 Kapat" : "🟢 Aç"}
                  </button>
                </div>
              </div>

              {/* IP Blocking */}
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Ban className="w-5 h-5 text-red-400" />
                  IP Engelleme
                </h3>
                <p className="text-sm text-slate-300 mb-4">
                  Belirli IP adreslerini siteye erişimi engellemek için kullanın
                </p>
                
                <div className="flex gap-2 mb-4">
                  <Input
                    placeholder="IP adresi (örn: 192.168.1.100)"
                    value={newBlockedIP}
                    onChange={(e) => setNewBlockedIP(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white placeholder-slate-500"
                  />
                  <Button
                    onClick={() => {
                      if (newBlockedIP.trim()) {
                        addBlockedIP(newBlockedIP.trim());
                        setBlockedIPs(getBlockedIPs());
                        setNewBlockedIP("");
                        toast.success(`IP adresi engellendi: ${newBlockedIP}`);
                      }
                    }}
                    className="bg-red-600 hover:bg-red-700 gap-2 whitespace-nowrap"
                  >
                    <Ban className="w-4 h-4" />
                    Engelle
                  </Button>
                </div>

                <div className="space-y-2">
                  {blockedIPs.length > 0 ? (
                    blockedIPs.map((ip: string, index: number) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-red-500/10 rounded-lg border border-red-700"
                      >
                        <span className="font-mono text-white">
                          {ip}
                        </span>
                        <Button
                          onClick={() => {
                            removeBlockedIP(ip);
                            setBlockedIPs(getBlockedIPs());
                            toast.success(`IP engeli kaldırıldı: ${ip}`);
                          }}
                          variant="outline"
                          size="sm"
                          className="text-red-400 border-red-700 hover:bg-red-900/30"
                        >
                          <X className="w-4 h-4" />
                          Kaldır
                        </Button>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-400 text-center py-4">
                      Engellenmiş IP yok
                    </p>
                  )}
                </div>
              </div>

              {/* User Login History */}
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <History className="w-5 h-5 text-blue-400" />
                  Kullanıcı Son Giriş Bilgileri
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-700">
                      <tr>
                        <th className="px-4 py-2 text-left text-sm font-semibold text-white">
                          Kullanıcı
                        </th>
                        <th className="px-4 py-2 text-left text-sm font-semibold text-white">
                          Son IP
                        </th>
                        <th className="px-4 py-2 text-left text-sm font-semibold text-white">
                          Son Giriş
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {allUsers.filter(u => !u.isAdmin).map((u: any, index: number) => (
                        <tr key={index} className="border-t border-slate-700 hover:bg-slate-700/50 transition">
                          <td className="px-4 py-3 text-white">
                            {u.name}
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-300">
                            {u.lastLoginIP || "Bilinmiyor"}
                          </td>
                          <td className="px-4 py-3 text-slate-300">
                            {u.lastLoginTime || "Hiç giriş yapmamış"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === "database" && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">
                Veritabanı Tabloları
              </h2>
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg">
                <DatabaseTableViewer />
              </div>
            </div>
          )}

          {/* SSL Certificate */}
          {activeTab === "ssl" && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">
                SSL Sertifikası
              </h2>
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg">
                <SSLCertificateViewer />
              </div>
            </div>
          )}

          {/* Message Templates */}
          {activeTab === "templates" && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">
                Mesaj Şablonları
              </h2>
              
              {/* New Template */}
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg mb-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-green-400" />
                  Yeni Şablon Ekle
                </h3>
                <div className="space-y-4">
                  <div>
                    <Label className="text-white">Şablon Başlığı</Label>
                    <Input
                      placeholder="Örn: WhatsApp İletişim"
                      value={newTemplate.title}
                      onChange={(e) => setNewTemplate({ ...newTemplate, title: e.target.value })}
                      className="mt-2 bg-slate-700 border-slate-600 text-white placeholder-slate-500"
                    />
                  </div>
                  <div>
                    <Label className="text-white">Şablon İçeriği</Label>
                    <textarea
                      placeholder="Mesaj şablonu içeriği..."
                      rows={4}
                      value={newTemplate.content}
                      onChange={(e) => setNewTemplate({ ...newTemplate, content: e.target.value })}
                      className="mt-2 w-full px-3 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-slate-500"
                    />
                  </div>
                  <Button
                    onClick={() => {
                      addMessageTemplate({
                        id: Date.now(),
                        title: newTemplate.title,
                        content: newTemplate.content,
                      });
                      setMessageTemplates(getMessageTemplates());
                      setNewTemplate({ title: "", content: "" });
                      toast.success("Şablon başarıyla eklendi!");
                    }}
                    className="bg-green-600 hover:bg-green-700 gap-2 text-white"
                  >
                    <Save className="w-4 h-4" />
                    Şablonu Kaydet
                  </Button>
                </div>
              </div>

              {/* Existing Templates */}
              <div className="space-y-4">
                {messageTemplates.length > 0 ? (
                  messageTemplates.map((template: any, index: number) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`bg-slate-800 rounded-xl p-6 shadow-lg border-2 transition-all ${
                        selectedTemplate === template.id
                          ? "border-indigo-500"
                          : "border-slate-700"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-white mb-2">
                            {template.title}
                          </h3>
                          <p className="text-slate-300 whitespace-pre-wrap">
                            {template.content}
                          </p>
                        </div>
                        <div className="flex gap-2 flex-shrink-0">
                          <Button
                            onClick={() => {
                              setSelectedTemplate(selectedTemplate === template.id ? null : template.id);
                              setReplyText({ ...replyText, [0]: template.content });
                              toast.success("Şablon içeriği mesaj alanına kopyalandı!");
                            }}
                            variant="outline"
                            size="sm"
                            className="gap-1 border-slate-600 text-slate-300 hover:bg-slate-700"
                          >
                            <Copy className="w-4 h-4" />
                            Kullan
                          </Button>
                          <Button
                            onClick={() => {
                              deleteMessageTemplate(template.id);
                              setMessageTemplates(getMessageTemplates());
                              toast.success("Şablon silindi");
                            }}
                            size="sm"
                            className="gap-1 bg-red-600 hover:bg-red-700 text-white"
                          >
                            <Trash2 className="w-4 h-4" />
                            Sil
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="bg-slate-800 border border-slate-700 rounded-xl p-8 shadow-lg text-center text-slate-400">
                    Henüz mesaj şablonu yok.
                  </div>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </main>

    {/* Delete Confirmation Dialog */}
    {deleteConfirm && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
        onClick={() => setDeleteConfirm(null)}
      >
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-slate-800 border border-slate-700 rounded-xl p-6 max-w-md w-full mx-4 shadow-xl"
        >
          <h3 className="text-lg font-bold text-white mb-4">
            ⚠️ Hesabı Sil
          </h3>
          <p className="text-slate-300 mb-6">
                Bu kullanıcının hesabını silmek istediğinize emin misiniz? Bu işlem geri alınamaz.
              </p>
              <div className="flex gap-3">
                <Button
                  onClick={() => setDeleteConfirm(null)}
                  variant="outline"
                  disabled={deletingUserId === deleteConfirm}
                  className="flex-1"
                >
                  İptal
                </Button>
                <Button
                  onClick={() => {
                    const userToDelete = allUsers.find(u => u.id === deleteConfirm);
                    if (userToDelete) {
                      handleDeleteUser(deleteConfirm, userToDelete.name);
                    }
                  }}
                  disabled={deletingUserId === deleteConfirm}
                  className={`flex-1 bg-red-600 hover:bg-red-700 ${deletingUserId === deleteConfirm ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {deletingUserId === deleteConfirm ? (
                    <>
                      <span className="inline-block animate-spin">⏳</span> Siliniyor...
                    </>
                  ) : (
                    'Sil'
                  )}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Access Account Modal */}
        {showAccessAccountModal && selectedUserForAccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowAccessAccountModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-2xl w-full shadow-xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                  👤 Hesap Detayları
                </h3>
                <button
                  onClick={() => setShowAccessAccountModal(false)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Temel Bilgiler */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Ad</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {selectedUserForAccess.name}
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">E-posta</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white break-all">
                      {selectedUserForAccess.email}
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Kullanıcı ID</p>
                    <p className="text-sm font-mono text-gray-900 dark:text-white break-all">
                      {selectedUserForAccess.id}
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Kayıt Tarihi</p>
                    <p className="text-sm text-gray-900 dark:text-white">
                      {selectedUserForAccess.createdAt}
                    </p>
                  </div>
                </div>

                {/* Hesap Durumu */}
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                    Hesap Durumu
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full ${selectedUserForAccess.isBlocked ? 'bg-red-500' : 'bg-green-500'}`}></span>
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        {selectedUserForAccess.isBlocked ? '🔒 Bloke Edilmiş' : '✅ Aktif'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full ${selectedUserForAccess.googleId ? 'bg-blue-500' : 'bg-gray-500'}`}></span>
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        {selectedUserForAccess.googleId ? '🔵 Google' : '📝 Normal'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Giriş Bilgileri */}
                {selectedUserForAccess.lastLoginTime && (
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                      Son Giriş Bilgileri
                    </h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Zaman:</span>
                        <span className="text-gray-900 dark:text-white">{selectedUserForAccess.lastLoginTime}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600 dark:text-gray-400">IP Adresi:</span>
                        <span className="font-mono text-gray-900 dark:text-white">{selectedUserForAccess.lastLoginIP || 'Bilinmiyor'}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Profil Resmi */}
                {selectedUserForAccess.profilePicture && (
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                      Profil Resmi
                    </h4>
                    <img 
                      src={selectedUserForAccess.profilePicture} 
                      alt={selectedUserForAccess.name}
                      className="w-24 h-24 rounded-lg object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-6 border-t border-gray-200 dark:border-gray-700 pt-6">
                <Button
                  onClick={() => setShowAccessAccountModal(false)}
                  className="flex-1"
                >
                  Kapat
                </Button>
                <Button
                  onClick={() => handleLoginAsUser(selectedUserForAccess)}
                  variant="destructive"
                  className="flex-1"
                >
                  Kullanıcı Olarak Giriş Yap
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
    </div>
  );
}
