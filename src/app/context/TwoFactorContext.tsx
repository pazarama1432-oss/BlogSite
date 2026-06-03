import React, { useEffect, useState, useContext, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { apiClient } from '../lib/apiClient';
import { useCSRFToken } from '../lib/csrfManager';

/**
 * 2FA Context - Admin için zorunlu iki faktörlü kimlik doğrulama
 * Production-ready implementation
 */

interface TwoFactorSetup {
  secret: string;
  qrCode: string;
  backupCodes: string[];
}

interface TwoFactorStatus {
  enabled: boolean;
  verified: boolean;
  backupCodesCount: number;
}

interface TwoFactorContextType {
  // Setup
  startSetup: () => Promise<TwoFactorSetup | null>;
  setup: TwoFactorSetup | null;
  setupLoading: boolean;
  setupError: string | null;
  clearSetup: () => void;

  // Verify
  verifyCode: (secret: string, token: string, backupCodes: string[]) => Promise<string | null>;
  verifyWithRecoveryCode: (secret: string, recoveryCode: string, backupCodes: string[]) => Promise<string | null>;
  verifyLoading: boolean;
  verifyError: string | null;

  // Status
  checkStatus: () => Promise<TwoFactorStatus | null>;
  status: TwoFactorStatus | null;
  statusLoading: boolean;

  // Disable
  disable: (password: string) => Promise<boolean>;
  disableLoading: boolean;

  // 2FA Token
  twoFAToken: string | null;
  setTwoFAToken: (token: string | null) => void;
  hasTwoFAVerified: boolean;

  // Helpers
  isTwoFARequired: boolean; // Admin ise ve 2FA active değilse true
  is2FASetupComplete: boolean;
}

const TwoFactorContext = React.createContext<TwoFactorContextType | undefined>(undefined);

export const TwoFactorProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user, token } = useAuth();
  useCSRFToken();

  // Setup
  const [setup, setSetup] = useState<TwoFactorSetup | null>(null);
  const [setupLoading, setSetupLoading] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);

  // Verify
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  // Status
  const [status, setStatus] = useState<TwoFactorStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);

  // Disable
  const [disableLoading, setDisableLoading] = useState(false);

  // 2FA Token (localStorage'den oku)
  const [twoFAToken, setTwoFATokenState] = useState<string | null>(
    localStorage.getItem('twoFAToken')
  );

  const [lastAuthToken, setLastAuthToken] = useState<string | null>(
    localStorage.getItem('authToken')
  );

  useEffect(() => {
    // Admin ise 2FA durumunu kontrol et
    if (user?.isAdmin) {
      checkStatus();
    }
  }, [user]);

  useEffect(() => {
    if (!token) {
      setLastAuthToken(null);
      localStorage.removeItem('twoFAToken');
      setTwoFATokenState(null);
      return;
    }

    if (lastAuthToken && token !== lastAuthToken) {
      localStorage.removeItem('twoFAToken');
      setTwoFATokenState(null);
    }

    setLastAuthToken(token);
  }, [token, lastAuthToken]);

  /**
   * 2FA Setup başlat - QR code oluştur
   */
  const startSetup = async (): Promise<TwoFactorSetup | null> => {
    setSetupLoading(true);
    setSetupError(null);

    try {
      const response = await apiClient.post('/admin/2fa/setup', {}) as any;

      if (response.secret && response.qrCode) {
        const setupData: TwoFactorSetup = {
          secret: response.secret,
          qrCode: response.qrCode,
          backupCodes: response.backupCodes || [],
        };

        setSetup(setupData);
        return setupData;
      }

      throw new Error('Setup response geçersiz');
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || '2FA Setup başlatılamadı';
      setSetupError(errorMessage);
      console.error('2FA Setup hatası:', error);
      return null;
    } finally {
      setSetupLoading(false);
    }
  };

  const verifyWithRecoveryCode = async (
    secret: string,
    recoveryCode: string,
    backupCodes: string[]
  ): Promise<string | null> => {
    setVerifyLoading(true);
    setVerifyError(null);

    try {
      const response = await apiClient.post('/admin/2fa/verify-with-recovery', {
        secret,
        recoveryCode,
        backupCodes,
      }) as any;

      if (response.twoFAToken) {
        localStorage.setItem('twoFAToken', response.twoFAToken);
        localStorage.setItem('twoFAEnabled', 'true');
        setTwoFATokenState(response.twoFAToken);

        setStatus({
          enabled: true,
          verified: true,
          backupCodesCount: backupCodes.length,
        });

        setSetup(null);
        return response.twoFAToken;
      }

      throw new Error('Verify response geçersiz');
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || 'Recovery kodu doğrulanamadı';
      setVerifyError(errorMessage);
      console.error('2FA Verify With Recovery hatası:', error);
      return null;
    } finally {
      setVerifyLoading(false);
    }
  };

  /**
   * 2FA Kodunu Doğrula ve Aktifleştir
   */
  const verifyCode = async (
    secret: string,
    token: string,
    backupCodes: string[]
  ): Promise<string | null> => {
    setVerifyLoading(true);
    setVerifyError(null);

    try {
      const response = await apiClient.post('/admin/2fa/verify', {
        secret,
        token,
        backupCodes,
      }) as any;

      if (response.twoFAToken) {
        // 2FA token'ı localStorage'e kaydet
        localStorage.setItem('twoFAToken', response.twoFAToken);
        localStorage.setItem('twoFAEnabled', 'true');
        setTwoFATokenState(response.twoFAToken);

        // Status'u güncelle
        setStatus({
          enabled: true,
          verified: true,
          backupCodesCount: backupCodes.length,
        });

        setSetup(null); // Setup'ı temizle
        return response.twoFAToken;
      }

      throw new Error('Verify response geçersiz');
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || '2FA kodu doğrulanamadı';
      setVerifyError(errorMessage);
      console.error('2FA Verify hatası:', error);
      return null;
    } finally {
      setVerifyLoading(false);
    }
  };

  /**
   * 2FA Durumunu Kontrol Et
   */
  const checkStatus = async (): Promise<TwoFactorStatus | null> => {
    setStatusLoading(true);

    try {
      const response = await apiClient.get('/admin/2fa/check') as any;

      if (response) {
        const statusData: TwoFactorStatus = {
          enabled: response.enabled || false,
          verified: response.verified || false,
          backupCodesCount: response.backupCodesCount || 0,
        };

        setStatus(statusData);
        return statusData;
      }

      throw new Error('Status response geçersiz');
    } catch (error: any) {
      console.error('2FA Status hatası:', error);
      return null;
    } finally {
      setStatusLoading(false);
    }
  };

  /**
   * 2FA'yı Deaktif Et
   */
  const disable = async (password: string): Promise<boolean> => {
    setDisableLoading(true);

    try {
      const response = await apiClient.post('/admin/2fa/disable', {
        password,
      }) as any;

      if (response.message) {
        // 2FA token'ı temizle
        localStorage.removeItem('twoFAToken');
        localStorage.removeItem('twoFAEnabled');
        setTwoFATokenState(null);

        // Status'u güncelle
        setStatus({
          enabled: false,
          verified: false,
          backupCodesCount: 0,
        });

        setSetup(null);
        return true;
      }

      throw new Error('Disable işlemi başarısız');
    } catch (error: any) {
      console.error('2FA Disable hatası:', error);
      return false;
    } finally {
      setDisableLoading(false);
    }
  };

  /**
   * Setup'ı temizle
   */
  const clearSetup = () => {
    setSetup(null);
    setSetupError(null);
    setVerifyError(null);
  };

  /**
   * 2FA token'ı set et
   */
  const setTwoFAToken = (token: string | null) => {
    if (token) {
      localStorage.setItem('twoFAToken', token);
    } else {
      localStorage.removeItem('twoFAToken');
    }
    setTwoFATokenState(token);
  };

  // Derived state
  const hasTwoFAVerified = !!twoFAToken;
  const isTwoFARequired = !!(user?.isAdmin && !hasTwoFAVerified && status?.enabled);
  const is2FASetupComplete = !!(status?.verified || false);

  return (
    <TwoFactorContext.Provider
      value={{
        startSetup,
        setup,
        setupLoading,
        setupError,
        clearSetup,
        verifyCode,
        verifyWithRecoveryCode,
        verifyLoading,
        verifyError,
        checkStatus,
        status,
        statusLoading,
        disable,
        disableLoading,
        twoFAToken,
        setTwoFAToken,
        hasTwoFAVerified,
        isTwoFARequired,
        is2FASetupComplete,
      }}
    >
      {children}
    </TwoFactorContext.Provider>
  );
};

export const useTwoFactor = () => {
  const context = useContext(TwoFactorContext);
  if (!context) {
    throw new Error('useTwoFactor must be used within TwoFactorProvider');
  }
  return context;
};
