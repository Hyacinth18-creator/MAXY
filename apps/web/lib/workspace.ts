"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isLocalPreviewEnabled } from "@/lib/local-preview";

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

export type WorkspaceData = {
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

const initialWorkspaceData: WorkspaceData = {
  businessProfile: null,
  products: [],
  services: [],
  customerProfiles: [],
  prospects: [],
  drafts: [],
  meetings: [],
  campaigns: [],
  content: [],
  creative: [],
  documents: [],
  notifications: [],
  settings: { workspaceName: "My Workspace", currency: "KES", timezone: "Africa/Nairobi" },
};
const localPreviewStorageKey = "maxy-local-preview-data";

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `record-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function makeLocalRecord(name: string, details: string, status = "Draft"): LocalRecord {
  return { id: createId(), name, details, status, createdAt: new Date().toISOString() };
}

function clearLegacyBrowserData() {
  localStorage.removeItem("aigrowth-demo-session");
  for (let index = localStorage.length - 1; index >= 0; index -= 1) {
    const key = localStorage.key(index);
    if (key?.startsWith("aigrowth-demo-data:")) {
      localStorage.removeItem(key);
    }
  }
}

export function useWorkspace() {
  const [data, setData] = useState<WorkspaceData | null>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<"loading" | "connected" | "preview" | "unavailable">("loading");
  const [error, setError] = useState("");
  const lastSaved = useRef("");
  const saveVersion = useRef(0);

  useEffect(() => {
    let cancelled = false;

    async function loadWorkspace() {
      try {
        if (isLocalPreviewEnabled()) {
          const stored = localStorage.getItem(localPreviewStorageKey);
          const loaded = stored
            ? { ...initialWorkspaceData, ...(JSON.parse(stored) as Partial<WorkspaceData>) }
            : initialWorkspaceData;
          if (cancelled) return;
          lastSaved.current = JSON.stringify(loaded);
          setMode("preview");
          setData(loaded);
          setReady(true);
          setError("");
          return;
        }

        clearLegacyBrowserData();
        const response = await fetch("/api/v1/workspace/state", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || "Unable to load your workspace.");
        }
        const loaded = result.data
          ? { ...initialWorkspaceData, ...(result.data as Partial<WorkspaceData>) }
          : initialWorkspaceData;
        if (cancelled) return;
        lastSaved.current = JSON.stringify(loaded);
        setMode("connected");
        setData(loaded);
        setReady(true);
        setError("");
      } catch (loadError) {
        if (cancelled) return;
        setMode("unavailable");
        setData(initialWorkspaceData);
        setReady(true);
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load workspace data.",
        );
      }
    }

    void loadWorkspace();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready || (mode !== "connected" && mode !== "preview") || !data) return;
    const serialized = JSON.stringify(data);
    if (serialized === lastSaved.current) return;

    if (mode === "preview") {
      try {
        localStorage.setItem(localPreviewStorageKey, serialized);
        lastSaved.current = serialized;
        setError("");
      } catch (saveError) {
        setError(
          saveError instanceof Error
            ? saveError.message
            : "Unable to save local preview data.",
        );
      }
      return;
    }

    const version = ++saveVersion.current;
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/v1/workspace/state", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data }),
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || "Unable to save workspace data.");
        }
        if (version === saveVersion.current) {
          lastSaved.current = serialized;
          setError("");
        }
      } catch (saveError) {
        if (version === saveVersion.current) {
          setError(
            saveError instanceof Error
              ? saveError.message
              : "Unable to save workspace data.",
          );
        }
      }
    }, 400);

    return () => window.clearTimeout(timer);
  }, [data, mode, ready]);

  const updateData = useCallback((updater: (current: WorkspaceData) => WorkspaceData) => {
    setData((current) => {
      if (!current) return current;
      return updater(current);
    });
  }, []);

  return { data, updateData, ready, error, mode };
}
