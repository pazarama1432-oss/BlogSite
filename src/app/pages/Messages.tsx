import { useEffect, useState } from "react";
import { Navigate } from "react-router";
import { motion } from "motion/react";
import { ChevronDown, ChevronUp, X, Send, Trash2, BarChart3 } from "lucide-react";
import { Button } from "../components/ui/button";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { getMessages, deleteMessage, replyToMessage, markMessageAsRead, MessageRecord, disableNotificationsOnAdminReply } from "../lib/messageDb";

export function Messages() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [expandedMessage, setExpandedMessage] = useState<number | null>(null);
  const [replyText, setReplyText] = useState<{ [key: number]: string }>({});

  useEffect(() => {
    // Component mount olduğunda mesajları yükle
    const loadMessages = () => {
      const msgs = getMessages();
      console.log("📬 Mesajlar yüklendi:", msgs.length, "adet");
      setMessages(msgs);
    };

    loadMessages();
    
    // Mesajları her 3 saniyede bir canlı güncelle
    const interval = setInterval(() => {
      loadMessages();
    }, 3000);
    
    return () => clearInterval(interval);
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

  // Admin kontrolü: isAdmin flag'ı kontrol et
  const isAdmin = user?.isAdmin === true;

  if (!user) {
    return <Navigate to="/" />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-100 mb-4">
            Erişim Reddedildi
          </h2>
          <p className="text-slate-400">
            Sadece yöneticiler bu sayfaya erişebilir
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 sm:py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8 sm:mb-12"
        >
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-2 px-2">
            İletişim Mesajları
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 px-2">
            Formdan gelen tüm mesajları buradan yönetin
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-12">
          {[
            { label: "Toplam Mesaj", value: messages.length, color: "indigo" },
            { label: "Okunmamış", value: messages.filter((m: any) => !m.isRead).length, color: "yellow" },
            { label: "Yanıtlandı", value: messages.filter((m: any) => m.reply).length, color: "green" },
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-lg"
            >
              <div className="flex items-center justify-between gap-3 sm:gap-4">
                <div>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-1 sm:mb-2">
                    {stat.label}
                  </p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                    {stat.value}
                  </p>
                </div>
                <div className={`w-10 sm:w-12 h-10 sm:h-12 bg-gradient-to-br from-${stat.color}-500 to-${stat.color === 'indigo' ? 'purple' : stat.color === 'yellow' ? 'orange' : 'emerald'}-500 rounded-lg flex items-center justify-center flex-shrink-0`}>
                  <BarChart3 className="w-5 sm:w-6 h-5 sm:h-6 text-white" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Messages Content */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <div>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Tüm Mesajlar
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Formdan gelen mesajları yönetin, yanıtlayın ve silin
                </p>
              </div>
              <button
                onClick={handleRefreshMessages}
                className="inline-flex items-center gap-2 rounded-full border border-gray-300 dark:border-gray-600 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                🔄 Yenile
              </button>
            </div>

            {messages.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-8 sm:p-12 shadow-lg text-center">
                <p className="text-gray-600 dark:text-gray-400 text-lg">
                  Henüz yeni bir mesaj yok.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`rounded-xl shadow-lg transition-all ${
                      expandedMessage === message.id
                        ? "bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-2 border-indigo-300 dark:border-indigo-600"
                        : "bg-white dark:bg-gray-800"
                    } p-6`}
                  >
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                              {message.subject}
                            </h3>
                            {message.reply && (
                              <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs rounded-full font-semibold">
                                Yanıtlandı
                              </span>
                            )}
                            {!message.isRead && (
                              <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-xs rounded-full font-semibold">
                                Yeni
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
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
                              
                              // Mesajı okundu olarak işaretle
                              if (newExpandedId === message.id && !message.isRead) {
                                markMessageAsRead(message.id);
                                setMessages(getMessages());
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded-full border border-indigo-300 dark:border-indigo-600 px-3 py-1 text-sm text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition"
                          >
                            {expandedMessage === message.id ? (
                              <>
                                <ChevronUp className="w-4 h-4" />
                                Kapat
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-4 h-4" />
                                Aç
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => handleDeleteMessage(message.id)}
                            className="rounded-full border border-red-200 dark:border-red-800 px-3 py-1 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition"
                          >
                            Sil
                          </button>
                        </div>
                      </div>

                      {expandedMessage === message.id && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="space-y-4 border-t border-indigo-200 dark:border-indigo-700 pt-4"
                        >
                          {/* Gönderici Bilgileri */}
                          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3">
                              📧 Gönderici Bilgileri
                            </p>
                            <div className="space-y-2">
                              <p className="text-sm text-gray-700 dark:text-gray-300">
                                <span className="font-semibold">Ad:</span> {message.name}
                              </p>
                              <p className="text-sm text-gray-700 dark:text-gray-300">
                                <span className="font-semibold">Email:</span>{" "}
                                <a
                                  href={`mailto:${message.email}`}
                                  className="text-indigo-600 dark:text-indigo-400 hover:underline"
                                >
                                  {message.email}
                                </a>
                              </p>
                            </div>
                          </div>

                          {/* Mesaj */}
                          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3">
                              💬 Gönderilen Mesaj
                            </p>
                            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                              {message.message}
                            </p>
                          </div>

                          {/* Mevcut Yanıt (varsa) */}
                          {message.reply && (
                            <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-700">
                              <p className="text-sm font-semibold text-green-700 dark:text-green-400 mb-3">
                                ✅ Gönderilen Yanıt
                              </p>
                              <p className="text-green-900 dark:text-green-100 whitespace-pre-wrap">
                                {message.reply}
                              </p>
                              {message.repliedAt && (
                                <p className="text-xs text-green-600 dark:text-green-500 mt-3">
                                  Yanıtlandığı Zaman: {message.repliedAt ? new Date(message.repliedAt).toLocaleString("tr-TR") : "Tarih bilinmiyor"}
                                </p>
                              )}
                            </div>
                          )}

                          {/* Yeni Yanıt Formu */}
                          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3">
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
                                className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-400 text-sm"
                              />
                              <div className="flex gap-2 flex-col sm:flex-row">
                                <Button
                                  onClick={() => handleSendReply(message.id, message)}
                                  className="gap-2 bg-green-600 hover:bg-green-700 text-sm flex-1"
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
                                  className="px-4 py-2 rounded-lg border border-blue-300 dark:border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition text-sm"
                                >
                                  📋 Pano'ya Kopyala
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {/* Kompakt Görünüm */}
                      {expandedMessage !== message.id && (
                        <div className="space-y-2 border-t border-gray-200 dark:border-gray-700 pt-4">
                          <p className="text-gray-700 dark:text-gray-300 line-clamp-2">
                            {message.message}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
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
        </motion.div>
      </div>
    </div>
  );
}
