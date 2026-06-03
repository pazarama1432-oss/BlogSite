// JWT Token Utilities
export const JWT_SECRET = "your-secret-key-change-in-production";
export const JWT_EXPIRY = 12 * 60 * 60 * 1000; // 12 hours

export interface JWTPayload {
  userId: string;
  email: string;
  name: string;
  isAdmin: boolean;
  iat: number;
  exp: number;
}

// JWT Token Oluşturma
export function generateJWT(user: { id: string; email: string; name: string; isAdmin?: boolean }): string {
  const now = Date.now();
  const payload: JWTPayload = {
    userId: user.id,
    email: user.email,
    name: user.name,
    isAdmin: user.isAdmin || false,
    iat: now,
    exp: now + JWT_EXPIRY,
  };

  // Base64 encode: header.payload.signature
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const encodedPayload = btoa(JSON.stringify(payload));
  const signature = btoa(JSON.stringify({ secret: JWT_SECRET, created: now }));
  
  return `${header}.${encodedPayload}.${signature}`;
}

// JWT Token Doğrulama
export function verifyJWT(token: string): JWTPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const payload = JSON.parse(atob(parts[1]));
    const exp = Number(payload.exp);
    if (Number.isNaN(exp)) {
      return null;
    }

    const expMs = exp > 1_000_000_000_000 ? exp : exp * 1000;
    if (expMs < Date.now()) {
      console.warn("Token expired");
      return null;
    }

    return payload;
  } catch (error) {
    console.error("JWT verification failed:", error);
    return null;
  }
}

// Token'dan kullanıcı bilgilerini çıkar
export function decodeJWTUser(token: string): { id: string; email: string; name: string; isAdmin: boolean } | null {
  const payload = verifyJWT(token);
  if (!payload) return null;

  return {
    id: payload.userId,
    email: payload.email,
    name: payload.name,
    isAdmin: payload.isAdmin,
  };
}

// Token süresini formatla (ne kadar kaldı)
export function getTokenExpiryTime(token: string): { remaining: string; expired: boolean } {
  const payload = verifyJWT(token);
  if (!payload) return { remaining: "Invalid token", expired: true };

  const now = Date.now();
  const remaining = payload.exp - now;

  if (remaining <= 0) {
    return { remaining: "Expired", expired: true };
  }

  const hours = Math.floor(remaining / (1000 * 60 * 60));
  const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));

  return { remaining: `${hours}h ${minutes}m`, expired: false };
}
