import { useEffect, useState } from 'react';

// CSRF Token Management
class CSRFTokenManager {
  private token: string | null = null;
  private tokenTimestamp: number = 0;
  private tokenTTL: number = 1 * 60 * 60 * 1000; // 1 saat
  private isInitializing: boolean = false;
  private initializationPromise: Promise<void> | null = null;

  async initialize(): Promise<void> {
    // If already initialized or initializing, return existing result
    if (this.token || this.isInitializing) {
      if (this.initializationPromise) {
        return this.initializationPromise;
      }
      return;
    }

    this.isInitializing = true;

    try {
      this.initializationPromise = this.fetchToken();
      await this.initializationPromise;
    } catch (error) {
      console.debug('CSRF token initialization attempted:', error instanceof Error ? error.message : 'Unknown error');
      // Silently fail - application can work without CSRF tokens if backend isn't available
    } finally {
      this.isInitializing = false;
    }
  }

  private async fetchToken(): Promise<void> {
    try {
      const env = (import.meta as any).env;
      const apiUrl = env?.VITE_API_URL || (env?.DEV ? '/api' : 'http://localhost:5000/api');
      const response = await fetch(`${apiUrl}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const token = response.headers.get('X-CSRF-Token');
      if (token) {
        this.token = token;
        this.tokenTimestamp = Date.now();
        // Store in localStorage as backup
        if (typeof window !== 'undefined') {
          localStorage.setItem('csrfToken', token);
        }
      }
    } catch (error) {
      // Try to restore from localStorage
      if (typeof window !== 'undefined') {
        const storedToken = localStorage.getItem('csrfToken');
        if (storedToken) {
          this.token = storedToken;
          this.tokenTimestamp = Date.now();
        }
      }
    }
  }

  getToken(): string | null {
    // Token varsa ve süresi geçmemişse kullan
    if (this.token && Date.now() - this.tokenTimestamp < this.tokenTTL) {
      return this.token;
    }
    return null;
  }

  setToken(token: string) {
    this.token = token;
    this.tokenTimestamp = Date.now();
    if (typeof window !== 'undefined') {
      localStorage.setItem('csrfToken', token);
    }
  }

  async refreshToken(): Promise<void> {
    this.token = null;
    this.tokenTimestamp = 0;
    this.isInitializing = false;
    this.initializationPromise = null;
    await this.initialize();
  }

  isExpired(): boolean {
    if (!this.token) return true;
    return Date.now() - this.tokenTimestamp > this.tokenTTL;
  }
}

export const csrfManager = new CSRFTokenManager();

// Hook
export const useCSRFToken = () => {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const initToken = async () => {
      try {
        await csrfManager.initialize();
        if (isMounted) {
          const currentToken = csrfManager.getToken();
          setToken(currentToken);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          const message = err instanceof Error ? err.message : 'Failed to initialize CSRF token';
          setError(message);
          console.debug('CSRF initialization error:', message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initToken();

    return () => {
      isMounted = false;
    };
  }, []);

  return token;
};
