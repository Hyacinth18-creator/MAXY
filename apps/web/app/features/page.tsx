const features = [
  ["Business intelligence", "Turn a website and business profile into a structured growth report."],
  ["Customer discovery", "Search approved sources and explain every prospect match."],
  ["CRM and pipelines", "Manage leads, tasks, interactions and opportunities in one timeline."],
  ["Email and meetings", "Prepare communications and meetings with human approval."],
  ["Creative and content", "Build consistent campaign assets and marketing copy."],
  ["Analytics", "Attribute activity to real leads and revenue when data is available."],
];

export default function FeaturesPage() {
  return (
    <main className="min-h-screen bg-canvas px-6 py-16">
      <div className="mx-auto max-w-6xl">
      <a href="/" className="text-sm font-semibold text-primary">← AI Growth</a>
      <div className="mb-6 mt-8">
        <h1 className="text-2xl font-semibold text-ink">Platform features</h1>
        <p className="mt-1 text-sm text-secondary">The complete customer acquisition workflow.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {features.map(([title, description]) => (
          <article key={title} className="rounded-card border border-border bg-white p-5 shadow-card">
            <h2 className="font-semibold text-ink">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-secondary">{description}</p>
          </article>
        ))}
      </div>
      </div>
    </main>
  );
}
