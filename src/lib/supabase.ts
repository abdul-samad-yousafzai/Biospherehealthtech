import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

function getSupabaseHost(url: string | undefined) {
  if (!url) return null;
  try {
    return new URL(url).host;
  } catch {
    return "invalid-url";
  }
}

const projectRef = supabaseUrl ? getSupabaseHost(supabaseUrl)?.split(".")[0] ?? null : null;

if (import.meta.env.DEV) {
  console.info("[auth] Supabase client configuration", {
    configured: isSupabaseConfigured,
    urlHost: getSupabaseHost(supabaseUrl),
    projectRef,
    keyType: supabaseAnonKey?.startsWith("sb_publishable_") ? "publishable" : supabaseAnonKey ? "anon/jwt" : null,
  });
}

const globalForSupabase = globalThis as typeof globalThis & {
  __biosphereSupabase?: SupabaseClient;
};

export const supabase = globalForSupabase.__biosphereSupabase ?? createClient(
    supabaseUrl || "https://placeholder.supabase.co",
    supabaseAnonKey || "placeholder-anon-key",
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    },
);

globalForSupabase.__biosphereSupabase = supabase;