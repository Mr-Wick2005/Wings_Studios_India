import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const PLACEHOLDER_URL = "https://your-project-ref.supabase.co";
const PLACEHOLDER_KEY = "your-supabase-anon-public-key";

export function createSupabaseBrowserClient(
  url: string | undefined,
  anonKey: string | undefined,
): SupabaseClient | null {
  if (!url || !anonKey) return null;
  const cleanUrl = url.trim();
  const cleanKey = anonKey.trim();
  if (!cleanUrl || !cleanKey) return null;
  if (cleanUrl === PLACEHOLDER_URL || cleanKey === PLACEHOLDER_KEY) return null;
  if (!/^https?:\/\/.+/i.test(cleanUrl)) return null;

  return createClient(cleanUrl, cleanKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

export const supabase: SupabaseClient | null = createSupabaseBrowserClient(
  import.meta.env.VITE_SUPABASE_URL as string | undefined,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined,
);

export const isSupabaseConfigured = supabase !== null;
