import { createContext, useContext, useEffect, useState } from "react";
import type { AuthError, Session } from "@supabase/supabase-js";
import type { ReactNode } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export type AdminProfile = {
  id: string;
  email: string;
  role: string;
  created_at: string;
};

type AuthContextValue = {
  session: Session | null;
  admin: AdminProfile | null;
  loading: boolean;
  authError: string | null;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | Error | null }>;
  signOut: () => Promise<void>;
};

const globalForAuth = globalThis as typeof globalThis & {
  __biosphereAuthContext?: ReturnType<typeof createContext<AuthContextValue | undefined>>;
};

const AuthContext = globalForAuth.__biosphereAuthContext ?? createContext<AuthContextValue | undefined>(undefined);
globalForAuth.__biosphereAuthContext = AuthContext;
const ADMIN_ROLE = "admin";

function getAuthMessage(error: unknown) {
  if (!isSupabaseConfigured) return "Supabase is not configured for this environment.";
  if (error instanceof Error) return error.message;
  return "Unable to verify administrator access.";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  async function loadAdmin(currentSession: Session | null) {
    if (!currentSession) {
      setAdmin(null);
      setAuthError(null);
      return;
    }

    const { data, error } = await supabase
      .from("admins")
      .select("id, email, role, created_at")
      .eq("id", currentSession.user.id)
      .maybeSingle();

    if (error) {
      if (import.meta.env.DEV) {
        console.error("[auth] Admin profile query failed", {
          userId: currentSession.user.id,
          code: error.code,
          status: error.status,
          message: error.message,
          details: error.details,
          hint: error.hint,
        });
      }
      setAdmin(null);
      setAuthError(`Unable to verify administrator access: ${getAuthMessage(error)}`);
      return;
    }

    const profile = data as AdminProfile | null;
    const idMatches = profile?.id === currentSession.user.id;
    const authorized = Boolean(idMatches && profile?.role === ADMIN_ROLE);
    if (import.meta.env.DEV) {
      console.info("[auth] Admin profile query completed", {
        userId: currentSession.user.id,
        profileFound: Boolean(profile),
        profileId: profile?.id ?? null,
        idMatches,
        role: profile?.role ?? null,
        authorized,
      });
    }
    setAdmin(authorized ? profile : null);
    setAuthError(authorized ? null : "This account is not authorized to access the admin panel.");
  }

  useEffect(() => {
    let active = true;

    async function initialize() {
      if (!isSupabaseConfigured) {
        setLoading(false);
        setAuthError(getAuthMessage(null));
        return;
      }

      const { data, error } = await supabase.auth.getSession();
      if (import.meta.env.DEV) {
        console.info("[auth] Session retrieval", {
          success: !error,
          userId: data.session?.user.id ?? null,
          error: error ? { name: error.name, status: error.status, code: error.code, message: error.message } : null,
        });
      }
      if (error) setAuthError(error.message);
      if (!active) return;
      setSession(data.session);
      await loadAdmin(data.session);
      if (active) setLoading(false);
    }

    void initialize();

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      if (event === "SIGNED_OUT") {
        setAdmin(null);
        setAuthError(null);
        setLoading(false);
        return;
      }
      void loadAdmin(nextSession).finally(() => {
        if (active) setLoading(false);
      });
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function signIn(email: string, password: string) {
    if (!isSupabaseConfigured) {
      const error = new Error(getAuthMessage(null));
      if (import.meta.env.DEV) console.error("[auth] Sign-in unavailable: Supabase configuration is missing", { message: error.message });
      return { error };
    }

    setAuthError(null);
    if (import.meta.env.DEV) console.info("[auth] Calling signInWithPassword");
    const result = await supabase.auth.signInWithPassword({ email, password });
    if (import.meta.env.DEV) {
      console.info("[auth] signInWithPassword response", {
        success: Boolean(result.data.session),
        userId: result.data.user?.id ?? null,
        error: result.error
          ? { name: result.error.name, status: result.error.status, code: result.error.code, message: result.error.message }
          : null,
      });
    }
    if (result.error) {
      setAuthError(result.error.message);
      return { error: result.error };
    }
    if (!result.data.session || !result.data.user) {
      const error = new Error("Supabase returned no authenticated session.");
      setAuthError(error.message);
      return { error };
    }
    return { error: result.error };
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <AuthContext.Provider value={{ session, admin, loading, authError, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}