import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

const isPlaceholder = (val: string) =>
  !val || val.includes('tu-proyecto.supabase.co') || val.startsWith('tu_supabase_');

export const isSupabaseFrontendConfigured =
  !isPlaceholder(supabaseUrl) && !isPlaceholder(supabaseAnonKey) && supabaseUrl.startsWith('https://');

export const supabaseClient: SupabaseClient | null = isSupabaseFrontendConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
