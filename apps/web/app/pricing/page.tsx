import { ArrowRight, Check } from "lucide-react";
import { MarketingLayout } from "@/components/marketing-layout";

const plans = [
  { name: "Starter", price: "KES 2,500", description: "Individuals and small teams", items: ["One workspace", "Core customer tools", "Email support"] },
  { name: "Growth", price: "KES 7,500", description: "Growing customer acquisition teams", items: ["Everything in Starter", "Customer intelligence", "Team collaboration"], featured: true },
  { name: "Professional", price: "KES 15,000", description: "Multi-channel marketing teams", items: ["Everything in Growth", "Campaign planning", "Advanced insights"] },
  { name: "Business", price: "KES 35,000", description: "Agencies and larger organisations", items: ["Everything in Professional", "Multiple workspaces", "Priority onboarding"] },
];

export default function PricingPage() {
  return (
    <MarketingLayout>
      <section>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f3cf78]">Simple plans, steady growth</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Plans for your next chapter.</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-white/85">
          Choose a starting point for your team. Pricing is shown in Kenyan shillings; final plan details can be tailored to your needs.
        </p>
      </section>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan) => (
          <article key={plan.name} className={`relative rounded-2xl border p-5 shadow-card ${plan.featured ? "border-[#d3a33c] bg-[#103f39] text-white ring-2 ring-[#e8b94f]/30" : "border-[#e1e7de] bg-white/95 text-ink"}`}>
            {plan.featured && <span className="absolute -top-3 right-4 rounded-full bg-[#e8b94f] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#073c37]">Popular</span>}
            <h2 className="font-semibold">{plan.name}</h2>
            <p className="mt-4 text-2xl font-semibold">{plan.price}<span className={`text-sm font-normal ${plan.featured ? "text-white/70" : "text-secondary"}`}> / month</span></p>
            <p className={`mt-3 min-h-12 text-sm ${plan.featured ? "text-white/75" : "text-secondary"}`}>{plan.description}</p>
            <ul className={`mt-5 space-y-3 border-t pt-5 text-sm ${plan.featured ? "border-white/15 text-white/85" : "border-border text-secondary"}`}>
              {plan.items.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0 text-[#b58a2a]" aria-hidden="true" />{item}
                </li>
              ))}
            </ul>
            <a href="/contact" className={`mt-6 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold ${plan.featured ? "bg-[#e8b94f] text-[#073c37] hover:bg-[#f3cf78]" : "border border-border text-ink hover:bg-[#f5f4ed]"}`}>
              Talk to us <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </article>
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-secondary">Launch prices are indicative and configurable; no payment is taken on this page.</p>
    </MarketingLayout>
  );
}
