"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") || "");
    const confirmation = String(formData.get("confirmation") || "");
    if (password.length < 8) {
      setError("Use at least 8 characters for your password.");
      return;
    }
    if (password !== confirmation) {
      setError("The passwords do not match.");
      return;
    }
    if (!isSupabaseConfigured()) {
      setError("Password recovery requires configured Supabase credentials.");
      return;
    }

    setIsSaving(true);
    try {
      const { error: updateError } =
        await createSupabaseBrowserClient().auth.updateUser({ password });
      if (updateError) throw updateError;
      router.push("/overview");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to update your password.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-6">
      <form onSubmit={submit} className="w-full max-w-md rounded-card border border-border bg-white p-6 shadow-card">
        <h1 className="text-2xl font-semibold text-ink">Choose a new password</h1>
        <label className="mt-6 block text-sm font-medium text-ink">
          New password
          <input name="password" type="password" required minLength={8} autoComplete="new-password" className="mt-2 h-10 w-full rounded-lg border border-border px-3" />
        </label>
        <label className="mt-4 block text-sm font-medium text-ink">
          Confirm password
          <input name="confirmation" type="password" required minLength={8} autoComplete="new-password" className="mt-2 h-10 w-full rounded-lg border border-border px-3" />
        </label>
        <button disabled={isSaving} type="submit" className="mt-5 h-10 w-full rounded-lg bg-primary text-sm font-medium text-white disabled:opacity-60">
          {isSaving ? "Saving…" : "Update password"}
        </button>
        {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}
      </form>
    </main>
  );
}
