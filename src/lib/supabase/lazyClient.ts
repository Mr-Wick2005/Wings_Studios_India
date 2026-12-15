import type { SupabaseClient } from "@supabase/supabase-js";

const PLACEHOLDER_URL = "https://your-project-ref.supabase.co";
const PLACEHOLDER_KEY = "your-supabase-anon-public-key";

function isEnvConfigured(): boolean {
  const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
  const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();
  if (!rawUrl || !rawKey) return false;
  if (rawUrl === PLACEHOLDER_URL || rawKey === PLACEHOLDER_KEY) return false;
  return /^https?:\/\/.+/i.test(rawUrl);
}

/**
 * Synchronous check that avoids eagerly pulling `@supabase/supabase-js` into
 * the initial public bundle when Supabase CMS credentials are not configured.
 */
export const isSupabaseConfigured = isEnvConfigured();

let cachedPromise: Promise<SupabaseClient | null> | null = null;

/**
 * Lazily loads `@supabase/supabase-js` only when valid credentials exist.
 * Keeps public route initial JS bundles lean for Lighthouse mobile performance.
 */
export function getSupabaseClient(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured) {
    return Promise.resolve(null);
  }
  if (!cachedPromise) {
    cachedPromise = import("./client")
      .then((mod) => mod.supabase)
      .catch(() => null);
  }
  return cachedPromise;
}
