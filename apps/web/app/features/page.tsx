import { ArrowUpRight, BarChart3, Compass, Mail, Megaphone, Users, WandSparkles } from "lucide-react";
import { MarketingLayout } from "@/components/marketing-layout";

const features = [
  { title: "Business intelligence", description: "Turn a website and business profile into a structured growth report.", icon: BarChart3 },
  { title: "Customer discovery", description: "Search approved sources and explain every prospect match.", icon: Compass },
  { title: "CRM and pipelines", description: "Manage leads, tasks, interactions and opportunities in one timeline.", icon: Users },
  { title: "Email and meetings", description: "Prepare communications and meetings with human approval.", icon: Mail },
  { title: "Creative and content", description: "Build consistent campaign assets and marketing copy.", icon: WandSparkles },
  { title: "Campaigns and analytics", description: "Plan campaigns and connect activity to leads and revenue when data is available.", icon: Megaphone },
];

export default function FeaturesPage() {
  return (
    <MarketingLayout>
      <section>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f3cf78]">One connected workspace</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">The pieces of growth, working together.</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-white/85">
          Practical tools for understanding your market, finding opportunities and building stronger customer relationships.
        </p>
      </section>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {features.map(({ title, description, icon: Icon }, index) => (
          <article key={title} className="rounded-2xl border border-[#e1e7de] bg-white/95 p-6 shadow-card transition hover:-translate-y-1 hover:shadow-xl">
            <span className={`grid h-12 w-12 place-items-center rounded-2xl ${index % 2 ? "bg-[#f8ecd0] text-[#966510]" : "bg-[#e2f2e9] text-[#13744d]"}`}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-semibold text-ink">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-secondary">{description}</p>
            <ArrowUpRight className="mt-5 h-4 w-4 text-[#b58a2a]" aria-hidden="true" />
          </article>
        ))}
      </div>
    </MarketingLayout>
  );
}
