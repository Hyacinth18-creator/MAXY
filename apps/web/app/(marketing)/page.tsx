"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  BarChart3,
  Check,
  Compass,
  Globe2,
  Layers3,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { AuthPane, type AuthMode } from "@/components/auth-pane";

const journey = [
  {
    number: "01",
    title: "Set up your business",
    description:
      "Add your business profile and describe the customers you want to reach. Your workspace keeps that context in one place.",
    icon: Layers3,
  },
  {
    number: "02",
    title: "Find the right opportunities",
    description:
      "Explore customer prospects, review why they match, then choose which ones belong in your CRM.",
    icon: Compass,
  },
  {
    number: "03",
    title: "Build relationships",
    description:
      "Track follow-ups, prepare outreach and coordinate campaigns from a shared customer pipeline.",
    icon: Users,
  },
  {
    number: "04",
    title: "Learn and grow",
    description:
      "Bring your activity together in one overview and use the signals to decide what to do next.",
    icon: BarChart3,
  },
];

const capabilities = [
  {
    title: "Know your market",
    description: "Bring business context and customer research into one clear starting point.",
    icon: Globe2,
    color: "bg-[#e2f2e9] text-[#13744d]",
  },
  {
    title: "Keep every lead moving",
    description: "Organise prospects, conversations and next steps in a practical CRM pipeline.",
    icon: Users,
    color: "bg-[#e3edf8] text-[#235b8e]",
  },
  {
    title: "Make better work, faster",
    description: "Connect meetings, email drafts and campaign planning to your customer journey.",
    icon: Sparkles,
    color: "bg-[#f8ecd0] text-[#966510]",
  },
];

export default function HomePage() {
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);

  return (
    <main className="min-h-screen bg-[#f5f4ed] text-[#102d2b]">
      <section
        id="home"
        className="relative isolate overflow-hidden bg-[#073c37] text-white"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-20 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=2200&q=85')",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#062f30]/95 via-[#073c37]/85 to-[#063b35]/55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-[#073c37]/75 via-transparent to-[#073c37]/20"
        />

        <header className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-5 sm:px-8 lg:px-10">
          <a href="/" aria-label="AI Growth home" className="flex shrink-0 items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e8b94f] text-[#073c37]">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight">
              AI <span className="text-[#e8b94f]">Growth</span>
            </span>
          </a>

          <nav
            aria-label="Main navigation"
            className="order-3 flex w-full items-center gap-6 overflow-x-auto pb-1 text-sm text-white/85 sm:order-none sm:w-auto sm:pb-0"
          >
            <a className="whitespace-nowrap transition hover:text-[#f3cf78]" href="#how-it-works">How it works</a>
            <a className="whitespace-nowrap transition hover:text-[#f3cf78]" href="#platform">Platform</a>
            <a className="whitespace-nowrap transition hover:text-[#f3cf78]" href="/features">Features</a>
            <a className="whitespace-nowrap transition hover:text-[#f3cf78]" href="/pricing">Pricing</a>
            <a className="whitespace-nowrap transition hover:text-[#f3cf78]" href="/about">About</a>
            <a className="whitespace-nowrap transition hover:text-[#f3cf78]" href="/contact">Contact</a>
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setAuthMode("sign-in")}
              className="rounded-full px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => setAuthMode("sign-up")}
              className="inline-flex items-center gap-2 rounded-full bg-[#e8b94f] px-4 py-2.5 text-sm font-semibold text-[#163a32] shadow-lg shadow-black/10 transition hover:bg-[#f3cf78]"
            >
              Get started <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-24 pt-16 sm:px-8 sm:pb-28 sm:pt-20 lg:grid-cols-[1.05fr_.95fr] lg:px-10 lg:pb-32 lg:pt-24">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-medium tracking-wide text-[#f3cf78] backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-[#67c28b]" />
              A clearer path to business growth
            </div>
            <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Find your next customer.{" "}
              <span className="text-[#f3cf78]">Grow with purpose.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/80 sm:text-lg sm:leading-8">
              One connected workspace to understand your business, discover
              opportunities and build lasting customer relationships.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setAuthMode("sign-up")}
                className="inline-flex items-center gap-2 rounded-full bg-[#e8b94f] px-5 py-3.5 text-sm font-semibold text-[#163a32] shadow-xl shadow-black/15 transition hover:-translate-y-0.5 hover:bg-[#f3cf78]"
              >
                Create your workspace <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/5 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
              >
                See how it works <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/70">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#8ed3a8]" aria-hidden="true" />
                You stay in control
              </span>
              <span className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-[#8ed3a8]" aria-hidden="true" />
                Set up at your pace
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:ml-auto">
            <div className="absolute -right-4 -top-8 h-40 w-40 rounded-full bg-[#e8b94f]/20 blur-3xl" />
            <div className="relative overflow-hidden rounded-3xl border border-white/25 bg-[#fbfcf8]/95 p-4 text-[#102d2b] shadow-2xl shadow-black/30 backdrop-blur-md sm:p-6">
              <div className="flex items-center justify-between gap-3 border-b border-[#e4e9e3] pb-4">
                <div>
                  <p className="text-xs font-medium text-[#718078]">YOUR WORKSPACE</p>
                  <h2 className="mt-1 text-lg font-semibold">Growth overview</h2>
                </div>
                <span className="rounded-full bg-[#e2f2e9] px-3 py-1.5 text-xs font-semibold text-[#16744d]">WORKSPACE</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {[
                  ["Business profile", "Organise your business context"],
                  ["Customer pipeline", "Track prospects and follow-ups"],
                  ["Business analysis", "Review AI-generated insights"],
                  ["Content studio", "Create and manage drafts"],
                ].map(([label, description]) => (
                  <div key={label} className="rounded-2xl border border-[#e7ebe5] bg-white p-3 sm:p-4">
                    <p className="text-sm font-semibold text-[#102d2b]">{label}</p>
                    <p className="mt-2 text-xs leading-5 text-[#718078]">{description}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-2xl bg-[#edf3ec] p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold">A workspace built around your business</p>
                    <p className="mt-1 text-xs text-[#718078]">Your information and activity appear here as you add them.</p>
                  </div>
                  <BarChart3 className="h-5 w-5 text-[#16744d]" aria-hidden="true" />
                </div>
              </div>
            </div>
            <div className="absolute -bottom-6 -left-4 hidden items-center gap-3 rounded-2xl border border-white/60 bg-white px-4 py-3 shadow-xl sm:flex">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e2f2e9] text-[#16744d]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-xs font-semibold text-[#102d2b]">One connected workflow</span>
                <span className="mt-0.5 block text-[11px] text-[#718078]">From first insight to follow-up</span>
              </span>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#f5f4ed] to-transparent" />
      </section>

      <section aria-label="Platform benefits" className="relative z-10 mx-auto -mt-2 max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid overflow-hidden rounded-2xl border border-[#e4e8df] bg-white shadow-[0_14px_45px_rgba(16,45,43,0.08)] sm:grid-cols-3">
          {[
            ["One workspace", "Your customer work, connected"],
            ["Clear next steps", "Know what to do and when"],
            ["Built for your pace", "Start small, expand as you grow"],
          ].map(([title, detail], index) => (
            <div key={title} className={`flex items-center gap-3 px-5 py-5 sm:px-7 ${index ? "border-t border-[#e8ece6] sm:border-l sm:border-t-0" : ""}`}>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e2f2e9] text-[#16744d]">
                <Check className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="mt-0.5 block text-xs text-[#718078]">{detail}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section id="platform" className="mx-auto max-w-7xl scroll-mt-8 px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="grid items-end gap-5 md:grid-cols-[1fr_auto]">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#16744d]">One platform, from insight to action</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#102d2b] sm:text-4xl">
              The pieces of growth, working together.
            </h2>
          </div>
          <a href="/features" className="inline-flex items-center gap-2 text-sm font-semibold text-[#16744d] transition hover:gap-3">
            Explore all features <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {capabilities.map(({ title, description, icon: Icon, color }) => (
            <article key={title} className="rounded-2xl border border-[#e4e8df] bg-white p-6 shadow-[0_6px_22px_rgba(16,45,43,0.04)] transition hover:-translate-y-1 hover:shadow-[0_14px_35px_rgba(16,45,43,0.09)]">
              <span className={`grid h-12 w-12 place-items-center rounded-2xl ${color}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#66756e]">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="relative isolate scroll-mt-8 overflow-hidden bg-[#e7eee6] py-20 sm:py-24">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-cover bg-center opacity-[0.12]"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=2000&q=80')",
          }}
        />
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#16744d]">How it works</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#102d2b] sm:text-4xl">
              A simple journey. A stronger business.
            </h2>
            <p className="mt-4 text-base leading-7 text-[#66756e]">
              Start with what you know, then bring your customer activity together one step at a time.
            </p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {journey.map(({ number, title, description, icon: Icon }) => (
              <article key={number} className="rounded-2xl border border-white/80 bg-white/90 p-5 shadow-sm backdrop-blur-sm">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold tracking-widest text-[#c39a3c]">{number}</span>
                  <Icon className="h-5 w-5 text-[#16744d]" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-base font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#66756e]">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="implementation" className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:px-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#16744d]">Designed to be implementable</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#102d2b] sm:text-4xl">
            Start with your business. Connect the tools you need.
          </h2>
          <p className="mt-4 text-base leading-7 text-[#66756e]">
            The product is structured around a practical rollout: set up a workspace, establish permissions,
            connect your data, and enable integrations as they are configured.
          </p>
          <a href="/about" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#16744d] hover:gap-3">
            Learn about the platform <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
        <div className="rounded-3xl bg-[#103f39] p-6 text-white shadow-xl shadow-[#103f39]/15 sm:p-8">
          <h3 className="text-lg font-semibold">A rollout you can understand</h3>
          <div className="mt-6 space-y-5">
            {[
              ["01", "Configure", "Set up your organisation, workspace and business profile."],
              ["02", "Connect", "Enable the database, sign-in and approved provider integrations."],
              ["03", "Pilot", "Test the customer journey with a small team and real permissions."],
              ["04", "Expand", "Enable more workflows as data sources and providers are ready."],
            ].map(([number, title, description]) => (
              <div key={number} className="flex gap-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#e8b94f] text-xs font-bold text-[#103f39]">
                  {number}
                </span>
                <div>
                  <h4 className="text-sm font-semibold">{title}</h4>
                  <p className="mt-1 text-sm leading-6 text-white/70">{description}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs leading-5 text-white/70">
            Live prospect search and external actions require their respective providers to be configured.
          </p>
        </div>
      </section>

      <section className="mx-5 mb-16 overflow-hidden rounded-3xl bg-[#dce9df] sm:mx-8 lg:mx-auto lg:mb-20 lg:max-w-7xl">
        <div className="relative isolate grid gap-8 overflow-hidden px-6 py-10 sm:px-10 sm:py-12 lg:grid-cols-[1fr_auto] lg:items-center lg:px-14">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-cover bg-center opacity-20"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1800&q=80')",
            }}
          />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#16744d]">Make your next move</p>
            <h2 className="mt-2 max-w-2xl text-2xl font-semibold tracking-tight text-[#102d2b] sm:text-3xl">
              Bring your customer journey into focus.
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#52645c]">
              Create an account to set up your workspace, or talk with us about your needs.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setAuthMode("sign-up")}
              className="inline-flex items-center gap-2 rounded-full bg-[#16744d] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#105d3d]"
            >
              Create workspace <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <a href="/contact" className="inline-flex items-center rounded-full border border-[#aabbb0] bg-white/70 px-5 py-3 text-sm font-semibold text-[#17473a] transition hover:bg-white">
              Contact us
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#e0e5dc] bg-[#f5f4ed]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-7 text-sm sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
          <a href="/" className="flex items-center gap-2 font-semibold text-[#102d2b]">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#16744d] text-white">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
            AI Growth
          </a>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2 text-[#66756e]">
            <a className="hover:text-[#16744d]" href="/features">Features</a>
            <a className="hover:text-[#16744d]" href="/pricing">Pricing</a>
            <a className="hover:text-[#16744d]" href="/about">About</a>
            <a className="hover:text-[#16744d]" href="/contact">Contact</a>
          </nav>
          <p className="text-xs text-[#77837c]">Practical tools for purposeful growth.</p>
        </div>
      </footer>
      {authMode && <AuthPane mode={authMode} onClose={() => setAuthMode(null)} />}
    </main>
  );
}
