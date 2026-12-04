import { NextResponse } from "next/server";
import { getWorkspaceContext } from "@/lib/api/workspace-context";
import { canManageBusinessData, readJsonObject, readOptionalText, readRequiredText } from "@/lib/api/validation";

const textArrays = ["features", "customer_benefits", "target_industries", "geographic_availability", "competitive_advantages"] as const;

function readStringArray(body: Record<string, unknown>, key: (typeof textArrays)[number]) {
  if (!(key in body)) return undefined;
  const value = body[key];
  if (!Array.isArray(value) || value.length > 100 || value.some((entry) => typeof entry !== "string" || entry.length > 200)) {
    return null;
  }
  return value.map((entry) => entry.trim()).filter(Boolean);
}

export async function GET() {
  const context = await getWorkspaceContext();
  if ("error" in context) return context.error;

  const { data, error } = await context.supabase
    .from("products")
    .select("*")
    .eq("organisation_id", context.organisationId)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: "Unable to load products.", code: "PRODUCT_READ_FAILED" }, { status: 500 });
  return NextResponse.json({ data });
}

export async function POST(request: Request) {
  const context = await getWorkspaceContext();
  if ("error" in context) return context.error;
  if (!canManageBusinessData(context.role)) {
    return NextResponse.json({ error: "Business offering management permission required.", code: "FORBIDDEN" }, { status: 403 });
  }

  const body = readJsonObject(await request.json().catch(() => null));
  if (!body) return NextResponse.json({ error: "Expected a JSON object.", code: "INVALID_BODY" }, { status: 400 });
  const name = readRequiredText(body, "name", 200);
  if (!name) return NextResponse.json({ error: "Product name is required.", code: "VALIDATION_ERROR" }, { status: 400 });

  const optionalFields: Record<string, string | null> = {};
  for (const field of ["category", "description", "value_proposition", "pricing_range", "target_customer_type"]) {
    const value = readOptionalText(body, field);
    if (value === undefined) return NextResponse.json({ error: `Invalid ${field}.`, code: "VALIDATION_ERROR" }, { status: 400 });
    if (value !== undefined) optionalFields[field] = value;
  }
  const arrays: Record<string, string[]> = {};
  for (const field of textArrays) {
    const value = readStringArray(body, field);
    if (value === null) return NextResponse.json({ error: `Invalid ${field}; expected up to 100 text values.`, code: "VALIDATION_ERROR" }, { status: 400 });
    if (value !== undefined) arrays[field] = value;
  }

  const { data, error } = await context.supabase
    .from("products")
    .insert({
      organisation_id: context.organisationId,
      created_by: context.user.id,
      name,
      ...optionalFields,
      ...arrays,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: "Unable to create product.", code: "PRODUCT_WRITE_FAILED" }, { status: 500 });
  return NextResponse.json({ data }, { status: 201 });
}
