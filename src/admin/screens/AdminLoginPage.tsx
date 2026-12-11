import { useEffect, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { Clock, Lock, ShieldAlert } from "lucide-react";

import { useAdminAuth } from "../AdminAuthContext";
import { formatZodErrors, loginSchema } from "../lib/schemas";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  SmartImage,
  Tag,
} from "@/components/ui";

function formatLockoutTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function AdminLoginPage() {
  const {
    loading,
    isAdmin,
    failedAttempts,
    maxAttempts,
    lockoutRemainingSeconds,
    signIn,
  } = useAdminAuth();

  const [searchParams] = useSearchParams();
  const timedOut = searchParams.get("reason") === "timeout";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = "Admin Sign In — Wings Studios India";
  }, []);

  if (loading) {
    return <div className="min-h-screen bg-background" />;
  }

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const isLocked = lockoutRemainingSeconds > 0;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthError("");
    setFieldErrors({});

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFieldErrors(formatZodErrors(parsed.error));
      return;
    }

    setSubmitting(true);
    const result = await signIn(parsed.data.email, parsed.data.password);
    setSubmitting(false);

    if (result.error) {
      setAuthError(result.error);
      setPassword("");
    }
  };

  return (
    <div className="film-grain-subtle flex min-h-screen items-center justify-center bg-background p-4 text-foreground">
      <Card variant="framed" className="w-full max-w-md">
        <CardHeader className="items-center text-center">
          <SmartImage
            src="/assets/logowings.png"
            alt="Wings Studios India"
            fit="contain"
            compactPlaceholder
            className="h-10 w-auto mb-2"
          />
          <Tag variant="gold" mono className="mx-auto">
            RESTRICTED STUDIO ACCESS
          </Tag>
          <CardTitle className="text-2xl pt-1">Admin Sign In</CardTitle>
          <CardDescription>
            Authorised single-administrator login. Public registration is disabled.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          {!isSupabaseConfigured && (
            <div
              role="alert"
              className="rounded-sm border border-warning/40 bg-warning-muted p-3.5 text-xs text-warning"
            >
              Supabase environment keys are missing in <code>.env.local</code>.
              Complete <code>docs/SUPABASE_SETUP.md</code> to sign in.
            </div>
          )}

          {timedOut && !isLocked && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-sm border border-warning/40 bg-warning-muted p-3.5 text-xs text-warning"
            >
              <Clock className="size-4 shrink-0 mt-0.5" />
              <span>
                Your admin session was closed automatically due to inactivity.
                Sign in again to continue.
              </span>
            </div>
          )}

          {isLocked && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-sm border border-destructive/50 bg-destructive-muted p-3.5 text-xs text-destructive"
            >
              <ShieldAlert className="size-4 shrink-0 mt-0.5" />
              <div className="flex flex-col gap-1">
                <strong className="font-medium">
                  Too Many Failed Sign-In Attempts
                </strong>
                <span>
                  Login is temporarily locked. Try again in{" "}
                  <strong className="font-mono">
                    {formatLockoutTimer(lockoutRemainingSeconds)}
                  </strong>
                  .
                </span>
              </div>
            </div>
          )}

          {authError && !isLocked && (
            <div
              role="alert"
              className="rounded-sm border border-destructive/40 bg-destructive-muted p-3 text-xs text-destructive"
            >
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-email"
                className="font-sans text-xs font-medium text-foreground"
              >
                Admin Email
              </label>
              <Input
                id="admin-email"
                type="email"
                autoComplete="username"
                disabled={isLocked || submitting}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@wingsstudiosindia.net"
                aria-invalid={Boolean(fieldErrors.email)}
              />
              {fieldErrors.email && (
                <p className="text-xs text-destructive">{fieldErrors.email}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-password"
                className="font-sans text-xs font-medium text-foreground"
              >
                Password
              </label>
              <Input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                disabled={isLocked || submitting}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter strong studio password"
                aria-invalid={Boolean(fieldErrors.password)}
              />
              {fieldErrors.password && (
                <p className="text-xs text-destructive">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isLocked || !isSupabaseConfigured}
              isLoading={submitting}
              className="w-full mt-1"
            >
              <Lock />
              {isLocked
                ? `Locked (${formatLockoutTimer(lockoutRemainingSeconds)})`
                : "Sign In to Studio Admin"}
            </Button>
          </form>

          {failedAttempts > 0 && !isLocked && (
            <p className="text-center font-mono text-[11px] text-ink-muted">
              Attempt {failedAttempts} of {maxAttempts} before 5-minute lockout
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
