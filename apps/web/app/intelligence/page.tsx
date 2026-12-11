"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Status } from "@/components/ui/status";
import { Building2, BriefcaseBusiness, Plus, RefreshCw, Sparkles, Target } from "lucide-react";
import { requestAi } from "@/lib/ai/client";

type BusinessProfile = {
  id: string;
  name: string;
  website_url: string | null;
  industry: string | null;
  location: string | null;
  description: string | null;
  products_services: string | null;
  target_categories: string | null;
};

type Offering = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  pricing_range: string | null;
  target_industries: string[];
};

type CustomerProfile = {
  id: string;
  name: string;
  status: "draft" | "approved" | "archived";
  industries: string[];
  countries: string[];
};

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || `Request failed (${response.status}).`);
  }
  return result as T;
}

export default function IntelligencePage() {
  const [business, setBusiness] = useState<BusinessProfile | null>(null);
  const [products, setProducts] = useState<Offering[]>([]);
  const [services, setServices] = useState<Offering[]>([]);
  const [profiles, setProfiles] = useState<CustomerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [analysisError, setAnalysisError] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [icpSuggestions, setIcpSuggestions] = useState("");
  const [icpSuggestionError, setIcpSuggestionError] = useState("");
  const [recommendingProfiles, setRecommendingProfiles] = useState(false);

  const loadWorkspace = useCallback(async () => {
    setPageError("");
    setLoading(true);
    try {
      const [businessResult, productResult, serviceResult, profileResult] = await Promise.all([
        requestJson<{ data: BusinessProfile | null }>("/api/v1/businesses"),
        requestJson<{ data: Offering[] }>("/api/v1/products"),
        requestJson<{ data: Offering[] }>("/api/v1/services"),
        requestJson<{ data: CustomerProfile[] }>("/api/v1/icps"),
      ]);
      setBusiness(businessResult.data);
      setProducts(productResult.data);
      setServices(serviceResult.data);
      setProfiles(profileResult.data);
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to load business intelligence.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  async function createRecord(
    event: FormEvent<HTMLFormElement>,
    endpoint: string,
    payload: Record<string, unknown>,
  ) {
    event.preventDefault();
    const form = event.currentTarget;
    setSaving(true);
    setPageError("");
    setActionMessage("");
    try {
      await requestJson(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      form.reset();
      setActionMessage("Saved successfully.");
      await loadWorkspace();
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to save this record.");
    } finally {
      setSaving(false);
    }
  }

  async function approveProfile(profileId: string) {
    setPageError("");
    setActionMessage("");
    try {
      await requestJson(`/api/v1/icps/${profileId}/approve`, { method: "POST" });
      setActionMessage("Customer profile approved.");
      await loadWorkspace();
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to approve this profile.");
    }
  }

  async function analyzeBusiness() {
    setAnalysisError("");
    setAnalyzing(true);
    try {
      setAnalysis(await requestAi("business-analysis"));
    } catch (error) {
      setAnalysisError(
        error instanceof Error ? error.message : "Unable to analyze this business.",
      );
    } finally {
      setAnalyzing(false);
    }
  }

  async function recommendProfiles() {
    setIcpSuggestionError("");
    setRecommendingProfiles(true);
    try {
      setIcpSuggestions(await requestAi("icp-recommendations"));
    } catch (error) {
      setIcpSuggestionError(
        error instanceof Error ? error.message : "Unable to recommend customer profiles.",
      );
    } finally {
      setRecommendingProfiles(false);
    }
  }

  return (
    <AppShell>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-secondary">Business intelligence</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">Business and ideal customers</h1>
          <p className="mt-1 text-sm text-secondary">Maintain your business context before prospect discovery.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() => void analyzeBusiness()}
            disabled={loading || !business || analyzing}
          >
            <Sparkles className="h-4 w-4" />
            {analyzing ? "Analyzing…" : "Analyze with Gemini"}
          </Button>
          <Button variant="secondary" onClick={() => void loadWorkspace()} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {pageError && (
        <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger">
          {pageError}
          {pageError.includes("Authentication") && (
            <p className="mt-1 text-xs">Sign in to a Supabase account to access workspace data.</p>
          )}
        </div>
      )}
      {actionMessage && <p role="status" className="mb-5 text-sm text-success">{actionMessage}</p>}

      <section className="grid gap-5 xl:grid-cols-[1.05fr_.95fr]">
        <Card className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-[#e2f2e9] p-2 text-primary"><Building2 className="h-5 w-5" /></span>
              <div>
                <h2 className="font-semibold text-ink">Business profile</h2>
                <p className="mt-1 text-sm text-secondary">Source context for qualification and recommendations.</p>
              </div>
            </div>
            <a href="/onboarding" className="text-sm font-medium text-primary">Edit</a>
          </div>
          {loading ? (
            <div className="mt-5 h-28 animate-pulse rounded-lg bg-slate-100" />
          ) : business ? (
            <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
              <Info label="Business" value={business.name} />
              <Info label="Website" value={business.website_url} />
              <Info label="Industry" value={business.industry} />
              <Info label="Location" value={business.location} />
              <Info label="Products and services" value={business.products_services} wide />
              <Info label="Target customers" value={business.target_categories} wide />
            </dl>
          ) : (
            <div className="mt-5">
              <EmptyState
                icon={<Building2 className="h-5 w-5" />}
                title="Business profile not set up"
                description="Add your business details so your team can create relevant offers and customer profiles."
                action={<a href="/onboarding" className="text-sm font-medium text-primary">Start onboarding</a>}
              />
            </div>
          )}
        </Card>

        <OfferingSection
          title="Products"
          endpoint="/api/v1/products"
          items={products}
          loading={loading}
          saving={saving}
          onSubmit={createRecord}
        />
        <OfferingSection
          title="Services"
          endpoint="/api/v1/services"
          items={services}
          loading={loading}
          saving={saving}
          onSubmit={createRecord}
        />

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-[#f8ecd0] p-2 text-ai-accent"><Target className="h-5 w-5" /></span>
            <div>
              <h2 className="font-semibold text-ink">Ideal customer profiles</h2>
              <p className="mt-1 text-sm text-secondary">Define and approve who you want to reach.</p>
            </div>
          </div>
          <Button
            className="mt-4"
            variant="secondary"
            onClick={() => void recommendProfiles()}
            disabled={loading || !business || recommendingProfiles}
          >
            <Sparkles className="h-4 w-4" />
            {recommendingProfiles ? "Generating suggestions…" : "Suggest profiles with Gemini"}
          </Button>
          {icpSuggestionError && (
            <p role="alert" className="mt-3 text-sm text-danger">{icpSuggestionError}</p>
          )}
          {icpSuggestions && (
            <div className="mt-4 rounded-lg bg-[#fcf5e4] p-4">
              <p className="text-xs text-secondary">
                Your business, offer and customer-profile information is sent to Google Gemini.
                Review suggestions and add profiles manually.
              </p>
              <div className="mt-3 whitespace-pre-wrap text-sm leading-6 text-ink">{icpSuggestions}</div>
            </div>
          )}
          <form
            className="mt-5 space-y-3"
            onSubmit={(event) => {
              const form = new FormData(event.currentTarget);
              void createRecord(event, "/api/v1/icps", {
                name: form.get("icp_name"),
                industries: splitList(form.get("industries")),
                countries: splitList(form.get("countries")),
                decision_maker_roles: splitList(form.get("roles")),
                keywords: splitList(form.get("keywords")),
              });
            }}
          >
            <input name="icp_name" required placeholder="Profile name (e.g. Nairobi hotels)" className="h-10 w-full rounded-lg border border-border px-3 text-sm" />
            <input name="industries" placeholder="Industries, separated by commas" className="h-10 w-full rounded-lg border border-border px-3 text-sm" />
            <div className="grid gap-3 sm:grid-cols-2">
              <input name="countries" placeholder="Countries" className="h-10 w-full rounded-lg border border-border px-3 text-sm" />
              <input name="roles" placeholder="Decision-maker roles" className="h-10 w-full rounded-lg border border-border px-3 text-sm" />
            </div>
            <input name="keywords" placeholder="Keywords" className="h-10 w-full rounded-lg border border-border px-3 text-sm" />
            <Button type="submit" disabled={saving}><Plus className="h-4 w-4" />Create draft profile</Button>
          </form>
          <div className="mt-5 space-y-2">
            {profiles.map((profile) => (
              <div key={profile.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3">
                <div>
                  <p className="text-sm font-medium text-ink">{profile.name}</p>
                  <p className="mt-1 text-xs text-secondary">{[...profile.industries, ...profile.countries].join(" · ") || "No criteria added"}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Status tone={profile.status === "approved" ? "success" : "neutral"}>{profile.status}</Status>
                  {profile.status === "draft" && (
                    <Button size="sm" variant="secondary" onClick={() => void approveProfile(profile.id)}>Approve</Button>
                  )}
                </div>
              </div>
            ))}
            {!loading && profiles.length === 0 && (
              <p className="py-3 text-sm text-secondary">No customer profiles yet. Create a draft to define your target market.</p>
            )}
          </div>
        </Card>
      </section>
      {analysisError && (
        <p role="alert" className="mt-5 text-sm text-danger">{analysisError}</p>
      )}
      {analysis && (
        <Card className="mt-5 p-5">
          <h2 className="font-semibold text-ink">Gemini business analysis</h2>
          <p className="mt-1 text-xs text-secondary">
            Your profile, offers and customer criteria were sent to Google Gemini. The website URL
            was not fetched; review recommendations before acting on them.
          </p>
          <div className="mt-4 whitespace-pre-wrap text-sm leading-6 text-ink">{analysis}</div>
        </Card>
      )}
    </AppShell>
  );
}

function Info({ label, value, wide = false }: { label: string; value: string | null; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="mt-1 whitespace-pre-wrap text-sm text-ink">{value || "Not provided"}</dd>
    </div>
  );
}

function OfferingSection({
  title,
  endpoint,
  items,
  loading,
  saving,
  onSubmit,
}: {
  title: "Products" | "Services";
  endpoint: string;
  items: Offering[];
  loading: boolean;
  saving: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>, endpoint: string, payload: Record<string, unknown>) => Promise<void>;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-3">
        <span className="rounded-lg bg-[#e2f2e9] p-2 text-primary"><BriefcaseBusiness className="h-5 w-5" /></span>
        <div>
          <h2 className="font-semibold text-ink">{title}</h2>
          <p className="mt-1 text-sm text-secondary">Record offers to support customer matching.</p>
        </div>
      </div>
      <form
        className="mt-5 space-y-3"
        onSubmit={(event) => {
          const form = new FormData(event.currentTarget);
          void onSubmit(event, endpoint, {
            name: form.get("name"),
            category: form.get("category"),
            description: form.get("description"),
            pricing_range: form.get("pricing"),
            target_industries: splitList(form.get("industries")),
          });
        }}
      >
        <input name="name" required placeholder={`${title.slice(0, -1)} name`} className="h-10 w-full rounded-lg border border-border px-3 text-sm" />
        <div className="grid gap-3 sm:grid-cols-2">
          <input name="category" placeholder="Category" className="h-10 w-full rounded-lg border border-border px-3 text-sm" />
          <input name="pricing" placeholder="Pricing range (optional)" className="h-10 w-full rounded-lg border border-border px-3 text-sm" />
        </div>
        <textarea name="description" rows={2} placeholder="What is offered and how does it help?" className="w-full rounded-lg border border-border px-3 py-2 text-sm" />
        <input name="industries" placeholder="Target industries, separated by commas" className="h-10 w-full rounded-lg border border-border px-3 text-sm" />
        <Button type="submit" disabled={saving}><Plus className="h-4 w-4" />Add {title.slice(0, -1).toLowerCase()}</Button>
      </form>
      <div className="mt-5 space-y-2">
        {loading && <div className="h-12 animate-pulse rounded-lg bg-slate-100" />}
        {items.map((item) => (
          <div key={item.id} className="rounded-lg border border-border p-3">
            <div className="flex justify-between gap-3">
              <p className="text-sm font-medium text-ink">{item.name}</p>
              {item.pricing_range && <span className="text-xs text-secondary">{item.pricing_range}</span>}
            </div>
            {item.description && <p className="mt-1 text-sm text-secondary">{item.description}</p>}
          </div>
        ))}
        {!loading && items.length === 0 && (
          <p className="py-3 text-sm text-secondary">No {title.toLowerCase()} have been added.</p>
        )}
      </div>
    </Card>
  );
}

function splitList(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return [];
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}
