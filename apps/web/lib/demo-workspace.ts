"use client";

import { useCallback, useEffect, useState } from "react";

export type LeadStage =
  | "Discovered"
  | "Qualified"
  | "Contacted"
  | "Interested"
  | "Meeting booked"
  | "Proposal sent"
  | "Won"
  | "Lost";

export type Prospect = {
  id: string;
  company: string;
  industry: string;
  location: string;
  website: string;
  description: string;
  score: number | null;
  source: string;
  stage: LeadStage;
  notes: string;
  savedToCrm: boolean;
};

export type LocalRecord = {
  id: string;
  name: string;
  details: string;
  status: string;
  createdAt: string;
};

export type DemoWorkspaceData = {
  businessProfile: LocalRecord | null;
  products: LocalRecord[];
  services: LocalRecord[];
  customerProfiles: LocalRecord[];
  prospects: Prospect[];
  drafts: LocalRecord[];
  meetings: LocalRecord[];
  campaigns: LocalRecord[];
  content: LocalRecord[];
  creative: LocalRecord[];
  documents: LocalRecord[];
  notifications: LocalRecord[];
  settings: Record<string, string>;
};

const initialDemoData: DemoWorkspaceData = {
  businessProfile: null,
  products: [],
  services: [],
  customerProfiles: [],
  prospects: [
    {
      id: "sample-prospect-1",
      company: "Acacia Demo Hotels",
      industry: "Hospitality",
      location: "Nairobi, Kenya",
      website: "https://example.com",
      description: "Illustrative hotel group record for exploring discovery and CRM workflows.",
      score: 86,
      source: "Clearly labelled sample data",
      stage: "Discovered",
      notes: "",
      savedToCrm: true,
    },
    {
      id: "sample-prospect-2",
      company: "Nairobi Sample Logistics",
      industry: "Logistics",
      location: "Nairobi, Kenya",
      website: "https://example.org",
      description: "Illustrative logistics company record; not a sourced or verified prospect.",
      score: 72,
      source: "Clearly labelled sample data",
      stage: "Qualified",
      notes: "",
      savedToCrm: true,
    },
    {
      id: "sample-prospect-3",
      company: "Savannah Demo Foods",
      industry: "Food & Beverage",
      location: "Mombasa, Kenya",
      website: "https://example.net",
      description: "Illustrative food business record for testing the local demo workspace.",
      score: 64,
      source: "Clearly labelled sample data",
      stage: "Contacted",
      notes: "",
      savedToCrm: true,
    },
  ],
  drafts: [],
  meetings: [],
  campaigns: [],
  content: [],
  creative: [],
  documents: [],
  notifications: [],
  settings: { workspaceName: "Demo Workspace", currency: "KES", timezone: "Africa/Nairobi" },
};

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `demo-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function makeLocalRecord(name: string, details: string, status = "Draft"): LocalRecord {
  return { id: createId(), name, details, status, createdAt: new Date().toISOString() };
}

export function useDemoWorkspace() {
  const [data, setData] = useState<DemoWorkspaceData | null>(null);

  useEffect(() => {
    let account = "preview";
    try {
      const sessionText = localStorage.getItem("aigrowth-demo-session");
      if (sessionText) {
        const session = JSON.parse(sessionText) as { email?: string };
        account = session.email || account;
      }
      const key = `aigrowth-demo-data:${account}`;
      const stored = localStorage.getItem(key);
      if (stored) {
        setData({ ...initialDemoData, ...(JSON.parse(stored) as Partial<DemoWorkspaceData>) });
      } else {
        setData(initialDemoData);
        localStorage.setItem(key, JSON.stringify(initialDemoData));
      }
    } catch {
      setData(initialDemoData);
    }
  }, []);

  const updateData = useCallback((updater: (current: DemoWorkspaceData) => DemoWorkspaceData) => {
    setData((current) => {
      if (!current) return current;
      const next = updater(current);
      let account = "preview";
      try {
        const sessionText = localStorage.getItem("aigrowth-demo-session");
        if (sessionText) {
          const session = JSON.parse(sessionText) as { email?: string };
          account = session.email || account;
        }
        localStorage.setItem(`aigrowth-demo-data:${account}`, JSON.stringify(next));
      } catch {
        // Keep the in-memory session usable when browser storage is unavailable.
      }
      return next;
    });
  }, []);

  return { data, updateData, ready: data !== null };
}
