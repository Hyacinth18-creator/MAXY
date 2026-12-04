import { NextResponse } from "next/server";
import { getWorkspaceContext } from "@/lib/api/workspace-context";
import { canManageBusinessData, readJsonObject, readOptionalText, readRequiredText } from "@/lib/api/validation";

const listFields = [
  "countries",
  "regions",
  "counties",
  "cities",
  "industries",
  "business_types",
  "decision_maker_roles",
  "keywords",
  "excluded_industries",
  "excluded_locations",
  "excluded_companies",
] as const;

function readTextList(body: Record<string, unknown>, key: (typeof listFields)[number]) {
  if (!(key in body)) return undefined;
  const value = body[key];
  if (!Array.isArray(value) || value.length > 100 || value.some((entry) => typeof entry !== "string" || entry.length > 200)) return null;
  return value.map((entry) => entry.trim()).filter(Boolean);
}

export async function GET() {
  const context = await getWorkspaceContext();
  if ("error" in context) return context.error;

  const { data, error } = await context.supabase
    .from("ideal_customer_profiles")
    .select("*")
    .eq("organisation_id", context.organisationId)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: "Unable to load customer profiles.", code: "ICP_READ_FAILED" }, { status: 500 });
  return NextResponse.json({ data });
}

export async function POST(request: Request) {
  const context = await getWorkspaceContext();
  if ("error" in context) return context.error;
  if (!canManageBusinessData(context.role)) {
    return NextResponse.json({ error: "Customer profile management permission required.", code: "FORBIDDEN" }, { status: 403 });
  }

  const body = readJsonObject(await request.json().catch(() => null));
  if (!body) return NextResponse.json({ error: "Expected a JSON object.", code: "INVALID_BODY" }, { status: 400 });
  const name = readRequiredText(body, "name", 200);
  if (!name) return NextResponse.json({ error: "Customer profile name is required.", code: "VALIDATION_ERROR" }, { status: 400 });

  const optionalFields: Record<string, string | null> = {};
  for (const field of ["description", "company_size"]) {
    const value = readOptionalText(body, field);
    if (value === undefined) return NextResponse.json({ error: `Invalid ${field}.`, code: "VALIDATION_ERROR" }, { status: 400 });
    if (value !== undefined) optionalFields[field] = value;
  }

  const lists: Record<string, string[]> = {};
  for (const field of listFields) {
    const value = readTextList(body, field);
    if (value === null) return NextResponse.json({ error: `Invalid ${field}; expected up to 100 text values.`, code: "VALIDATION_ERROR" }, { status: 400 });
    if (value !== undefined) lists[field] = value;
  }

  const conditions = body.qualification_conditions;
  if (conditions !== undefined && (!conditions || typeof conditions !== "object" || Array.isArray(conditions))) {
    return NextResponse.json({ error: "qualification_conditions must be an object.", code: "VALIDATION_ERROR" }, { status: 400 });
  }

  const { data, error } = await context.supabase
    .from("ideal_customer_profiles")
    .insert({
      organisation_id: context.organisationId,
      created_by: context.user.id,
      name,
      ...optionalFields,
      ...lists,
      ...(conditions !== undefined && { qualification_conditions: conditions }),
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: "Unable to create customer profile.", code: "ICP_WRITE_FAILED" }, { status: 500 });
  return NextResponse.json({ data }, { status: 201 });
}
