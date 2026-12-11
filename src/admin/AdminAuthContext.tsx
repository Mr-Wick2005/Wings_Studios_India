import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import type { User } from "@supabase/supabase-js";

import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import { toast } from "@/components/ui";

/* ==========================================================================
   WINGS STUDIOS INDIA — ADMIN AUTH, LOCKOUT, NOINDEX & INACTIVITY TIMEOUT
   ========================================================================== */

const LOCKOUT_STORAGE_KEY = "wsi_admin_login_guard_v1";
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 5 * 60 * 1000; // 5 minutes
const DEFAULT_INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

interface LoginGuardState {
  failedAttempts: number;
  lockedUntil: number | null;
}

function readLoginGuard(): LoginGuardState {
  try {
    const raw = localStorage.getItem(LOCKOUT_STORAGE_KEY);
    if (!raw) return { failedAttempts: 0, lockedUntil: null };
    const parsed = JSON.parse(raw) as LoginGuardState;
    if (parsed.lockedUntil && parsed.lockedUntil <= Date.now()) {
      localStorage.removeItem(LOCKOUT_STORAGE_KEY);
      return { failedAttempts: 0, lockedUntil: null };
    }
    return {
      failedAttempts: parsed.failedAttempts || 0,
      lockedUntil: parsed.lockedUntil || null,
    };
  } catch {
    return { failedAttempts: 0, lockedUntil: null };
  }
}

function writeLoginGuard(state: LoginGuardState) {
  try {
    if (state.failedAttempts === 0 && !state.lockedUntil) {
      localStorage.removeItem(LOCKOUT_STORAGE_KEY);
    } else {
      localStorage.setItem(LOCKOUT_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage quota errors
  }
}

interface AdminAuthContextValue {
  loading: boolean;
  user: User | null;
  isAdmin: boolean;
  failedAttempts: number;
  maxAttempts: number;
  lockoutRemainingSeconds: number;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: (reason?: "manual" | "timeout") => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider.");
  }
  return ctx;
}

/**
 * Injects <meta name="robots" content="noindex, nofollow" /> across all /admin routes.
 */
function useRobotsNoIndex() {
  useEffect(() => {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const created = !meta;
    const previousContent = meta?.getAttribute("content") ?? null;

    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "robots";
      document.head.appendChild(meta);
    }
    meta.content = "noindex, nofollow";

    return () => {
      if (!meta) return;
      if (created) {
        meta.remove();
      } else if (previousContent !== null) {
        meta.content = previousContent;
      }
    };
  }, []);
}

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  useRobotsNoIndex();

  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [guard, setGuard] = useState<LoginGuardState>(() => readLoginGuard());
  const [lockoutRemainingSeconds, setLockoutRemainingSeconds] = useState(0);
  const lastActivityRef = useRef<number>(Date.now());

  // Tick lockout countdown every second while locked
  useEffect(() => {
    const updateCountdown = () => {
      if (!guard.lockedUntil) {
        setLockoutRemainingSeconds(0);
        return;
      }
      const diffMs = guard.lockedUntil - Date.now();
      if (diffMs <= 0) {
        const reset = { failedAttempts: 0, lockedUntil: null };
        writeLoginGuard(reset);
        setGuard(reset);
        setLockoutRemainingSeconds(0);
      } else {
        setLockoutRemainingSeconds(Math.ceil(diffMs / 1000));
      }
    };

    updateCountdown();
    if (!guard.lockedUntil) return;
    const timer = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(timer);
  }, [guard.lockedUntil]);

  const verifyAdminSession = useCallback(async (candidateUser: User | null) => {
    if (!supabase || !candidateUser) {
      setUser(null);
      setIsAdmin(false);
      setLoading(false);
      return false;
    }

    const { data, error } = await supabase.rpc("is_admin");
    const allowed = !error && Boolean(data);

    if (!allowed) {
      // Non-admin accounts are signed out immediately and never gain admin UI access
      await supabase.auth.signOut();
      setUser(null);
      setIsAdmin(false);
      setLoading(false);
      return false;
    }

    setUser(candidateUser);
    setIsAdmin(true);
    setLoading(false);
    lastActivityRef.current = Date.now();
    return true;
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        void verifyAdminSession(data.session?.user ?? null);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === "SIGNED_OUT") {
        setUser(null);
        setIsAdmin(false);
        setLoading(false);
      } else if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
        void verifyAdminSession(session?.user ?? null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [verifyAdminSession]);

  const signOut = useCallback(
    async (reason: "manual" | "timeout" = "manual") => {
      if (supabase) {
        await supabase.auth.signOut();
      }
      setUser(null);
      setIsAdmin(false);

      if (reason === "timeout") {
        toast.warning("Session expired due to inactivity", {
          description: "Please sign in again to continue editing.",
        });
        navigate("/admin/login?reason=timeout", { replace: true });
      } else {
        toast.info("Signed out of Admin");
        navigate("/admin/login", { replace: true });
      }
    },
    [navigate],
  );

  // Inactivity timeout monitor while logged in as admin
  useEffect(() => {
    if (!isAdmin) return;

    const customIdleMs = Number(sessionStorage.getItem("wsi_admin_idle_ms"));
    const timeoutMs =
      Number.isFinite(customIdleMs) && customIdleMs >= 3000
        ? customIdleMs
        : DEFAULT_INACTIVITY_TIMEOUT_MS;

    const bumpActivity = () => {
      lastActivityRef.current = Date.now();
    };

    const events: Array<keyof WindowEventMap> = [
      "pointerdown",
      "keydown",
      "scroll",
      "touchstart",
    ];
    events.forEach((ev) =>
      window.addEventListener(ev, bumpActivity, { passive: true }),
    );

    const checkInterval = window.setInterval(() => {
      if (Date.now() - lastActivityRef.current >= timeoutMs) {
        void signOut("timeout");
      }
    }, Math.min(5000, Math.max(1000, Math.floor(timeoutMs / 3))));

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, bumpActivity));
      window.clearInterval(checkInterval);
    };
  }, [isAdmin, signOut]);

  const registerFailedAttempt = (): string => {
    const current = readLoginGuard();
    const nextCount = current.failedAttempts + 1;
    if (nextCount >= MAX_FAILED_ATTEMPTS) {
      const lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
      const lockedState = { failedAttempts: nextCount, lockedUntil };
      writeLoginGuard(lockedState);
      setGuard(lockedState);
      return "Maximum login attempts reached. Sign-in is locked for 5 minutes.";
    }

    const updated = { failedAttempts: nextCount, lockedUntil: null };
    writeLoginGuard(updated);
    setGuard(updated);
    const remaining = MAX_FAILED_ATTEMPTS - nextCount;
    return `Invalid credentials. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining before temporary lockout.`;
  };

  const signIn = async (
    email: string,
    password: string,
  ): Promise<{ error?: string }> => {
    if (!supabase) {
      return {
        error:
          "Supabase keys are not configured in .env.local. Follow docs/SUPABASE_SETUP.md.",
      };
    }

    const currentGuard = readLoginGuard();
    if (currentGuard.lockedUntil && currentGuard.lockedUntil > Date.now()) {
      const secs = Math.ceil((currentGuard.lockedUntil - Date.now()) / 1000);
      return {
        error: `Sign-in is temporarily locked. Try again in ${secs} seconds.`,
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      return { error: registerFailedAttempt() };
    }

    const allowed = await verifyAdminSession(data.user);
    if (!allowed) {
      return { error: registerFailedAttempt() };
    }

    const reset = { failedAttempts: 0, lockedUntil: null };
    writeLoginGuard(reset);
    setGuard(reset);
    toast.success("Welcome back to Wings Studios Admin");
    return {};
  };

  return (
    <AdminAuthContext.Provider
      value={{
        loading,
        user,
        isAdmin,
        failedAttempts: guard.failedAttempts,
        maxAttempts: MAX_FAILED_ATTEMPTS,
        lockoutRemainingSeconds,
        signIn,
        signOut,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}
