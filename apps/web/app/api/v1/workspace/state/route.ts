import { NextResponse } from "next/server";
import { getWorkspaceContext } from "@/lib/api/workspace-context";
import { readJsonObject } from "@/lib/api/validation";

const stateArrays = [
  "products",
  "services",
  "customerProfiles",
  "prospects",
  "drafts",
  "meetings",
  "campaigns",
  "content",
  "creative",
  "documents",
  "notifications",
] as const;
const stateKeys = new Set(["businessProfile", "settings", ...stateArrays]);
const maxStateBytes = 1_000_000;

function isWorkspaceState(value: unknown): value is Record<string, unknown> {
  const state = readJsonObject(value);
  if (!state || Object.keys(state).some((key) => !stateKeys.has(key))) return false;
  if (state.businessProfile !== null && readJsonObject(state.businessProfile) === null) return false;
  if (!readJsonObject(state.settings)) return false;
  if (
    Object.values(state.settings as Record<string, unknown>).some(
      (setting) => typeof setting !== "string",
    )
  ) {
    return false;
  }
  return stateArrays.every((key) => Array.isArray(state[key]));
}

export async function GET() {
  const context = await getWorkspaceContext();
  if ("error" in context) return context.error;

  const { data, error } = await context.supabase
    .from("workspace_state")
    .select("data")
    .eq("organisation_id", context.organisationId)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: "Unable to load workspace data.", code: "WORKSPACE_READ_FAILED" }, { status: 500 });
  }
  return NextResponse.json({ data: data?.data ?? null });
}

export async function PUT(request: Request) {
  const context = await getWorkspaceContext();
  if ("error" in context) return context.error;

  const bodyText = await request.text();
  if (new TextEncoder().encode(bodyText).byteLength > maxStateBytes) {
    return NextResponse.json({ error: "Workspace data exceeds the 1 MB limit.", code: "PAYLOAD_TOO_LARGE" }, { status: 413 });
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(bodyText);
  } catch {
    return NextResponse.json({ error: "Expected valid JSON.", code: "INVALID_BODY" }, { status: 400 });
  }

  const body = readJsonObject(parsedBody);
  if (!body || !isWorkspaceState(body.data)) {
    return NextResponse.json({ error: "Workspace data has an invalid shape.", code: "VALIDATION_ERROR" }, { status: 400 });
  }

  const { data, error } = await context.supabase
    .from("workspace_state")
    .upsert(
      {
        organisation_id: context.organisationId,
        data: body.data,
      },
      { onConflict: "organisation_id" },
    )
    .select("data, updated_at")
    .single();

  if (error) {
    return NextResponse.json({ error: "Unable to save workspace data.", code: "WORKSPACE_WRITE_FAILED" }, { status: 500 });
  }
  return NextResponse.json({ data: data.data, updatedAt: data.updated_at });
}
