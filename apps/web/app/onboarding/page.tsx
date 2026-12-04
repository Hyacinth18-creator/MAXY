"use client";

import { FormEvent, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { makeLocalRecord, useDemoWorkspace } from "@/lib/demo-workspace";

export default function OnboardingPage() {
  const { ready, updateData } = useDemoWorkspace();
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    setIsSaving(true);
    const formData = new FormData(event.currentTarget);
    const payload = {
      name: formData.get("name"),
      website_url: formData.get("website"),
      industry: formData.get("industry"),
      location: formData.get("location"),
      products_services: formData.get("services"),
      target_categories: formData.get("targets"),
    };

    try {
      const sessionText = localStorage.getItem("aigrowth-demo-session");
      const session = sessionText ? (JSON.parse(sessionText) as { isDemo?: boolean }) : null;
      if (session?.isDemo) {
        if (!ready) {
          setError("Demo workspace is still loading. Try saving again in a moment.");
          setIsSaving(false);
          return;
        }
        updateData((current) => ({
          ...current,
          businessProfile: makeLocalRecord(
            String(payload.name || ""),
            JSON.stringify(payload),
            "Demo profile",
          ),
        }));
        setMessage("Business profile saved in this browser’s demo workspace.");
        setIsSaving(false);
        return;
      }
    } catch {
      setError("Unable to read the current workspace session.");
      setIsSaving(false);
      return;
    }

    try {
      const response = await fetch("/api/v1/businesses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "Unable to save the business profile.");
        return;
      }
      setMessage("Business profile saved.");
    } catch {
      setError("Could not reach the business profile service. Check your connection and try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl rounded-card border border-border bg-white p-6 shadow-card">
        <h1 className="text-2xl font-semibold text-navy">Business onboarding</h1>
        <form className="mt-6 grid gap-5 md:grid-cols-2" onSubmit={submit}>
          <label className="text-sm font-medium text-slate-700">
            Business name
            <input name="name" required className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Website URL
            <input name="website" type="url" required className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Industry
            <input name="industry" required className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Business location
            <input name="location" required className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-slate-700 md:col-span-2">
            Products and services
            <textarea name="services" required rows={4} className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-slate-700 md:col-span-2">
            Target customer categories
            <textarea name="targets" rows={3} className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2" />
          </label>
          <button disabled={isSaving} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-60 md:col-span-2" type="submit">
            {isSaving ? "Saving…" : "Save business profile"}
          </button>
        </form>
        {message && <p role="status" className="mt-4 text-sm text-success">{message}</p>}
        {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}
      </div>
    </AppShell>
  );
}
