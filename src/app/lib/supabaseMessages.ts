import { supabase, ADMIN_EMAIL } from './supabaseClient';

export type SupabaseMessageRecord = {
  id: number;
  user_id: string | null;
  name: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
  is_read: boolean;
  reply: string | null;
  replied_at: string | null;
};

const TABLE = 'messages';

export async function sendMessage(input: {
  userId?: string | null;
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }
  const payload = {
    user_id: input.userId ?? null,
    name: input.name,
    email: input.email,
    subject: input.subject,
    message: input.message,
  };

  const { data, error } = await supabase
    .from(TABLE)
    .insert(payload)
    .select('*')
    .single();

  if (error) throw error;
  return data as SupabaseMessageRecord;
}

export async function fetchMessagesForAdmin() {
  if (!supabase) {
    return [] as SupabaseMessageRecord[];
  }
  const session = (await supabase.auth.getSession()).data.session;
  const email = session?.user?.email?.toLowerCase() || null;

  if (!email || !ADMIN_EMAIL || email !== ADMIN_EMAIL) {
    return [] as SupabaseMessageRecord[];
  }

  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []) as SupabaseMessageRecord[];
}

export async function setMessageRead(id: number, isRead: boolean) {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }
  const { data, error } = await supabase
    .from(TABLE)
    .update({ is_read: isRead })
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  return data as SupabaseMessageRecord;
}

export async function setMessageReply(id: number, reply: string) {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }
  const { data, error } = await supabase
    .from(TABLE)
    .update({ reply, replied_at: new Date().toISOString() })
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  return data as SupabaseMessageRecord;
}

export async function deleteMessageById(id: number) {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw error;
}
