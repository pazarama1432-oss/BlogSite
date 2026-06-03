export const supabase = null;

export const ADMIN_EMAIL = ((import.meta as any).env?.VITE_ADMIN_EMAIL as string | undefined)?.toLowerCase() || null;
