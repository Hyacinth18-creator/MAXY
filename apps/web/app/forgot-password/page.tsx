"use client";

import { useState, type FormEvent } from "react";

export default function ForgotPasswordPage() {
  const [message, setMessage] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Password recovery requires a configured Supabase Auth provider.");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-6">
      <form onSubmit={submit} className="w-full max-w-md rounded-card border border-border bg-white p-6 shadow-card">
        <h1 className="text-2xl font-semibold text-ink">Reset your password</h1>
        <label className="mt-6 block text-sm font-medium text-ink">
          Email
          <input type="email" required className="mt-2 h-10 w-full rounded-lg border border-border px-3" />
        </label>
        <button type="submit" className="mt-5 h-10 w-full rounded-lg bg-primary text-sm font-medium text-white">
          Send reset instructions
        </button>
        {message && <p className="mt-4 text-sm text-secondary">{message}</p>}
      </form>
    </main>
  );
}
