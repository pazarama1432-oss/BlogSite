// API Configuration
const API_BASE_URL = (() => {
  const envValue = (import.meta as any).env?.VITE_API_URL;
  if (typeof envValue === 'string' && envValue.trim().length > 0) {
    const trimmed = envValue.trim();
    const looksLikeSupabaseRest =
      /\/rest\/v1(\/|$)/i.test(trimmed) || /\.supabase\.co(\/|$)/i.test(trimmed);
    if (!looksLikeSupabaseRest) {
      return trimmed;
    }
    console.warn(
      `VITE_API_URL appears to point to a Supabase REST endpoint (${trimmed}). ` +
        `This app expects the Express backend base URL ending with '/api'. Falling back to '/api' in dev.`
    );
  }
  // Dev ortamında Vite proxy kullan (same-origin) → CSRF header okunabilir olur
  if ((import.meta as any).env?.DEV) {
    return '/api';
  }
  return 'http://localhost:5000/api';
})();

interface ApiRequestOptions extends RequestInit {
  csrfToken?: string;
}

interface AuthResponse {
  message: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    lastLogin?: string;
    loginCount?: number;
    profile?: Record<string, any>;
  };
  accessToken: string;
  refreshToken: string;
}

class ApiClient {
  private baseUrl: string;
  private csrfToken: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async ensureCSRFToken() {
    if (this.csrfToken) return;
    await this.setCSRFToken();
  }

  async setCSRFToken() {
    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
      });
      const token = response.headers.get('X-CSRF-Token');
      if (token) {
        this.csrfToken = token;
      }
    } catch (error) {
      console.warn('CSRF token alınamadı:', error);
    }
  }

  // Generic fetch method with CSRF
  private async request<T>(
    endpoint: string,
    options: ApiRequestOptions = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const method = (options.method || 'GET').toUpperCase();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };

    // Mutation operations için CSRF token ekle
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(method)) {
      await this.ensureCSRFToken();
      if (this.csrfToken) {
        headers['X-CSRF-Token'] = this.csrfToken;
      }
    }

    // JWT token varsa ekle
    const token = localStorage.getItem('authToken');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const rawText = await response.text().catch(() => '');
      let message: string | null = null;
      try {
        const parsed = rawText ? (JSON.parse(rawText) as any) : null;
        message =
          (typeof parsed?.error === 'string' && parsed.error) ||
          (typeof parsed?.message === 'string' && parsed.message) ||
          null;
      } catch {
        // ignore
      }

      if (!message) {
        const trimmed = rawText?.trim();
        message = trimmed ? trimmed : null;
      }

      throw new Error(message || `API error: ${response.status}`);
    }

    return response.json();
  }

  // Auth endpoints
  async login(email: string, password: string): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(email: string, password: string, name: string): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
  }

  async googleRegister(idToken: string): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/google-register', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });
  }

  async googleLogin(idToken: string): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/google-login', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });
  }

  async logout() {
    return this.request('/auth/logout', {
      method: 'POST',
    });
  }

  async refreshToken(refreshToken: string) {
    return this.request<{ accessToken: string }>('/auth/refresh-token', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  }

  // User endpoints
  async getProfile(): Promise<{ user: { id: string; name: string; email: string; role: string } }> {
    return this.request('/users/profile', {
      method: 'GET',
    });
  }

  async updateProfile(data: any) {
    return this.request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async changePassword(oldPassword: string, newPassword: string) {
    return this.request('/users/change-password', {
      method: 'POST',
      body: JSON.stringify({ oldPassword, newPassword }),
    });
  }

  // 2FA Endpoints - Admin için
  async post(endpoint: string, body: any = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async get(endpoint: string) {
    return this.request(endpoint, {
      method: 'GET',
    });
  }

  async put(endpoint: string, body: any = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async delete(endpoint: string) {
    return this.request(endpoint, {
      method: 'DELETE',
    });
  }

  async getTables() {
    return this.request<{ tables: Array<{ name: string; type: string; sql: string }> }>('/db/tables', {
      method: 'GET',
    });
  }

  async getTableData(
    tableName: string,
    page = 1,
    limit = 25,
    search?: string
  ) {
    const query = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (search) {
      query.set('search', search);
    }

    return this.request<{
      table: string;
      columns: string[];
      rows: Array<Record<string, any>>;
      pagination: { page: number; limit: number; total: number };
    }>(`/db/${encodeURIComponent(tableName)}?${query.toString()}`, {
      method: 'GET',
    });
  }

  async getUsers() {
    return this.request('/users', {
      method: 'GET',
    });
  }

  // Message endpoints
  async sendMessage(name: string, email: string, subject: string, message: string) {
    return this.request('/messages/send', {
      method: 'POST',
      body: JSON.stringify({ name, email, subject, message }),
    });
  }

  async getMessages() {
    return this.request('/messages', {
      method: 'GET',
    });
  }

  async replyToMessage(messageId: string, reply: string) {
    return this.request(`/messages/${messageId}/reply`, {
      method: 'POST',
      body: JSON.stringify({ reply }),
    });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
