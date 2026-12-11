import type { ReactNode } from "react";
import { ArrowRight, Compass } from "lucide-react";
import { SavannahFooter } from "@/components/savannah-footer";

const links = [
  ["Features", "/features"],
  ["Pricing", "/pricing"],
  ["About", "/about"],
  ["Contact", "/contact"],
  ["Donate", "/donate"],
] as const;

export function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-canvas text-ink">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(180deg, rgba(6,47,48,.84) 0%, rgba(7,60,55,.82) 48%, rgba(245,244,237,.94) 100%), url('https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=2200&q=85')",
        }}
      />
      <header className="relative z-10 mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
        <a href="/" className="flex items-center gap-2.5 text-white">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e8b94f] text-[#073c37]">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-bold tracking-tight">
            MAXY <span className="font-medium text-[#f3cf78]">Growth</span>
          </span>
        </a>
        <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/85">
          {links.map(([label, href]) => (
            <a key={href} href={href} className="transition hover:text-[#f3cf78]">
              {label}
            </a>
          ))}
          <a
            href="/login"
            className="rounded-full bg-[#e8b94f] px-4 py-2 font-semibold text-[#073c37] transition hover:bg-[#f3cf78]"
          >
            Sign in <ArrowRight className="ml-1 inline h-4 w-4" aria-hidden="true" />
          </a>
        </nav>
      </header>
      <main className="relative z-10 mx-auto min-h-[calc(100vh-160px)] max-w-7xl px-5 pb-16 pt-10 sm:px-8 lg:px-10">
        {children}
      </main>
      <SavannahFooter />
    </div>
  );
}
