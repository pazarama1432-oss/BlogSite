// Google OAuth Configuration and Utilities
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "121126141319-4j5eohtvnbhf3eogssbccvj70h4qbkgn.apps.googleusercontent.com";

export interface GoogleCredentialResponse {
  credential: string;
  clientId: string;
  select_by: string;
}

export interface DecodedGoogleToken {
  iss: string;
  azp: string;
  aud: string;
  sub: string;
  email: string;
  email_verified: boolean;
  at_hash: string;
  name: string;
  picture: string;
  given_name: string;
  family_name: string;
  iat: number;
  exp: number;
}

// Decode JWT token (Google sends it as JWT format)
export function decodeGoogleToken(token: string): DecodedGoogleToken {
  try {
    // JWT format: header.payload.signature
    const parts = token.split(".");
    if (parts.length !== 3) {
      throw new Error("Invalid token format");
    }

    // Decode payload (second part)
    const payload = atob(parts[1]);
    return JSON.parse(payload);
  } catch (error) {
    console.error("Error decoding token:", error);
    throw new Error("Failed to decode Google token");
  }
}

// Process Google login response
export function processGoogleResponse(response: GoogleCredentialResponse): DecodedGoogleToken {
  if (!response.credential) {
    throw new Error("No credential received from Google");
  }

  const decoded = decodeGoogleToken(response.credential);

  if (!decoded.email) {
    throw new Error("No email in Google response");
  }

  return decoded;
}
