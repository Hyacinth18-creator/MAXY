import { ArrowRight, Compass, Heart, MapPin } from "lucide-react";

const exploreLinks = [
  ["Platform features", "/features"],
  ["Plans and pricing", "/pricing"],
  ["About MAXY", "/about"],
] as const;

const supportLinks = [
  ["Contact the team", "/contact"],
  ["Sign in", "/login"],
  ["Create a workspace", "/register"],
] as const;

export function SavannahFooter() {
  return (
    <footer className="relative isolate overflow-hidden bg-[#082f2b] text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=2200&q=85')",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10 bg-gradient-to-b from-[#073c37]/35 via-[#082f2b]/70 to-[#051f1c]/95"
      />
      <div
        aria-hidden="true"
        className="absolute -right-20 top-8 z-10 h-64 w-64 rounded-full bg-[#e8b94f]/20 blur-3xl"
      />
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-52 w-full text-[#061f1c]"
      >
        <circle cx="1120" cy="116" r="52" fill="#e8b94f" opacity=".55" />
        <path
          fill="currentColor"
          d="M0 174c155-33 252 27 389 7 162-23 248-46 405-7 147 36 221-2 354-9 116-6 200 27 292 9v86H0z"
        />
        <path
          fill="#0a302b"
          d="M0 210c196-41 346 15 505 4 168-11 290-38 465-10 184 29 311-20 470-2v58H0z"
        />
        <g fill="#061f1c">
          <path d="M178 258h15v-84h-15z" />
          <path d="M185 184c-26-3-42-17-35-32 6-12 22-13 34-8 9-17 36-19 47-4 18-5 34 3 35 16 1 17-22 26-51 26-10 0-20 1-30 2z" />
          <path d="M1094 258h13v-67h-13z" />
          <path d="M1100 202c-22-2-34-13-29-24 5-9 18-10 28-5 8-13 28-15 37-3 15-4 27 2 28 13 1 13-18 20-41 20-8 0-16 0-23-1z" />
          <path d="M1295 258h11v-55h-11z" />
          <path d="M1300 211c-18-2-27-11-23-20 4-7 15-8 22-4 7-11 23-12 30-3 12-3 22 2 22 11 1 11-14 16-33 16-6 0-12 0-18 0z" />
        </g>
      </svg>

      <div className="relative z-20 mx-auto max-w-7xl px-5 pb-6 pt-12 sm:px-8 sm:pt-16 lg:px-10">
        <section className="grid gap-6 rounded-3xl border border-white/20 bg-[#0b3b35]/75 p-6 shadow-2xl backdrop-blur-md md:grid-cols-[1fr_auto] md:items-center md:p-9">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f3cf78]">
              Rooted in Kenya · Ready for the horizon
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              Let’s grow something good, together.
            </h2>
            <p className="mt-3 text-sm leading-6 text-white/75">
              Practical growth tools inspired by the ambition, colour and possibility of the African savannah.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="/donate"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#e8b94f] px-5 text-sm font-bold text-[#073c37] transition hover:bg-[#f3cf78]"
            >
              Support MAXY <Heart className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="/contact"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/35 px-5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Say hello <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </section>

        <div className="grid gap-10 border-b border-white/15 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <a href="/" className="inline-flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#e8b94f] text-[#073c37]">
                <Compass className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="text-lg font-bold tracking-tight">MAXY Growth</span>
            </a>
            <p className="mt-4 text-sm leading-6 text-white/70">
              A clearer path from local insight to lasting customer relationships.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-[#f3cf78]">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Kenya-inspired · Globally minded
            </p>
          </div>
          <nav aria-label="Explore MAXY">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#f3cf78]">Explore</h3>
            <ul className="mt-4 space-y-3">
              {exploreLinks.map(([label, href]) => (
                <li key={href}>
                  <a href={href} className="text-sm text-white/75 transition hover:text-white">{label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Get in touch">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#f3cf78]">Get in touch</h3>
            <ul className="mt-4 space-y-3">
              {supportLinks.map(([label, href]) => (
                <li key={href}>
                  <a href={href} className="text-sm text-white/75 transition hover:text-white">{label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#f3cf78]">Back the journey</h3>
            <p className="mt-4 text-sm leading-6 text-white/70">
              Every contribution helps us keep building tools for businesses with big ideas.
            </p>
            <a href="/donate" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#f3cf78] hover:text-white">
              Donate with PayPal or M-Pesa <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-5 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>MAXY Growth · Practical tools for purposeful growth.</p>
          <p>Made for people building what comes next.</p>
        </div>
      </div>
    </footer>
  );
}
