const plans = [
  ["Starter", "KES 2,500", "Individuals and small teams"],
  ["Growth", "KES 7,500", "Growing customer acquisition teams"],
  ["Professional", "KES 15,000", "Multi-channel marketing teams"],
  ["Business", "KES 35,000", "Agencies and larger organisations"],
];

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-canvas px-6 py-16">
      <div className="mx-auto max-w-6xl">
      <a href="/" className="text-sm font-semibold text-primary">← AI Growth</a>
      <div className="mb-6 mt-8">
        <h1 className="text-2xl font-semibold text-ink">Plans and pricing</h1>
        <p className="mt-1 text-sm text-secondary">Launch prices are configurable by the platform and not an entitlement contract.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {plans.map(([name, price, description]) => (
          <article key={name} className="rounded-card border border-border bg-white p-5 shadow-card">
            <h2 className="font-semibold text-ink">{name}</h2>
            <p className="mt-4 text-2xl font-semibold text-ink">{price}<span className="text-sm font-normal text-secondary"> / month</span></p>
            <p className="mt-3 min-h-12 text-sm text-secondary">{description}</p>
            <a href="/register" className="mt-5 inline-flex h-10 items-center rounded-lg border border-border px-4 text-sm font-medium text-ink">
              Choose plan
            </a>
          </article>
        ))}
      </div>
      </div>
    </main>
  );
}
