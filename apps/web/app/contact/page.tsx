"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Mail, MessageCircle } from "lucide-react";
import { MarketingLayout } from "@/components/marketing-layout";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <MarketingLayout>
      <section>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f3cf78]">Start a conversation</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Let’s grow something good.</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-white/85">
          Tell us what your business is working toward. We’ll help you find the right next step.
        </p>
      </section>
      <section className="mt-10 grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
        <div className="space-y-4">
          <article className="rounded-2xl border border-white/40 bg-[#103f39]/90 p-6 text-white shadow-card">
            <Mail className="h-6 w-6 text-[#f3cf78]" aria-hidden="true" />
            <h2 className="mt-4 font-semibold">For product and partnership questions</h2>
            <p className="mt-2 text-sm leading-6 text-white/75">Share your goals and the team can point you toward the best way to get started.</p>
          </article>
          <article className="rounded-2xl border border-[#e1e7de] bg-white/90 p-6 shadow-card">
            <MessageCircle className="h-6 w-6 text-primary" aria-hidden="true" />
            <h2 className="mt-4 font-semibold text-ink">A human conversation</h2>
            <p className="mt-2 text-sm leading-6 text-secondary">We’re building tools around real business needs and appreciate hearing what matters to you.</p>
          </article>
        </div>
        <form onSubmit={submit} className="rounded-2xl border border-[#e1e7de] bg-white/95 p-6 shadow-card sm:p-8">
          <h2 className="text-xl font-semibold text-ink">Send us a note</h2>
          <p className="mt-1 text-sm text-secondary">The contact form is a preview; no message is sent yet.</p>
          <label className="mt-6 block text-sm font-medium text-ink">
            Name
            <input name="name" required autoComplete="name" className="mt-2 h-11 w-full rounded-lg border border-border px-3" />
          </label>
          <label className="mt-4 block text-sm font-medium text-ink">
            Email
            <input name="email" type="email" required autoComplete="email" className="mt-2 h-11 w-full rounded-lg border border-border px-3" />
          </label>
          <label className="mt-4 block text-sm font-medium text-ink">
            Message
            <textarea name="message" required rows={5} className="mt-2 w-full rounded-lg border border-border px-3 py-2" />
          </label>
          <button type="submit" className="mt-5 inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-white transition hover:bg-[#105d3d]">
            Preview message <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          {submitted && (
            <p role="status" className="mt-4 rounded-lg bg-[#f8ecd0] px-4 py-3 text-sm text-[#805c14]">
              Thanks for the note. This preview does not send or store submissions.
            </p>
          )}
        </form>
      </section>
    </MarketingLayout>
  );
}
