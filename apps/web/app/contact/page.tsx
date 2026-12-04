"use client";

import { useState, type FormEvent } from "react";
export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <main className="min-h-screen bg-canvas px-6 py-16">
      <form onSubmit={submit} className="mx-auto max-w-xl rounded-card border border-border bg-white p-6 shadow-card">
        <a href="/" className="text-sm font-semibold text-primary">← AI Growth</a>
        <h1 className="text-2xl font-semibold text-ink">Contact us</h1>
        <label className="mt-6 block text-sm font-medium text-ink">
          Name
          <input name="name" required className="mt-2 h-10 w-full rounded-lg border border-border px-3" />
        </label>
        <label className="mt-4 block text-sm font-medium text-ink">
          Email
          <input name="email" type="email" required className="mt-2 h-10 w-full rounded-lg border border-border px-3" />
        </label>
        <label className="mt-4 block text-sm font-medium text-ink">
          Message
          <textarea name="message" required rows={5} className="mt-2 w-full rounded-lg border border-border px-3 py-2" />
        </label>
        <button type="submit" className="mt-5 h-10 rounded-lg bg-primary px-4 text-sm font-medium text-white">
          Submit
        </button>
        {submitted && (
          <p className="mt-4 text-sm text-secondary">
            Form submission is ready for a backend contact service. No message was sent.
          </p>
        )}
      </form>
    </main>
  );
}
