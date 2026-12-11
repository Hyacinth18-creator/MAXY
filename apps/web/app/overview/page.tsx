"use client";

import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Status } from "@/components/ui/status";
import { useWorkspace } from "@/lib/workspace";
import { CalendarDays, Megaphone, Search, Sparkles, Users } from "lucide-react";

export default function OverviewPage() {
  const { data, ready, error, mode } = useWorkspace();
  const leads = data?.prospects.filter((prospect) => prospect.savedToCrm) ?? [];
  const metrics = [
    ["Prospects discovered", data?.prospects.length ?? 0, Search],
    ["Qualified leads", leads.filter((lead) => lead.stage === "Qualified").length, Users],
    ["Meetings recorded", data?.meetings.length ?? 0, CalendarDays],
    ["Customers won", leads.filter((lead) => lead.stage === "Won").length, Megaphone],
  ] as const;

  return (
    <AppShell>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-secondary">{data?.settings.workspaceName || "Workspace"}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">Growth overview</h1>
          <p className="mt-1 text-sm text-secondary">Your customer acquisition activity at a glance.</p>
        </div>
        <div className="flex items-center gap-3">
          <Status tone={mode === "connected" ? "neutral" : "warning"}>
            {mode === "connected" ? "Connected workspace" : mode === "preview" ? "Local preview" : "Sign-in required"}
          </Status>
          <a href="/discover" className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white">
            <Search className="h-4 w-4" />Discover customers
          </a>
        </div>
      </div>

      {error && <p role="alert" className="mb-5 text-sm text-danger">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(([label, value, Icon]) => (
          <Card key={label} className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-secondary">{label}</p>
              <Icon className="h-4 w-4 text-slate-400" />
            </div>
            <p className="mt-3 text-3xl font-semibold text-ink">{ready ? value : "—"}</p>
            <p className="mt-2 text-xs text-slate-400">Current workspace records</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(320px,.7fr)]">
        <Card className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-semibold text-ink">CRM pipeline</h2>
              <p className="mt-1 text-sm text-secondary">Lead counts by current stage</p>
            </div>
            <a href="/crm" className="text-sm font-medium text-primary">Open CRM</a>
          </div>
          <div className="mt-5 space-y-3">
            {["Discovered", "Qualified", "Contacted", "Interested", "Meeting booked", "Won"].map((stage) => {
              const count = leads.filter((lead) => lead.stage === stage).length;
              const percentage = leads.length ? (count / leads.length) * 100 : 0;
              return (
                <div key={stage} className="grid grid-cols-[120px_1fr_32px] items-center gap-3 text-sm">
                  <span className="text-secondary">{stage}</span>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${percentage}%` }} />
                  </div>
                  <span className="text-right font-medium text-ink">{count}</span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-ai-accent" />
            <h2 className="font-semibold text-ink">Suggested next step</h2>
          </div>
          <p className="mt-3 text-sm leading-6 text-secondary">
            Add your business profile and ideal customer criteria before searching for prospects.
          </p>
          <a href="/intelligence" className="mt-4 inline-flex text-sm font-medium text-primary">
            Open business intelligence
          </a>
        </Card>
      </div>

      <Card className="mt-6 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-ink">Recent prospects</h2>
          <a href="/discover" className="text-sm font-medium text-primary">View all</a>
        </div>
        <div className="mt-3 divide-y divide-border">
          {(data?.prospects ?? []).slice(0, 4).map((prospect) => (
            <div key={prospect.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-medium text-ink">{prospect.company}</p>
                <p className="mt-1 text-xs text-secondary">{prospect.industry} · {prospect.location}</p>
              </div>
              <Status>{prospect.stage}</Status>
            </div>
          ))}
        </div>
      </Card>
    </AppShell>
  );
}
