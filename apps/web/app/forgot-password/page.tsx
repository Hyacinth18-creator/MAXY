"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { getAuthRedirectUrl } from "@/lib/supabase/redirect-url";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [awaitingCode, setAwaitingCode] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  async function sendRecoveryCode(address: string) {
    const { error: resetError } =
      await createSupabaseBrowserClient().auth.resetPasswordForEmail(address, {
        redirectTo: `${getAuthRedirectUrl("/auth/callback")}?next=/reset-password`,
      });
    if (resetError) throw resetError;
    setAwaitingCode(true);
    setMessage("If an account exists for that email, a reset code is on the way.");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!isSupabaseConfigured()) {
      setError("Password recovery requires configured Supabase credentials.");
      return;
    }

    const address = email.trim();
    setIsSending(true);
    try {
      await sendRecoveryCode(address);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to request password recovery.",
      );
    } finally {
      setIsSending(false);
    }
  }

  async function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    const token = verificationCode.trim();
    if (!/^\d{6}$/.test(token)) {
      setError("Enter the 6-digit reset code from your email.");
      return;
    }

    setIsSending(true);
    try {
      const { error: verifyError } =
        await createSupabaseBrowserClient().auth.verifyOtp({
          email: email.trim(),
          token,
          type: "recovery",
        });
      if (verifyError) throw verifyError;
      router.push("/reset-password");
    } catch (verifyError) {
      setError(
        verifyError instanceof Error
          ? verifyError.message
          : "Unable to verify the reset code.",
      );
    } finally {
      setIsSending(false);
    }
  }

  async function resendCode() {
    setMessage("");
    setError("");
    setIsSending(true);
    try {
      await sendRecoveryCode(email.trim());
    } catch (resendError) {
      setError(
        resendError instanceof Error
          ? resendError.message
          : "Unable to resend the reset code.",
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-6">
      <div className="w-full max-w-md rounded-card border border-border bg-white p-6 shadow-card">
        <a href="/login" className="text-sm font-medium text-primary">← Back to sign in</a>
        <h1 className="mt-5 text-2xl font-semibold text-ink">
          {awaitingCode ? "Enter your reset code" : "Reset your password"}
        </h1>
        {awaitingCode ? (
          <form onSubmit={verifyCode}>
            <p className="mt-3 text-sm text-secondary">
              Enter the 6-digit code sent to {email}.
            </p>
            <label className="mt-6 block text-sm font-medium text-ink">
              Reset code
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
            <button disabled={isSending} type="submit" className="mt-5 h-10 w-full rounded-lg bg-primary text-sm font-medium text-white disabled:opacity-60">
              {isSending ? "Verifying…" : "Verify code"}
            </button>
            <button
              disabled={isSending}
              type="button"
              onClick={() => void resendCode()}
              className="mt-4 w-full text-sm font-medium text-primary disabled:opacity-60"
            >
              Resend reset code
            </button>
          </form>
        ) : (
          <form onSubmit={submit}>
            <label className="mt-6 block text-sm font-medium text-ink">
              Email
              <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                name="email"
                type="email"
                required
                autoComplete="email"
                className="mt-2 h-10 w-full rounded-lg border border-border px-3"
              />
            </label>
            <button disabled={isSending} type="submit" className="mt-5 h-10 w-full rounded-lg bg-primary text-sm font-medium text-white disabled:opacity-60">
              {isSending ? "Sending…" : "Send reset code"}
            </button>
          </form>
        )}
        {message && <p role="status" className="mt-4 text-sm text-success">{message}</p>}
        {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}
      </div>
    </main>
  );
}
