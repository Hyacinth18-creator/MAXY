import { ArrowRight, Compass, Globe2, Sprout } from "lucide-react";
import { MarketingLayout } from "@/components/marketing-layout";

export default function AboutPage() {
  return (
    <MarketingLayout>
      <section>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f3cf78]">Rooted in possibility</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Growth grounded in your reality.</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-white/85">
          MAXY brings practical business growth tools into one welcoming workspace, built with African businesses in mind and ready for a connected world.
        </p>
      </section>
      <section className="mt-10 grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
        <article className="rounded-2xl border border-[#e1e7de] bg-white/95 p-7 shadow-card sm:p-9">
          <h2 className="text-xl font-semibold text-ink">Our mission</h2>
          <p className="mt-4 leading-7 text-secondary">
            Make professional marketing, sales development and customer acquisition capabilities accessible to businesses of every size. We believe great growth starts with understanding your business, listening to customers and taking thoughtful next steps.
          </p>
          <a href="/features" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary">
            Explore the platform <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </article>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          {[
            { title: "Built for context", text: "Local insight, regional ambition and global opportunity.", icon: Globe2 },
            { title: "Made to grow", text: "A clear starting point that can evolve with your team.", icon: Sprout },
            { title: "People first", text: "Tools that support thoughtful decisions and real relationships.", icon: Compass },
          ].map(({ title, text, icon: Icon }) => (
            <article key={title} className="flex items-start gap-4 rounded-2xl border border-[#e1e7de] bg-white/90 p-5 shadow-sm">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#e2f2e9] text-primary"><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <div><h2 className="font-semibold text-ink">{title}</h2><p className="mt-1 text-sm leading-6 text-secondary">{text}</p></div>
            </article>
          ))}
        </div>
      </section>
    </MarketingLayout>
  );
}
