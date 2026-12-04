"use client";

import { useState } from "react";
import { AuthPane, type AuthMode } from "@/components/auth-pane";

export default function HomePage() {
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);

  return (
    <main className="min-h-screen bg-white">
      <header className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <a href="/" className="font-semibold text-navy">AI Growth</a>
        <nav className="hidden items-center gap-6 text-sm text-slate-600 md:flex">
          <a href="/features">Features</a>
          <a href="/pricing">Pricing</a>
          <a href="/about">About</a>
          <a href="/contact">Contact</a>
        </nav>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setAuthMode("sign-in")} className="px-3 py-2 text-sm font-medium text-slate-700">Sign in</button>
          <button type="button" onClick={() => setAuthMode("sign-up")} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white">Start growing</button>
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-6 pb-20 pt-24 text-center">
        <div className="mx-auto max-w-3xl">
          <p className="mb-5 text-sm font-semibold text-primary">AI-powered growth operating system</p>
          <h1 className="text-5xl font-semibold leading-[1.08] tracking-tight text-navy md:text-6xl">
            Find the right customers. Build relationships. Grow your business.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            Discover opportunities, manage your pipeline, communicate with prospects and create
            marketing work from one connected platform.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <button type="button" onClick={() => setAuthMode("sign-up")} className="rounded-lg bg-primary px-5 py-3 text-sm font-medium text-white">Start growing</button>
            <a href="/overview" className="rounded-lg border border-border px-5 py-3 text-sm font-medium text-navy">Explore the platform</a>
          </div>
        </div>
        <div className="mx-auto mt-16 max-w-5xl rounded-card border border-slate-200 bg-canvas p-3 shadow-card">
          <div className="h-96 rounded-lg border border-slate-200 bg-white p-6 text-left">
            <p className="text-sm font-medium text-slate-500">Growth overview</p>
            <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
              {["Prospects", "Qualified leads", "Opportunities", "Customers"].map((label) => (
                <div key={label} className="rounded-lg border border-slate-200 p-4">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="mt-3 text-2xl font-semibold text-navy">—</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      {authMode && (
        <AuthPane mode={authMode} onClose={() => setAuthMode(null)} />
      )}
    </main>
  );
}
