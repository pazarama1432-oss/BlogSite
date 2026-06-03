import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import crypto from 'crypto';

/**
 * 2FA Utilities - Admin için zorunlu iki faktörlü kimlik doğrulama
 * Şifreleme: AES-256-GCM
 */

// Encryption key - production'da .env'den oku
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'your-encryption-key-change-in-production-32-chars';
const ENCRYPTION_IV_LENGTH = 16;
const ENCRYPTION_TAG_LENGTH = 16;

function deriveEncryptionKey(): Buffer {
  const key = ENCRYPTION_KEY.trim();
  const isHex = /^[0-9a-fA-F]+$/.test(key);

  if (isHex) {
    const buf = Buffer.from(key, 'hex');
    if (buf.length >= 32) {
      return buf.subarray(0, 32);
    }
  }

  return crypto.createHash('sha256').update(key, 'utf8').digest();
}

/**
 * 2FA secret şifrele
 * @param secret Şifreli olacak secret
 * @returns Şifreli string
 */
export function encryptTwoFactorSecret(secret: string): string {
  try {
    const iv = crypto.randomBytes(ENCRYPTION_IV_LENGTH);
    const cipher = crypto.createCipheriv(
      'aes-256-gcm',
      deriveEncryptionKey(),
      iv
    );

    let encrypted = cipher.update(secret, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag();
    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  } catch (error) {
    console.error('2FA Secret şifreleme hatası:', error);
    throw error;
  }
}

/**
 * 2FA secret'ı şifre çöz
 * @param encryptedSecret Şifreli secret
 * @returns Çözülen secret
 */
export function decryptTwoFactorSecret(encryptedSecret: string): string {
  try {
    const [iv, authTag, encrypted] = encryptedSecret.split(':');

    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      deriveEncryptionKey(),
      Buffer.from(iv, 'hex')
    );

    decipher.setAuthTag(Buffer.from(authTag, 'hex'));

    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  } catch (error) {
    console.error('2FA Secret çözme hatası:', error);
    throw error;
  }
}

/**
 * Admin için 2FA setup'ı başlat
 * @param userId Admin user ID
 * @param email Admin e-posta
 * @returns { secret, qrCode }
 */
export async function generateTwoFactorSecret(userId: string, email: string) {
  try {
    // Speakeasy ile secret oluştur
    const secret = speakeasy.generateSecret({
      name: `Blog Admin (${email})`,
      issuer: 'Blog Admin Panel',
      length: 32,
    });

    if (!secret.otpauth_url) {
      throw new Error('OTPAuth URL oluşturulamadı');
    }

    // QR Code oluştur
    const qrCode = await QRCode.toDataURL(secret.otpauth_url);

    return {
      secret: secret.base32, // Bu şifrelenecek
      qrCode, // Frontend'e gönderilecek
      otpauth_url: secret.otpauth_url, // Backup
    };
  } catch (error) {
    console.error('2FA Secret oluşturma hatası:', error);
    throw error;
  }
}

/**
 * 2FA kodunu doğrula
 * @param secret Deşifre edilmiş base32 secret
 * @param token 6 haneli kod
 * @returns Doğru mu?
 */
export function verifyTwoFactorToken(secret: string, token: string): boolean {
  try {
    // Boş veya geçersiz token kontrolü
    if (!token || token.length !== 6 || !/^\d+$/.test(token)) {
      return false;
    }

    const isValid = speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      window: 4, // ±4 time windows (120 sn) to account for time drift
    });

    return isValid;
  } catch (error) {
    console.error('2FA Token doğrulama hatası:', error);
    return false;
  }
}

/**
 * Backup codes oluştur (2FA unutuldu durumunda)
 * @returns 10 adet 8-karakterli kod
 */
export function generateBackupCodes(): string[] {
  const codes: string[] = [];
  for (let i = 0; i < 10; i++) {
    codes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
  }
  return codes;
}

/**
 * Backup code'u şifrele (database'de saklamak için)
 * @param codes Backup codes array
 * @returns Şifreli string
 */
export function encryptBackupCodes(codes: string[]): string {
  return encryptTwoFactorSecret(JSON.stringify(codes));
}

/**
 * Şifreli backup code'u çöz
 * @param encryptedCodes Şifreli codes
 * @returns Codes array
 */
export function decryptBackupCodes(encryptedCodes: string): string[] {
  try {
    const decoded = decryptTwoFactorSecret(encryptedCodes);
    return JSON.parse(decoded);
  } catch (error) {
    console.error('Backup codes çözme hatası:', error);
    return [];
  }
}

export const RECOVERY_CODE_TTL_MS = 5 * 60 * 1000;

export function generateRecoveryCode(length: number = 8): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < length; i++) {
    const idx = crypto.randomInt(0, alphabet.length);
    out += alphabet[idx];
  }
  return out;
}

export function hashRecoveryCode(code: string): string {
  return crypto.createHash('sha256').update(code.trim().toUpperCase(), 'utf8').digest('hex');
}

export function verifyRecoveryCode(params: {
  storedHash: string;
  expiresAt: string | Date;
  inputCode: string;
}): boolean {
  const { storedHash, expiresAt, inputCode } = params;
  if (!storedHash || !expiresAt || !inputCode) return false;

  const exp = expiresAt instanceof Date ? expiresAt : new Date(expiresAt);
  if (Number.isNaN(exp.getTime())) return false;
  if (Date.now() > exp.getTime()) return false;

  return hashRecoveryCode(inputCode) === storedHash;
}

/**
 * Backup code'u doğrula ve kullan (1 kez kullanılabilir)
 * @param codes Aktif codes
 * @param inputCode Kullanıcı girişi
 * @returns { isValid, updatedCodes }
 */
export function verifyBackupCode(codes: string[], inputCode: string): { isValid: boolean; updatedCodes: string[] } {
  const index = codes.indexOf(inputCode.toUpperCase());
  if (index === -1) {
    return { isValid: false, updatedCodes: codes };
  }

  // Kodu listeden kaldır (1 kez kullanılabilir)  
  const updatedCodes = codes.filter((_, i) => i !== index);
  return { isValid: true, updatedCodes };
}
