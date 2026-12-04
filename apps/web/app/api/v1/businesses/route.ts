import { NextResponse } from "next/server";
import { getWorkspaceContext } from "@/lib/api/workspace-context";
import { canManageBusinessData, readJsonObject, readOptionalText, readRequiredText } from "@/lib/api/validation";

export async function GET() {
  const context = await getWorkspaceContext();
  if ("error" in context) return context.error;

  const { data, error } = await context.supabase
    .from("business_profiles")
    .select("*")
    .eq("organisation_id", context.organisationId)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: "Unable to load business profile.", code: "BUSINESS_READ_FAILED" }, { status: 500 });
  }
  return NextResponse.json({ data });
}

export async function POST(request: Request) {
  const context = await getWorkspaceContext();
  if ("error" in context) return context.error;
  if (!canManageBusinessData(context.role)) {
    return NextResponse.json({ error: "Business profile management permission required.", code: "FORBIDDEN" }, { status: 403 });
  }

  const body = readJsonObject(await request.json().catch(() => null));
  if (!body) return NextResponse.json({ error: "Expected a JSON object.", code: "INVALID_BODY" }, { status: 400 });

  const name = readRequiredText(body, "name", 200);
  if (!name) return NextResponse.json({ error: "Business name is required and must be 200 characters or fewer.", code: "VALIDATION_ERROR" }, { status: 400 });

  const websiteUrl = readOptionalText(body, "website_url", 2048);
  if (websiteUrl === undefined) return NextResponse.json({ error: "Website URL must be a string no longer than 2048 characters.", code: "VALIDATION_ERROR" }, { status: 400 });
  if (websiteUrl) {
    try {
      const parsed = new URL(websiteUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error("unsupported protocol");
    } catch {
      return NextResponse.json({ error: "Website URL must be a valid HTTP or HTTPS URL.", code: "VALIDATION_ERROR" }, { status: 400 });
    }
  }

  const fields = ["industry", "location", "description", "products_services", "target_categories"] as const;
  const optionalFields: Record<string, string | null> = {};
  for (const field of fields) {
    const value = readOptionalText(body, field);
    if (value === undefined) return NextResponse.json({ error: `Invalid ${field}.`, code: "VALIDATION_ERROR" }, { status: 400 });
    if (value !== undefined) optionalFields[field] = value;
  }

  const { data, error } = await context.supabase
    .from("business_profiles")
    .upsert(
      {
        organisation_id: context.organisationId,
        name,
        ...(websiteUrl !== undefined && { website_url: websiteUrl }),
        ...optionalFields,
      },
      { onConflict: "organisation_id" },
    )
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: "Unable to save business profile.", code: "BUSINESS_WRITE_FAILED" }, { status: 500 });
  }
  return NextResponse.json({ data }, { status: 200 });
}
