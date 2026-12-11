"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, X } from "lucide-react";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { isLocalPreviewEnabled } from "@/lib/local-preview";
import { getAuthRedirectUrl } from "@/lib/supabase/redirect-url";

export type AuthMode = "sign-in" | "sign-up";

export function AuthPane({
  mode: initialMode,
  onClose,
}: {
  mode: AuthMode;
  onClose: () => void;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    const authError = new URLSearchParams(window.location.search).get("authError");
    if (authError === "confirmation") {
      setError("The verification code or link is invalid or expired. Request a new code and try again.");
    } else if (authError === "workspace") {
      setError("Your account is confirmed, but workspace setup failed. Please sign in to retry.");
    }
  }, []);

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  async function completeWorkspaceSetup() {
    const workspaceResponse = await fetch("/api/v1/workspace", {
      method: "POST",
    });
    const workspaceResult = await workspaceResponse.json();
    if (!workspaceResponse.ok) {
      throw new Error(workspaceResult.error || "Unable to set up your workspace.");
    }
    router.push("/overview");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setStatus("");

    if (mode === "sign-up") {
      if (!name.trim()) {
        setError("Enter your name to create your account.");
        return;
      }
      if (!workspaceName.trim()) {
        setError("Enter a name for your workspace.");
        return;
      }
      if (password.length < 8) {
        setError("Use at least 8 characters for your password.");
        return;
      }
    }

    if (!isSupabaseConfigured()) {
      setError("Sign-in is unavailable because Supabase is not configured. Configure the project URL and publishable key.");
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (mode === "sign-up") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              name: name.trim(),
              workspace_name: workspaceName.trim(),
            },
            emailRedirectTo: getAuthRedirectUrl("/auth/callback"),
          },
        });

        if (signUpError) throw signUpError;
        if (!data.session) {
          setAwaitingConfirmation(true);
          setStatus(`Check ${email.trim()} for a confirmation email with a code or verification link. Also check your spam folder.`);
          return;
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
      }

      await completeWorkspaceSetup();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to authenticate. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function signInWithGoogle() {
    setError("");
    setStatus("");

    if (!isSupabaseConfigured()) {
      setError("Sign-in is unavailable because Supabase is not configured. Configure the project URL and publishable key.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error: signInError } =
        await createSupabaseBrowserClient().auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: getAuthRedirectUrl("/auth/callback"),
          },
        });
      if (signInError) throw signInError;
    } catch (signInError) {
      setError(
        signInError instanceof Error
          ? signInError.message
          : "Unable to sign in with Google. Please try again.",
      );
      setIsSubmitting(false);
    }
  }

  async function verifySignupCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const token = verificationCode.trim();
    if (!/^\d{6}$/.test(token)) {
      setError("Enter the 6-digit verification code from your email.");
      return;
    }
    if (!isSupabaseConfigured()) {
      setError("Email verification is unavailable because Supabase is not configured.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error: verifyError } =
        await createSupabaseBrowserClient().auth.verifyOtp({
          email: email.trim(),
          token,
          type: "signup",
        });
      if (verifyError) throw verifyError;
      await completeWorkspaceSetup();
    } catch (verificationError) {
      setError(
        verificationError instanceof Error
          ? verificationError.message
          : "Unable to verify your email.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function resendSignupCode() {
    setError("");
    setStatus("");
    setIsSubmitting(true);
    try {
      const { error: resendError } =
        await createSupabaseBrowserClient().auth.resend({
          type: "signup",
          email: email.trim(),
        });
      if (resendError) throw resendError;
      setStatus("If the address can receive a confirmation, a new email with a code and link has been requested.");
    } catch (resendError) {
      setError(
        resendError instanceof Error
          ? resendError.message
          : "Unable to resend the verification code.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={mode === "sign-in" ? "Sign in" : "Create account"}>
      <button
        type="button"
        aria-label="Close authentication pane"
        className="absolute inset-0 h-full w-full bg-slate-950/25 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col overflow-y-auto bg-white shadow-2xl animate-slide-in">
        <div className="flex h-16 items-center justify-between border-b border-border px-6">
          <a href="/" className="flex items-center gap-2 font-semibold text-ink">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
              <Building2 className="h-4 w-4" />
            </span>
            MAXY
          </a>
          <button type="button" aria-label="Close" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-lg text-secondary hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 px-6 py-8 sm:px-10">
          {!awaitingConfirmation && <div className="grid grid-cols-2 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("sign-in");
                setAwaitingConfirmation(false);
                setError("");
                setStatus("");
              }}
              className={`h-9 rounded-md text-sm font-medium ${mode === "sign-in" ? "bg-white text-ink shadow-sm" : "text-secondary"}`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("sign-up");
                setAwaitingConfirmation(false);
                setError("");
                setStatus("");
              }}
              className={`h-9 rounded-md text-sm font-medium ${mode === "sign-up" ? "bg-white text-ink shadow-sm" : "text-secondary"}`}
            >
              Create account
            </button>
          </div>}

          <div className="mt-8">
            <p className="text-sm font-semibold text-primary">
              {awaitingConfirmation
                ? "Email verification"
                : mode === "sign-in"
                  ? "Welcome back"
                  : "Create your workspace"}
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
              {awaitingConfirmation
                ? "Enter your verification code"
                : mode === "sign-in"
                  ? "Sign in to MAXY"
                  : "Start growing"}
            </h1>
            <p className="mt-3 text-sm leading-6 text-secondary">
              {awaitingConfirmation
                ? `Enter the 6-digit code from your email, or open its verification link.`
                : mode === "sign-in"
                  ? "Sign in to access your workspace."
                  : "Create an account and workspace. Email verification may be required."}
            </p>
          </div>

          {!awaitingConfirmation && mode === "sign-in" && isLocalPreviewEnabled() && (
            <a
              href="/overview"
              className="mt-5 flex h-11 w-full items-center justify-center rounded-lg border border-[#d6b866] bg-[#fcf5e4] text-sm font-semibold text-[#805c14] hover:bg-[#f8ecd0]"
            >
              Open local preview without an account
            </a>
          )}

          {!awaitingConfirmation && (
            <div className="mt-7">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void signInWithGoogle()}
                className="flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-border text-sm font-semibold text-ink hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5">
                  <path fill="#4285F4" d="M47.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h13.2c-.6 3-2.2 5.5-4.7 7.2l7.7 6C44.7 38 47.5 31.9 47.5 24.5Z" />
                  <path fill="#34A853" d="M24 48c6.5 0 12-2.1 16-5.8l-7.7-6c-2.1 1.4-4.8 2.3-8.3 2.3-6.3 0-11.6-4.2-13.5-9.9l-8 6.2C6.5 42.6 14.6 48 24 48Z" />
                  <path fill="#FBBC05" d="M10.5 28.6a14.4 14.4 0 0 1 0-9.2l-8-6.2a24 24 0 0 0 0 21.6z" />
                  <path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2c1.9-5.7 7.2-9.9 13.4-9.9z" />
                </svg>
                Continue with Google
              </button>
              <div className="mt-5 flex items-center gap-3 text-xs text-secondary">
                <span className="h-px flex-1 bg-border" />
                or continue with email
                <span className="h-px flex-1 bg-border" />
              </div>
            </div>
          )}

          {awaitingConfirmation ? (
            <form onSubmit={verifySignupCode} className="mt-7 space-y-4">
              <label className="block text-sm font-medium text-ink">
                Verification code
                <input
                  value={verificationCode}
                  onChange={(event) => setVerificationCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  className="mt-2 h-12 w-full rounded-lg border border-border px-3 text-center text-xl font-semibold tracking-[0.35em]"
                  placeholder="000000"
                />
              </label>
              {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger">{error}</p>}
              <button disabled={isSubmitting} type="submit" className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">
                {isSubmitting ? "Verifying…" : "Verify email"}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void resendSignupCode()}
                className="w-full text-sm font-medium text-primary disabled:opacity-60"
              >
                Resend confirmation email
              </button>
              <button
                type="button"
                onClick={() => {
                  setAwaitingConfirmation(false);
                  setMode("sign-in");
                  setVerificationCode("");
                  setError("");
                  setStatus("");
                }}
                className="w-full text-sm text-secondary"
              >
                Back to sign in
              </button>
            </form>
          ) : <form onSubmit={submit} className="mt-7 space-y-4">
            {mode === "sign-up" && (
              <>
                <label className="block text-sm font-medium text-ink">
                  Your name
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                    autoComplete="name"
                    className="mt-2 h-11 w-full rounded-lg border border-border px-3 text-sm"
                    placeholder="Alex Kimani"
                  />
                </label>
                <label className="block text-sm font-medium text-ink">
                  Workspace name
                  <input
                    value={workspaceName}
                    onChange={(event) => setWorkspaceName(event.target.value)}
                    required
                    autoComplete="organization"
                    maxLength={200}
                    className="mt-2 h-11 w-full rounded-lg border border-border px-3 text-sm"
                    placeholder="Acacia Growth"
                  />
                </label>
              </>
            )}
            <label className="block text-sm font-medium text-ink">
              Email
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
                className="mt-2 h-11 w-full rounded-lg border border-border px-3 text-sm"
                placeholder="you@example.com"
              />
            </label>
            <label className="block text-sm font-medium text-ink">
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={mode === "sign-up" ? 8 : undefined}
                autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                className="mt-2 h-11 w-full rounded-lg border border-border px-3 text-sm"
                placeholder="••••••••"
              />
            </label>
            {mode === "sign-in" && (
              <div className="text-right">
                <a href="/forgot-password" className="text-xs font-medium text-primary hover:underline">
                  Forgot your password?
                </a>
              </div>
            )}

            {error && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger">
                {error}
              </p>
            )}

            <button disabled={isSubmitting} type="submit" className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-white hover:bg-[#105d3d] disabled:cursor-not-allowed disabled:opacity-60">
              {isSubmitting ? "Please wait…" : mode === "sign-in" ? "Sign in" : "Create workspace"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>}

          {status && <p role="status" className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{status}</p>}

        </div>
      </aside>
    </div>
  );
}
