"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  BarChart3,
  CalendarDays,
  Check,
  CircleHelp,
  FileText,
  Mail,
  Megaphone,
  Palette,
  Plus,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Status } from "@/components/ui/status";
import { makeLocalRecord, type LeadStage, useWorkspace } from "@/lib/workspace";
import { requestAi } from "@/lib/ai/client";

const fieldClass = "h-10 w-full rounded-lg border border-border bg-white px-3 text-sm text-ink placeholder:text-slate-400";
const textAreaClass = "w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink placeholder:text-slate-400";
const stages: LeadStage[] = ["Discovered", "Qualified", "Contacted", "Interested", "Meeting booked", "Proposal sent", "Won", "Lost"];

const moduleTitles: Record<string, { title: string; description: string }> = {
  discover: { title: "Discover customers", description: "Manage prospect records and CRM stages. Live search requires a connected provider." },
  crm: { title: "Leads & CRM", description: "Manage lead stages and notes in your workspace." },
  inbox: { title: "Email & Inbox", description: "Prepare and manage email drafts. Sending requires a connected, authorised mailbox." },
  meetings: { title: "Meetings", description: "Prepare meeting records. Calendar invitations require a connected calendar." },
  creative: { title: "Creative Studio", description: "Compose a branded text poster preview and save your design draft." },
  brand: { title: "Brand Library", description: "Manage brand settings used by the creative workspace." },
  campaigns: { title: "Campaigns", description: "Plan campaign drafts locally. Publishing requires an authorised channel integration." },
  content: { title: "Content Studio", description: "Generate marketing drafts with Gemini or write and save them yourself." },
  documents: { title: "Documents", description: "Create and edit workspace documents. Cloud storage is not connected." },
  analytics: { title: "Analytics", description: "Counts are calculated from your workspace records." },
  integrations: { title: "Integrations", description: "Review external provider setup requirements." },
  intelligence: { title: "Business intelligence", description: "Manage your business information, offers and approved customer profiles." },
  billing: { title: "Billing", description: "View a non-billable plan preview. No payment action is performed." },
  settings: { title: "Settings", description: "Update your workspace preferences." },
  assistant: { title: "MAXY Assistant", description: "Ask Gemini about your workspace." },
};

export function ModuleWorkspace({ module }: { module: string }) {
  const { data, updateData, ready, error, mode } = useWorkspace();
  const [notice, setNotice] = useState("");

  if (!ready || !data) {
    return (
      <AppShell>
        <div className="h-40 animate-pulse rounded-card bg-white" />
      </AppShell>
    );
  }

  const metadata = moduleTitles[module];
  if (!metadata) {
    return (
      <AppShell>
        <EmptyState
          icon={<CircleHelp className="h-5 w-5" />}
          title="Module not found"
          description="Choose a module from the workspace navigation."
        />
      </AppShell>
    );
  }

  function recordSaved() {
    setNotice(
      mode === "connected"
        ? "Changes are syncing to your workspace."
        : mode === "preview"
          ? "Saved in this browser only. Preview data is not synced to an account."
          : "Sign in to a workspace to save changes.",
    );
    window.setTimeout(() => setNotice(""), 3000);
  }

  return (
    <AppShell>
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{metadata.title}</h1>
          <Status tone={mode === "connected" ? "neutral" : "warning"}>
            {mode === "connected" ? "Connected workspace" : mode === "preview" ? "Local preview" : "Sign-in required"}
          </Status>
        </div>
        <p className="mt-1 text-sm text-secondary">{metadata.description}</p>
        {notice && <p role="status" className="mt-2 text-sm text-success">{notice}</p>}
        {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
      </div>
      {module === "discover" && (
        <DiscoveryModule data={data} updateData={updateData} onSaved={recordSaved} />
      )}
      {module === "intelligence" && (
        <IntelligenceModule data={data} updateData={updateData} onSaved={recordSaved} />
      )}
      {module === "crm" && (
        <CrmModule data={data} updateData={updateData} onSaved={recordSaved} />
      )}
      {module === "inbox" && (
        <InboxModule data={data} updateData={updateData} onSaved={recordSaved} />
      )}
      {module === "meetings" && (
        <MeetingsModule data={data} updateData={updateData} onSaved={recordSaved} />
      )}
      {module === "creative" && (
        <CreativeModule data={data} updateData={updateData} onSaved={recordSaved} />
      )}
      {module === "brand" && (
        <BrandModule data={data} updateData={updateData} onSaved={recordSaved} />
      )}
      {module === "campaigns" && (
        <CampaignsModule data={data} updateData={updateData} onSaved={recordSaved} />
      )}
      {module === "content" && (
        <ContentModule data={data} updateData={updateData} onSaved={recordSaved} mode={mode} />
      )}
      {module === "documents" && (
        <DocumentsModule data={data} updateData={updateData} onSaved={recordSaved} />
      )}
      {module === "analytics" && <AnalyticsModule data={data} />}
      {module === "integrations" && <IntegrationsModule />}
      {module === "billing" && (
        <BillingModule data={data} updateData={updateData} onSaved={recordSaved} />
      )}
      {module === "settings" && (
        <SettingsModule data={data} updateData={updateData} onSaved={recordSaved} />
      )}
      {module === "assistant" && (
        <AssistantModule updateData={updateData} onSaved={recordSaved} mode={mode} />
      )}
    </AppShell>
  );
}

function DiscoveryModule({
  data,
  updateData,
  onSaved,
}: {
  data: NonNullable<ReturnType<typeof useWorkspace>["data"]>;
  updateData: ReturnType<typeof useWorkspace>["updateData"];
  onSaved: () => void;
}) {
  const [query, setQuery] = useState("");
  const [company, setCompany] = useState("");
  const [industry, setIndustry] = useState("");
  const [location, setLocation] = useState("");
  const [formError, setFormError] = useState("");
  const prospects = useMemo(
    () =>
      data.prospects.filter((prospect) =>
        `${prospect.company} ${prospect.industry} ${prospect.location}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [data.prospects, query],
  );

  function addProspect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const name = String(values.get("company") || "").trim();
    if (!name) return;
    if (data.prospects.some((prospect) => prospect.company.toLowerCase() === name.toLowerCase())) {
      setFormError("A prospect with this business name already exists in this workspace.");
      return;
    }
    updateData((current) => ({
      ...current,
      prospects: [
        {
          id: crypto.randomUUID(),
          company: name,
          industry: String(values.get("industry") || "").trim(),
          location: String(values.get("location") || "").trim(),
          website: "",
          description: "Manually added. Not independently verified.",
          score: null,
          source: "User entered",
          stage: "Discovered",
          notes: "",
          savedToCrm: false,
        },
        ...current.prospects,
      ],
    }));
    setFormError("");
    form.reset();
    onSaved();
  }

  function saveToCrm(id: string) {
    updateData((current) => ({
      ...current,
      prospects: current.prospects.map((prospect) =>
        prospect.id === id ? { ...prospect, savedToCrm: true } : prospect,
      ),
    }));
    onSaved();
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,.65fr)]">
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
          <div className="relative min-w-56 flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search workspace prospects" className={`${fieldClass} pl-9`} />
          </div>
        </div>
        <div className="divide-y divide-border">
          {prospects.map((prospect) => (
            <article key={prospect.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-medium text-ink">{prospect.company}</h3>
                <p className="mt-1 text-sm text-secondary">{prospect.industry || "Industry not provided"} · {prospect.location || "Location not provided"}</p>
                <p className="mt-1 max-w-2xl text-sm text-slate-500">{prospect.description}</p>
                <p className="mt-1 text-xs text-slate-400">Source: {prospect.source} · {prospect.score === null ? "Not scored" : `Illustrative match ${prospect.score}%`}</p>
              </div>
              {prospect.savedToCrm ? (
                <Status tone="success"><Check className="mr-1 h-3 w-3" />In CRM</Status>
              ) : (
                <Button size="sm" onClick={() => saveToCrm(prospect.id)}>Add to CRM</Button>
              )}
            </article>
          ))}
          {prospects.length === 0 && (
            <EmptyState icon={<Search className="h-5 w-5" />} title="No matching prospects" description="Try another search or add a prospect manually." />
          )}
        </div>
      </Card>
      <Card className="h-fit p-5">
        <h2 className="font-semibold text-ink">Add a prospect manually</h2>
        <p className="mt-1 text-sm text-secondary">This creates a local record; it does not search external sources.</p>
        <form onSubmit={addProspect} className="mt-4 space-y-3">
          <input name="company" required value={company} onChange={(event) => { setCompany(event.target.value); setFormError(""); }} placeholder="Business name" className={fieldClass} />
          <input name="industry" value={industry} onChange={(event) => setIndustry(event.target.value)} placeholder="Industry" className={fieldClass} />
          <input name="location" value={location} onChange={(event) => setLocation(event.target.value)} placeholder="City, country" className={fieldClass} />
          <Button type="submit"><Plus className="h-4 w-4" />Add prospect</Button>
          {formError && <p role="alert" className="text-sm text-danger">{formError}</p>}
        </form>
        <p className="mt-4 text-xs leading-5 text-slate-500">Contact details and qualification scores are not fabricated. Live discovery requires an approved provider.</p>
      </Card>
    </div>
  );
}

function IntelligenceModule({
  data,
  updateData,
  onSaved,
}: {
  data: NonNullable<ReturnType<typeof useWorkspace>["data"]>;
  updateData: ReturnType<typeof useWorkspace>["updateData"];
  onSaved: () => void;
}) {
  function createOffering(event: FormEvent<HTMLFormElement>, kind: "products" | "services") {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const name = String(values.get("name") || "").trim();
    const description = String(values.get("description") || "").trim();
    if (!name) return;
    updateData((current) => ({
      ...current,
      [kind]: [makeLocalRecord(name, description), ...current[kind]],
    }));
    form.reset();
    onSaved();
  }

  function createIcp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const name = String(values.get("name") || "").trim();
    const criteria = String(values.get("criteria") || "").trim();
    if (!name) return;
    updateData((current) => ({
      ...current,
      customerProfiles: [makeLocalRecord(name, criteria, "Draft"), ...current.customerProfiles],
    }));
    form.reset();
    onSaved();
  }

  function approveIcp(id: string) {
    updateData((current) => ({
      ...current,
      customerProfiles: current.customerProfiles.map((profile) =>
        profile.id === id ? { ...profile, status: "Approved" } : profile,
      ),
    }));
    onSaved();
  }

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-semibold text-ink">Business profile</h2>
            <p className="mt-1 text-sm text-secondary">
              {data.businessProfile?.name || "Not set up"} · {data.businessProfile ? "Saved in your workspace" : "Complete onboarding to add details"}
            </p>
            {data.businessProfile && (
              <p className="mt-2 max-w-3xl whitespace-pre-wrap text-sm text-secondary">
                {formatProfileSummary(data.businessProfile.details)}
              </p>
            )}
          </div>
          <a href="/onboarding" className="text-sm font-medium text-primary">{data.businessProfile ? "Edit profile" : "Complete onboarding"}</a>
        </div>
        <p className="mt-4 text-xs text-secondary">
          Gemini business analysis requires a signed-in Supabase workspace.
        </p>
      </Card>
      <div className="grid gap-5 xl:grid-cols-2">
        <OfferingEditor title="Products" items={data.products} onSubmit={(event) => createOffering(event, "products")} />
        <OfferingEditor title="Services" items={data.services} onSubmit={(event) => createOffering(event, "services")} />
      </div>
      <Card className="p-5">
        <h2 className="font-semibold text-ink">Ideal customer profiles</h2>
        <p className="mt-1 text-sm text-secondary">Create a target-customer definition before discovering prospects.</p>
        <form onSubmit={createIcp} className="mt-4 grid gap-3 md:grid-cols-[1fr_2fr_auto]">
          <input name="name" required placeholder="Profile name" className={fieldClass} />
          <input name="criteria" placeholder="Industries, location, company size, decision-makers…" className={fieldClass} />
          <Button type="submit"><Plus className="h-4 w-4" />Add draft</Button>
        </form>
        <div className="mt-4 divide-y divide-border">
          {data.customerProfiles.map((profile) => (
            <div key={profile.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div><p className="text-sm font-medium text-ink">{profile.name}</p><p className="mt-1 text-sm text-secondary">{profile.details || "No criteria provided"}</p></div>
              <div className="flex items-center gap-2">
                <Status tone={profile.status === "Approved" ? "success" : "neutral"}>{profile.status}</Status>
                {profile.status === "Draft" && <Button size="sm" variant="secondary" onClick={() => approveIcp(profile.id)}>Approve</Button>}
              </div>
            </div>
          ))}
          {data.customerProfiles.length === 0 && <p className="py-4 text-sm text-secondary">No customer profiles have been added.</p>}
        </div>
      </Card>
    </div>
  );
}

function OfferingEditor({
  title,
  items,
  onSubmit,
}: {
  title: string;
  items: { id: string; name: string; details: string; status: string; createdAt: string }[];
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <Card className="p-5">
      <h2 className="font-semibold text-ink">{title}</h2>
      <form onSubmit={onSubmit} className="mt-4 space-y-3">
        <input name="name" required placeholder={`${title.slice(0, -1)} name`} className={fieldClass} />
        <textarea name="description" rows={2} placeholder="Description and customer benefit" className={textAreaClass} />
        <Button type="submit"><Plus className="h-4 w-4" />Add {title.slice(0, -1).toLowerCase()}</Button>
      </form>
      <div className="mt-4 space-y-2">
        {items.map((item) => <RecordItem key={item.id} record={item} />)}
        {items.length === 0 && <p className="text-sm text-secondary">No {title.toLowerCase()} have been added.</p>}
      </div>
    </Card>
  );
}

function formatProfileSummary(details: string) {
  try {
    const profile = JSON.parse(details) as Record<string, unknown>;
    return [
      typeof profile.website_url === "string" ? profile.website_url : "",
      typeof profile.industry === "string" ? profile.industry : "",
      typeof profile.location === "string" ? profile.location : "",
      typeof profile.products_services === "string" ? profile.products_services : "",
      typeof profile.target_categories === "string" ? `Target customers: ${profile.target_categories}` : "",
    ].filter(Boolean).join(" · ");
  } catch {
    return details;
  }
}

function CrmModule({
  data,
  updateData,
}: {
  data: NonNullable<ReturnType<typeof useWorkspace>["data"]>;
  updateData: ReturnType<typeof useWorkspace>["updateData"];
  onSaved: () => void;
}) {
  const leads = data.prospects.filter((prospect) => prospect.savedToCrm);
  return (
    <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
      {stages.slice(0, 6).map((stage) => {
        const stageLeads = leads.filter((lead) => lead.stage === stage);
        return (
          <Card key={stage} className="min-h-48 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">{stage}</h2>
              <Status>{stageLeads.length}</Status>
            </div>
            <div className="space-y-3">
              {stageLeads.map((lead) => (
                <article key={lead.id} className="rounded-lg border border-border p-3">
                  <p className="text-sm font-medium text-ink">{lead.company}</p>
                  <p className="mt-1 text-xs text-secondary">{lead.industry} · {lead.location}</p>
                  {lead.score !== null && <p className="mt-2 text-xs text-slate-400">Match score: {lead.score}%</p>}
                  <label className="mt-3 block text-xs text-secondary">
                    Pipeline stage
                    <select
                      value={lead.stage}
                      onChange={(event) =>
                        updateData((current) => ({
                          ...current,
                          prospects: current.prospects.map((item) =>
                            item.id === lead.id ? { ...item, stage: event.target.value as LeadStage } : item,
                          ),
                        }))
                      }
                      className="mt-1 h-9 w-full rounded-md border border-border bg-white px-2 text-sm text-ink"
                    >
                      {stages.map((option) => <option key={option}>{option}</option>)}
                    </select>
                  </label>
                  <label className="mt-2 block text-xs text-secondary">
                    Notes
                    <textarea
                      defaultValue={lead.notes}
                      onBlur={(event) =>
                        updateData((current) => ({
                          ...current,
                          prospects: current.prospects.map((item) =>
                            item.id === lead.id ? { ...item, notes: event.target.value } : item,
                          ),
                        }))
                      }
                      rows={2}
                      className="mt-1 w-full resize-y rounded-md border border-border px-2 py-1 text-sm text-ink"
                      placeholder="Add a note…"
                    />
                  </label>
                </article>
              ))}
              {stageLeads.length === 0 && <p className="py-2 text-xs text-slate-400">No leads in this stage.</p>}
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function InboxModule({
  data,
  updateData,
  onSaved,
}: {
  data: NonNullable<ReturnType<typeof useWorkspace>["data"]>;
  updateData: ReturnType<typeof useWorkspace>["updateData"];
  onSaved: () => void;
}) {
  function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const recipient = String(fields.get("recipient") || "");
    const subject = String(fields.get("subject") || "");
    const message = String(fields.get("message") || "");
    updateData((current) => ({
      ...current,
      drafts: [makeLocalRecord(`${subject} — ${recipient}`, message), ...current.drafts],
    }));
    form.reset();
    onSaved();
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(320px,.8fr)]">
      <Card className="p-5">
        <div className="flex items-center gap-2"><Mail className="h-5 w-5 text-primary" /><h2 className="font-semibold text-ink">Compose draft</h2></div>
        <p className="mt-1 text-sm text-secondary">Saved drafts stay in this browser. Sending is unavailable until Gmail is connected.</p>
        <form onSubmit={saveDraft} className="mt-4 space-y-3">
          <input name="recipient" type="email" required placeholder="Recipient email" className={fieldClass} />
          <input name="subject" required placeholder="Subject" className={fieldClass} />
          <textarea name="message" required rows={7} placeholder="Write your email…" className={textAreaClass} />
          <Button type="submit"><Plus className="h-4 w-4" />Save draft</Button>
        </form>
        <Button className="mt-3" variant="secondary" disabled title="Connect an authorised Gmail account to send">
          Send email · Gmail not connected
        </Button>
      </Card>
      <Card className="p-5">
        <h2 className="font-semibold text-ink">Local drafts <span className="text-secondary">({data.drafts.length})</span></h2>
        <div className="mt-4 space-y-3">
          {data.drafts.map((draft) => <RecordItem key={draft.id} record={draft} />)}
          {data.drafts.length === 0 && <EmptyState icon={<Mail className="h-5 w-5" />} title="No drafts yet" description="Compose and save a draft here. Nothing will be emailed." />}
        </div>
      </Card>
    </div>
  );
}

function MeetingsModule({
  data,
  updateData,
  onSaved,
}: {
  data: NonNullable<ReturnType<typeof useWorkspace>["data"]>;
  updateData: ReturnType<typeof useWorkspace>["updateData"];
  onSaved: () => void;
}) {
  function createMeeting(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const name = String(values.get("title") || "");
    const detail = `${values.get("date") || ""} · ${values.get("time") || ""} · ${values.get("attendee") || "No attendee"}`;
    updateData((current) => ({ ...current, meetings: [makeLocalRecord(name, detail, "Local draft"), ...current.meetings] }));
    form.reset();
    onSaved();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
      <Card className="p-5">
        <h2 className="font-semibold text-ink">Create meeting record</h2>
        <p className="mt-1 text-sm text-secondary">This saves a local planning record only; no invite is sent.</p>
        <form onSubmit={createMeeting} className="mt-4 space-y-3">
          <input name="title" required placeholder="Meeting title" className={fieldClass} />
          <input name="attendee" placeholder="Attendee or prospect" className={fieldClass} />
          <div className="grid grid-cols-2 gap-3">
            <input name="date" type="date" required className={fieldClass} />
            <input name="time" type="time" required className={fieldClass} />
          </div>
          <Button type="submit"><Plus className="h-4 w-4" />Save meeting record</Button>
        </form>
        <p className="mt-4 text-xs text-slate-500">Google Calendar and Meet links require an authorised connection.</p>
      </Card>
      <Card className="p-5">
        <h2 className="font-semibold text-ink">Meeting records</h2>
        <div className="mt-4 space-y-3">
          {data.meetings.map((meeting) => <RecordItem key={meeting.id} record={meeting} />)}
          {data.meetings.length === 0 && <EmptyState icon={<CalendarDays className="h-5 w-5" />} title="No meeting records" description="Create a planning record to track a meeting in your workspace." />}
        </div>
      </Card>
    </div>
  );
}

function CreativeModule({
  data,
  updateData,
  onSaved,
}: {
  data: NonNullable<ReturnType<typeof useWorkspace>["data"]>;
  updateData: ReturnType<typeof useWorkspace>["updateData"];
  onSaved: () => void;
}) {
  const [headline, setHeadline] = useState("Grow your business with MAXY");
  const [body, setBody] = useState("Find your next opportunity.");
  const [color, setColor] = useState("#16744D");

  function saveDesign() {
    updateData((current) => ({
      ...current,
      creative: [makeLocalRecord(headline, JSON.stringify({ body, color }), "Design draft"), ...current.creative],
    }));
    onSaved();
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[320px_1fr_280px]">
      <Card className="space-y-4 p-5">
        <h2 className="font-semibold text-ink">Poster content</h2>
        <label className="block text-sm font-medium text-ink">
          Headline
          <input value={headline} onChange={(event) => setHeadline(event.target.value)} className={`mt-2 ${fieldClass}`} />
        </label>
        <label className="block text-sm font-medium text-ink">
          Supporting text
          <textarea value={body} onChange={(event) => setBody(event.target.value)} rows={4} className={`mt-2 ${textAreaClass}`} />
        </label>
        <label className="block text-sm font-medium text-ink">
          Background colour
          <input type="color" value={color} onChange={(event) => setColor(event.target.value)} className="mt-2 h-10 w-full rounded-lg border border-border p-1" />
        </label>
        <Button onClick={saveDesign}>Save design draft</Button>
        <p className="text-xs leading-5 text-secondary">This editor previews editable text and colour. Image generation and export are not connected.</p>
      </Card>
      <Card className="flex min-h-[440px] items-center justify-center bg-slate-100 p-8">
        <div className="flex aspect-[4/5] w-full max-w-[330px] flex-col items-center justify-center rounded-lg px-8 text-center text-white shadow-card" style={{ backgroundColor: color }}>
          <Palette className="mb-8 h-8 w-8 opacity-80" />
          <h2 className="text-3xl font-bold leading-tight">{headline || "Your headline"}</h2>
          <p className="mt-5 text-base opacity-90">{body || "Your supporting copy"}</p>
          <span className="mt-12 rounded-full border border-white/60 px-4 py-2 text-sm">Learn more</span>
        </div>
      </Card>
      <Card className="p-5">
        <h2 className="font-semibold text-ink">Saved designs</h2>
        <div className="mt-4 space-y-3">
          {data.creative.map((item) => <RecordItem key={item.id} record={item} />)}
          {data.creative.length === 0 && <p className="text-sm text-secondary">Your saved design drafts appear here.</p>}
        </div>
      </Card>
    </div>
  );
}

function BrandModule({
  data,
  updateData,
  onSaved,
}: {
  data: NonNullable<ReturnType<typeof useWorkspace>["data"]>;
  updateData: ReturnType<typeof useWorkspace>["updateData"];
  onSaved: () => void;
}) {
  function saveBrand(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    updateData((current) => ({
      ...current,
      settings: {
        ...current.settings,
        brandName: String(formData.get("brandName") || ""),
        brandVoice: String(formData.get("brandVoice") || ""),
        brandColor: String(formData.get("brandColor") || "#16744D"),
      },
    }));
    onSaved();
  }

  return (
    <Card className="max-w-2xl p-5">
      <h2 className="font-semibold text-ink">Brand kit</h2>
      <p className="mt-1 text-sm text-secondary">Saved in your workspace and available to the creative studio.</p>
      <form onSubmit={saveBrand} className="mt-5 space-y-4">
        <label className="block text-sm font-medium text-ink">Brand name
          <input name="brandName" defaultValue={data.settings.brandName || data.settings.workspaceName} className={`mt-2 ${fieldClass}`} />
        </label>
        <label className="block text-sm font-medium text-ink">Brand voice
          <textarea name="brandVoice" defaultValue={data.settings.brandVoice || ""} rows={3} placeholder="e.g. Clear, warm, practical" className={`mt-2 ${textAreaClass}`} />
        </label>
        <label className="block text-sm font-medium text-ink">Primary colour
          <input name="brandColor" type="color" defaultValue={data.settings.brandColor || "#16744D"} className="mt-2 h-10 w-full rounded-lg border border-border p-1" />
        </label>
        <Button type="submit">Save brand kit</Button>
      </form>
      <p className="mt-4 text-xs text-secondary">Logo upload, fonts and remote asset storage need a configured storage provider.</p>
    </Card>
  );
}

function CampaignsModule({
  data,
  updateData,
  onSaved,
}: {
  data: NonNullable<ReturnType<typeof useWorkspace>["data"]>;
  updateData: ReturnType<typeof useWorkspace>["updateData"];
  onSaved: () => void;
}) {
  function saveCampaign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") || "");
    const objective = String(fields.get("objective") || "");
    const channel = String(fields.get("channel") || "");
    updateData((current) => ({
      ...current,
      campaigns: [makeLocalRecord(name, `${channel} · ${objective}`, "Draft"), ...current.campaigns],
    }));
    event.currentTarget.reset();
    onSaved();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
      <Card className="p-5">
        <div className="flex items-center gap-2"><Megaphone className="h-5 w-5 text-primary" /><h2 className="font-semibold text-ink">Plan a campaign</h2></div>
        <form onSubmit={saveCampaign} className="mt-4 space-y-3">
          <input name="name" required placeholder="Campaign name" className={fieldClass} />
          <select name="channel" className={fieldClass}><option>Email</option><option>Social media</option><option>Content marketing</option><option>Search ads</option></select>
          <textarea name="objective" required rows={3} placeholder="What should this campaign achieve?" className={textAreaClass} />
          <Button type="submit"><Plus className="h-4 w-4" />Save campaign draft</Button>
        </form>
        <p className="mt-4 text-xs text-secondary">Publishing and metrics require an authorised channel integration.</p>
      </Card>
      <Card className="p-5">
        <h2 className="font-semibold text-ink">Campaign drafts</h2>
        <div className="mt-4 space-y-3">
          {data.campaigns.map((campaign) => <RecordItem key={campaign.id} record={campaign} />)}
          {data.campaigns.length === 0 && <EmptyState icon={<Megaphone className="h-5 w-5" />} title="No campaigns yet" description="Create a campaign brief and save it as a draft." />}
        </div>
      </Card>
    </div>
  );
}

function ContentModule({
  data,
  updateData,
  onSaved,
  mode,
}: {
  data: NonNullable<ReturnType<typeof useWorkspace>["data"]>;
  updateData: ReturnType<typeof useWorkspace>["updateData"];
  onSaved: () => void;
  mode: ReturnType<typeof useWorkspace>["mode"];
}) {
  const [title, setTitle] = useState("");
  const [audience, setAudience] = useState("");
  const [channel, setChannel] = useState("Content marketing");
  const [body, setBody] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState("");

  function saveContent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateData((current) => ({
      ...current,
      content: [
        makeLocalRecord(title.trim(), body.trim(), "Draft"),
        ...current.content,
      ],
    }));
    setTitle("");
    setAudience("");
    setBody("");
    onSaved();
  }

  async function generateContent() {
    if (mode !== "connected") {
      setGenerationError("Sign in to a workspace to use Gemini.");
      return;
    }
    if (!title.trim()) {
      setGenerationError("Enter a topic or brief before generating content.");
      return;
    }

    setIsGenerating(true);
    setGenerationError("");
    try {
      const generated = await requestAi("content-generation", {
        topic: title,
        audience,
        channel,
      });
      setBody(generated);
    } catch (error) {
      setGenerationError(
        error instanceof Error ? error.message : "Unable to generate content.",
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[.85fr_1.15fr]">
      <Card className="p-5">
        <div className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-ai-accent" /><h2 className="font-semibold text-ink">Content editor</h2></div>
        <p className="mt-1 text-sm text-secondary">Generate with Gemini or write, edit and save your own draft.</p>
        <form onSubmit={saveContent} className="mt-4 space-y-3">
          <input name="title" required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Topic or content title" className={fieldClass} />
          <select value={channel} onChange={(event) => setChannel(event.target.value)} className={fieldClass}>
            <option>Content marketing</option><option>Email</option><option>Social media</option><option>Search ads</option>
          </select>
          <input value={audience} onChange={(event) => setAudience(event.target.value)} placeholder="Target audience (optional)" className={fieldClass} />
          <Button type="button" variant="secondary" disabled={isGenerating || mode !== "connected"} onClick={() => void generateContent()}>
            <Sparkles className="h-4 w-4" />{isGenerating ? "Generating…" : "Generate with Gemini"}
          </Button>
          <textarea name="body" required value={body} onChange={(event) => setBody(event.target.value)} rows={10} placeholder="Generated content will appear here; review it before saving." className={textAreaClass} />
          {generationError && <p role="alert" className="text-sm text-danger">{generationError}</p>}
          <Button type="submit">Save content draft</Button>
        </form>
        <p className="mt-4 text-xs text-secondary">
          {mode === "connected"
            ? "Your brief and audience are sent to Google Gemini when you generate."
            : "AI generation requires a signed-in Supabase workspace."}
        </p>
      </Card>
      <Card className="p-5">
        <h2 className="font-semibold text-ink">Saved content ({data.content.length})</h2>
        <div className="mt-4 space-y-3">
          {data.content.map((item) => <RecordItem key={item.id} record={item} />)}
          {data.content.length === 0 && <EmptyState icon={<Sparkles className="h-5 w-5" />} title="Nothing saved yet" description="Create and save a content draft to see it here." />}
        </div>
      </Card>
    </div>
  );
}

function DocumentsModule({
  data,
  updateData,
  onSaved,
}: {
  data: NonNullable<ReturnType<typeof useWorkspace>["data"]>;
  updateData: ReturnType<typeof useWorkspace>["updateData"];
  onSaved: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = data.documents.find((document) => document.id === selectedId);

  function saveDocument(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const document = makeLocalRecord(String(fields.get("title") || "Untitled"), String(fields.get("body") || ""), "Local draft");
    updateData((current) => ({ ...current, documents: [document, ...current.documents] }));
    setSelectedId(document.id);
    onSaved();
  }

  function editSelected(body: string) {
    if (!selected) return;
    updateData((current) => ({
      ...current,
      documents: current.documents.map((document) => document.id === selected.id ? { ...document, details: body } : document),
    }));
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
      <Card className="p-5">
        <h2 className="font-semibold text-ink">Create document</h2>
        <form onSubmit={saveDocument} className="mt-4 space-y-3">
          <input name="title" required placeholder="Document title" className={fieldClass} />
          <textarea name="body" required rows={5} placeholder="Document content" className={textAreaClass} />
          <Button type="submit"><Plus className="h-4 w-4" />Create local document</Button>
        </form>
        <div className="mt-6 border-t border-border pt-4">
          <h3 className="text-sm font-medium text-ink">Documents ({data.documents.length})</h3>
          <div className="mt-2 space-y-1">
            {data.documents.map((document) => (
              <button type="button" key={document.id} onClick={() => setSelectedId(document.id)} className={`w-full rounded-md px-2 py-2 text-left text-sm ${selectedId === document.id ? "bg-[#e2f2e9] text-primary" : "text-secondary hover:bg-slate-50"}`}>
                {document.name}
              </button>
            ))}
          </div>
        </div>
      </Card>
      <Card className="min-h-72 p-5">
        {selected ? (
          <>
            <div className="flex items-center gap-2"><FileText className="h-5 w-5 text-primary" /><h2 className="font-semibold text-ink">{selected.name}</h2></div>
            <textarea value={selected.details} onChange={(event) => editSelected(event.target.value)} rows={18} className={`mt-4 ${textAreaClass}`} aria-label="Edit document content" />
            <p className="mt-2 text-xs text-secondary">Changes save locally as you type. Cloud sync and PDF export are unavailable.</p>
          </>
        ) : (
          <EmptyState icon={<FileText className="h-5 w-5" />} title="Select a document" description="Create a local document or choose one from the list." />
        )}
      </Card>
    </div>
  );
}

function AnalyticsModule({ data }: { data: NonNullable<ReturnType<typeof useWorkspace>["data"]> }) {
  const leads = data.prospects.filter((prospect) => prospect.savedToCrm);
  const metrics = [
    ["Prospects", data.prospects.length],
    ["CRM leads", leads.length],
    ["Meetings", data.meetings.length],
    ["Campaign drafts", data.campaigns.length],
    ["Email drafts", data.drafts.length],
    ["Won deals", leads.filter((lead) => lead.stage === "Won").length],
  ];

  return (
    <>
      <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        Calculated from your workspace records. These values are not external market analytics.
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map(([label, value]) => (
          <Card key={label} className="p-5">
            <p className="text-sm text-secondary">{label}</p>
            <p className="mt-2 text-3xl font-semibold text-ink">{value}</p>
            <p className="mt-2 text-xs text-slate-400">Current local workspace count</p>
          </Card>
        ))}
      </div>
      <Card className="mt-5 p-5">
        <div className="flex items-center gap-2"><BarChart3 className="h-5 w-5 text-primary" /><h2 className="font-semibold text-ink">Pipeline distribution</h2></div>
        <div className="mt-4 space-y-3">
          {stages.map((stage) => {
            const count = leads.filter((lead) => lead.stage === stage).length;
            const width = leads.length ? `${(count / leads.length) * 100}%` : "0%";
            return (
              <div key={stage} className="grid grid-cols-[120px_1fr_32px] items-center gap-3 text-sm">
                <span className="text-secondary">{stage}</span>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-primary" style={{ width }} />
                </div>
                <span className="text-right font-medium text-ink">{count}</span>
              </div>
            );
          })}
        </div>
      </Card>
    </>
  );
}

function IntegrationsModule() {
  const integrations = [
    ["Gmail", "Email drafting, authorised threads and sending", "Google OAuth credentials and verified OAuth consent screen"],
    ["Google Calendar", "Availability, events and meeting invitations", "Calendar API enabled and calendar OAuth scopes approved"],
    ["Google Places", "Licensed business discovery and location data", "Places API key, billing and terms-compliant use"],
    ["OpenAI", "Optional alternative AI provider", "Server-side API key and provider configuration"],
    ["Google Gemini", "Business analysis, workspace assistance and content generation", "Server-side GOOGLE_GEMINI_API_KEY; signed-in workspace required"],
    ["Canva", "Authorised design asset integrations", "Canva Connect approval and OAuth application"],
    ["M-Pesa", "Kenya payment collection", "Daraja app credentials and callback URL"],
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {integrations.map(([name, description, requirement]) => (
        <Card key={name} className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold text-ink">{name}</h2>
              <p className="mt-1 text-sm leading-5 text-secondary">{description}</p>
            </div>
            <Status>Disconnected</Status>
          </div>
          <div className="mt-4 rounded-lg bg-slate-50 p-3">
            <p className="text-xs font-medium text-ink">Setup required</p>
            <p className="mt-1 text-xs leading-5 text-secondary">{requirement}</p>
          </div>
          <p className="mt-3 text-xs text-slate-400">No connection is simulated.</p>
        </Card>
      ))}
    </div>
  );
}

function BillingModule({
  data,
  updateData,
  onSaved,
}: {
  data: NonNullable<ReturnType<typeof useWorkspace>["data"]>;
  updateData: ReturnType<typeof useWorkspace>["updateData"];
  onSaved: () => void;
}) {
  const plans = [
    ["Starter", "KES 2,500 / month"],
    ["Growth", "KES 7,500 / month"],
    ["Professional", "KES 15,000 / month"],
  ];

  function choosePlan(plan: string) {
    updateData((current) => ({ ...current, settings: { ...current.settings, previewPlan: plan } }));
    onSaved();
  }

  return (
    <>
      <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        Non-billable plan preview. Choosing a plan only stores a local preference; no payment or subscription is created.
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map(([plan, price]) => (
          <Card key={plan} className="p-5">
            <h2 className="font-semibold text-ink">{plan}</h2>
            <p className="mt-3 text-xl font-semibold text-ink">{price}</p>
            <Button className="mt-5" variant={data.settings.previewPlan === plan ? "secondary" : "primary"} onClick={() => choosePlan(plan)}>
              {data.settings.previewPlan === plan ? "Preview selected" : "Preview this plan"}
            </Button>
          </Card>
        ))}
      </div>
    </>
  );
}

function SettingsModule({
  data,
  updateData,
  onSaved,
}: {
  data: NonNullable<ReturnType<typeof useWorkspace>["data"]>;
  updateData: ReturnType<typeof useWorkspace>["updateData"];
  onSaved: () => void;
}) {
  function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    updateData((current) => ({
      ...current,
      settings: {
        ...current.settings,
        workspaceName: String(formData.get("workspaceName") || ""),
        currency: String(formData.get("currency") || "KES"),
        timezone: String(formData.get("timezone") || "Africa/Nairobi"),
      },
    }));
    onSaved();
  }

  return (
    <Card className="max-w-2xl p-5">
      <h2 className="font-semibold text-ink">Workspace preferences</h2>
      <form onSubmit={saveSettings} className="mt-5 space-y-4">
        <label className="block text-sm font-medium text-ink">Workspace name
          <input name="workspaceName" defaultValue={data.settings.workspaceName} className={`mt-2 ${fieldClass}`} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-ink">Currency
            <select name="currency" defaultValue={data.settings.currency} className={`mt-2 ${fieldClass}`}><option>KES</option><option>USD</option><option>EUR</option></select>
          </label>
          <label className="block text-sm font-medium text-ink">Time zone
            <select name="timezone" defaultValue={data.settings.timezone} className={`mt-2 ${fieldClass}`}><option>Africa/Nairobi</option><option>UTC</option><option>Europe/London</option><option>America/New_York</option></select>
          </label>
        </div>
        <Button type="submit">Save preferences</Button>
      </form>
      <p className="mt-4 text-xs text-secondary">These preferences are saved to your workspace.</p>
    </Card>
  );
}

function AssistantModule({
  updateData,
  onSaved,
  mode,
}: {
  updateData: ReturnType<typeof useWorkspace>["updateData"];
  onSaved: () => void;
  mode: ReturnType<typeof useWorkspace>["mode"];
}) {
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [isAsking, setIsAsking] = useState(false);

  async function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = prompt.trim();
    if (!question) return;
    setError("");
    if (mode !== "connected") {
      setError("Sign in to a workspace to use the AI assistant.");
      return;
    }
    setIsAsking(true);
    let response: string;
    try {
      response = await requestAi("assistant", { question });
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Unable to get an AI response.",
      );
      return;
    } finally {
      setIsAsking(false);
    }

    setAnswer(response);
    updateData((current) => ({
      ...current,
      notifications: [makeLocalRecord(question, response, "Assistant response"), ...current.notifications],
    }));
    setPrompt("");
    onSaved();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
      <Card className="p-5">
        <div className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-ai-accent" /><h2 className="font-semibold text-ink">Ask Gemini about your workspace</h2></div>
        <div className="mt-5 min-h-44 rounded-lg bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ai-accent">Gemini response</p>
          <p className="mt-2 text-sm leading-6 text-ink">{answer || "Ask for a summary of leads, meetings, email drafts or campaigns."}</p>
        </div>
        <form onSubmit={ask} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="How many leads are in the pipeline?" className={fieldClass} />
          <Button type="submit" disabled={isAsking}>{isAsking ? "Asking…" : "Ask"}</Button>
        </form>
        {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
        <p className="mt-3 text-xs text-secondary">A limited workspace summary and your question are sent to Google Gemini.</p>
      </Card>
      <Card className="p-5">
        <h2 className="font-semibold text-ink">Suggested questions</h2>
        <div className="mt-3 space-y-2 text-sm text-secondary">
          <p>How many prospects do I have?</p>
          <p>Summarise my meetings</p>
          <p>How many email drafts are saved?</p>
          <p>Show my campaign drafts</p>
        </div>
        <p className="mt-5 text-xs leading-5 text-secondary">Gemini can answer workspace questions for signed-in accounts. It cannot perform actions on your behalf.</p>
      </Card>
    </div>
  );
}

function RecordItem({ record }: { record: { id: string; name: string; details: string; status: string; createdAt: string } }) {
  return (
    <article className="rounded-lg border border-border p-3">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-ink">{record.name}</p>
        <Status>{record.status}</Status>
      </div>
      <p className="mt-2 whitespace-pre-wrap break-words text-sm text-secondary">{record.details}</p>
      <p className="mt-2 text-xs text-slate-400">{new Date(record.createdAt).toLocaleString()}</p>
    </article>
  );
}
