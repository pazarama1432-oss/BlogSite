export type MessageRecord = {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  timestamp: string;
  reply?: string;
  repliedAt?: string;
  isRead?: boolean;
};

const MESSAGES_KEY = "blog_messages_storage";

// Otomatik yanıt mesajı şablonu
const AUTO_REPLY_TEMPLATE = `Merhaba! Size 0 530 479 95 38 numaram üzerinden WhatsApp ile ulaşabilirsiniz. En kısa sürede size dönüş yapacağım. 😊`;

/**
 * localStorage'dan mesajları al
 */
export function getMessages(): MessageRecord[] {
  if (typeof window === "undefined") return [];
  
  try {
    const stored = localStorage.getItem(MESSAGES_KEY);
    if (!stored) return [];
    
    const messages = JSON.parse(stored) as MessageRecord[];
    return messages.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  } catch (error) {
    console.error("Error getting messages:", error);
    return [];
  }
}

/**
 * localStorage'a yeni mesaj ekle (otomatik yanıt ile birlikte)
 */
export function insertMessage(message: MessageRecord) {
  if (typeof window === "undefined") return;
  
  try {
    const messages = getMessages();
    messages.push({
      ...message,
      isRead: message.isRead || false,
      reply: AUTO_REPLY_TEMPLATE,
      repliedAt: new Date().toISOString(),
    });
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
    console.log("✅ Mesaj kaydedildi (otomatik yanıt eklendi):", message.name, message.email);
  } catch (error) {
    console.error("Error inserting message:", error);
  }
}

/**
 * Mesajı sil
 */
export function deleteMessage(id: number) {
  if (typeof window === "undefined") return;
  
  try {
    const messages = getMessages();
    const filtered = messages.filter(m => m.id !== id);
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(filtered));
    console.log("✅ Mesaj silindi");
  } catch (error) {
    console.error("Error deleting message:", error);
  }
}

/**
 * Mesaja yanıt ekle
 */
export function replyToMessage(id: number, reply: string) {
  if (typeof window === "undefined") return;
  
  try {
    const messages = getMessages();
    const message = messages.find(m => m.id === id);
    
    if (message) {
      message.reply = reply;
      message.repliedAt = new Date().toISOString();
      localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
      console.log("✅ Yanıt kaydedildi");
    }
  } catch (error) {
    console.error("Error replying to message:", error);
  }
}

/**
 * Mesajı okundu olarak işaretle
 */
export function markMessageAsRead(id: number) {
  if (typeof window === "undefined") return;
  
  try {
    const messages = getMessages();
    const message = messages.find(m => m.id === id);
    
    if (message) {
      message.isRead = true;
      localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
    }
  } catch (error) {
    console.error("Error marking message as read:", error);
  }
}

/**
 * Veritabanını başlat (opsiyonel - eski sistem uyumluluğu için)
 */
export function initMessageDb() {
  // Artık gerekli değil - localStorage otomatik olarak kullanılıyor
  if (typeof window === "undefined") return;
  console.log("✅ Mesaj sistemi hazır");
}

// ====== USER NOTIFICATION PREFERENCES ======

export type UserNotificationPreferences = {
  userId: string;
  email: string;
  emailNotifications: boolean;
  commentNotifications: boolean;
  userMessageSent: boolean; // Kullanıcı manuel olarak değiştirdi mi?
  userCommentChanged: boolean; // Kullanıcı manuel olarak değiştirdi mi?
  lastUpdated: string;
};

const PREFERENCES_KEY = "user_notification_preferences";

/**
 * Tüm kullanıcı tercihlerini al
 */
export function getAllPreferences(): UserNotificationPreferences[] {
  if (typeof window === "undefined") return [];
  
  try {
    const stored = localStorage.getItem(PREFERENCES_KEY);
    if (!stored) return [];
    
    const prefs = JSON.parse(stored) as UserNotificationPreferences[];
    return prefs;
  } catch (error) {
    console.error("Error getting preferences:", error);
    return [];
  }
}

/**
 * Belirli bir kullanıcının tercihlerini al
 */
export function getUserPreferences(userId: string, email: string): UserNotificationPreferences {
  if (typeof window === "undefined") return createDefaultPreferences(userId, email);
  
  try {
    const prefs = getAllPreferences();
    const userPref = prefs.find(p => p.userId === userId || p.email === email);
    
    if (userPref) {
      return userPref;
    }
    
    // Tercihler yoksa varsayılanları döndür
    return createDefaultPreferences(userId, email);
  } catch (error) {
    console.error("Error getting user preferences:", error);
    return createDefaultPreferences(userId, email);
  }
}

/**
 * Varsayılan tercihler oluştur
 */
function createDefaultPreferences(userId: string, email: string): UserNotificationPreferences {
  return {
    userId,
    email,
    emailNotifications: false, // Yeni kullanıcılar için KAPAL
    commentNotifications: false, // Yeni kullanıcılar için KAPAL
    userMessageSent: false, // Sistem otomatik olarak değiştirdi
    userCommentChanged: false, // Sistem otomatik olarak değiştirdi
    lastUpdated: new Date().toISOString(),
  };
}

/**
 * Kullanıcı tercihlerini kaydet
 */
export function saveUserPreferences(preferences: UserNotificationPreferences) {
  if (typeof window === "undefined") return;
  
  try {
    const allPrefs = getAllPreferences();
    const index = allPrefs.findIndex(p => p.userId === preferences.userId);
    
    if (index !== -1) {
      allPrefs[index] = {
        ...preferences,
        lastUpdated: new Date().toISOString(),
      };
    } else {
      allPrefs.push({
        ...preferences,
        lastUpdated: new Date().toISOString(),
      });
    }
    
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(allPrefs));
    console.log("✅ Bildirim tercihleri kaydedildi:", preferences.email);
  } catch (error) {
    console.error("Error saving preferences:", error);
  }
}

/**
 * Kullanıcı mesaj gönderdiğinde bildirimleri otomatik AÇ
 */
export function enableNotificationsOnUserMessage(userId: string, email: string) {
  if (typeof window === "undefined") return;
  
  try {
    const prefs = getUserPreferences(userId, email);
    
    // Eğer kullanıcı manual değiştirmediyse otomatik aç
    if (!prefs.userMessageSent) {
      const updatedPrefs = {
        ...prefs,
        emailNotifications: true,
        userMessageSent: false, // Sistem otomatik olarak açtı, manual değil
      };
      saveUserPreferences(updatedPrefs);
      console.log("✅ Bildirimleri otomatik açıldı (kullanıcı mesaj gönderdi)");
    }
  } catch (error) {
    console.error("Error enabling notifications:", error);
  }
}

/**
 * Admin cevap gönderdiğinde bildirimleri otomatik KAPAT
 */
export function disableNotificationsOnAdminReply(email: string) {
  if (typeof window === "undefined") return;
  
  try {
    const allPrefs = getAllPreferences();
    const userPref = allPrefs.find(p => p.email === email);
    
    if (userPref) {
      // Eğer kullanıcı manual değiştirmediyse otomatik kapat
      if (!userPref.userMessageSent) {
        const updatedPrefs = {
          ...userPref,
          emailNotifications: false,
          userMessageSent: false, // Sistem otomatik olarak kapattı
        };
        saveUserPreferences(updatedPrefs);
        console.log("✅ Bildirimleri otomatik kapatıldı (admin cevap verdi)");
      }
    }
  } catch (error) {
    console.error("Error disabling notifications:", error);
  }
}

/**
 * Kullanıcı manuel olarak ayarı değiştirdiğinde işaretle
 */
export function markNotificationAsUserChanged(userId: string, email: string, isEmailNotifications: boolean) {
  if (typeof window === "undefined") return;
  
  try {
    const prefs = getUserPreferences(userId, email);
    
    const updatedPrefs = {
      ...prefs,
      emailNotifications: isEmailNotifications,
      userMessageSent: true, // Kullanıcı manuel olarak değiştirdi
    };
    saveUserPreferences(updatedPrefs);
    console.log("✅ Bildirimleri kullanıcı manual olarak değiştirdi");
  } catch (error) {
    console.error("Error marking as user changed:", error);
  }
}

/**
 * Kullanıcının tüm yanıtlarını al (Profile sayfası için)
 */
export function getUserReplies(userEmail: string): MessageRecord[] {
  if (typeof window === "undefined") return [];
  
  try {
    const messages = getMessages();
    // Kullanıcının mesajlarından, admin tarafından cevap verilenleri al
    const replies = messages.filter(m => 
      m.email === userEmail && m.reply && m.repliedAt
    );
    return replies;
  } catch (error) {
    console.error("Error getting user replies:", error);
    return [];
  }
}
