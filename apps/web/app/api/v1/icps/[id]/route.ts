import { NextResponse } from "next/server";
import { getWorkspaceContext } from "@/lib/api/workspace-context";
import { canManageBusinessData, readJsonObject, readOptionalText, readRequiredText } from "@/lib/api/validation";

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteParams) {
  const context = await getWorkspaceContext();
  if ("error" in context) return context.error;
  if (!canManageBusinessData(context.role)) {
    return NextResponse.json({ error: "Customer profile management permission required.", code: "FORBIDDEN" }, { status: 403 });
  }

  const { id } = await params;
  const body = readJsonObject(await request.json().catch(() => null));
  if (!body) return NextResponse.json({ error: "Expected a JSON object.", code: "INVALID_BODY" }, { status: 400 });

  const updates: Record<string, unknown> = {};
  if ("name" in body) {
    const name = readRequiredText(body, "name", 200);
    if (!name) return NextResponse.json({ error: "Profile name cannot be empty.", code: "VALIDATION_ERROR" }, { status: 400 });
    updates.name = name;
  }
  for (const field of ["description", "company_size"]) {
    const value = readOptionalText(body, field);
    if (value === undefined) return NextResponse.json({ error: `Invalid ${field}.`, code: "VALIDATION_ERROR" }, { status: 400 });
    if (value !== undefined) updates[field] = value;
  }
  const allowedLists = [
    "countries", "regions", "counties", "cities", "industries", "business_types",
    "decision_maker_roles", "keywords", "excluded_industries", "excluded_locations",
    "excluded_companies",
  ];
  for (const field of allowedLists) {
    if (!(field in body)) continue;
    const value = body[field];
    if (!Array.isArray(value) || value.length > 100 || value.some((entry) => typeof entry !== "string" || entry.length > 200)) {
      return NextResponse.json({ error: `Invalid ${field}.`, code: "VALIDATION_ERROR" }, { status: 400 });
    }
    updates[field] = value.map((entry: string) => entry.trim()).filter(Boolean);
  }
  if ("qualification_conditions" in body) {
    const value = body.qualification_conditions;
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return NextResponse.json({ error: "qualification_conditions must be an object.", code: "VALIDATION_ERROR" }, { status: 400 });
    }
    updates.qualification_conditions = value;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No editable fields were provided.", code: "VALIDATION_ERROR" }, { status: 400 });
  }

  const { data, error } = await context.supabase
    .from("ideal_customer_profiles")
    .update(updates)
    .eq("id", id)
    .eq("organisation_id", context.organisationId)
    .select("*")
    .maybeSingle();

  if (error) return NextResponse.json({ error: "Unable to update customer profile.", code: "ICP_WRITE_FAILED" }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Customer profile not found.", code: "NOT_FOUND" }, { status: 404 });
  return NextResponse.json({ data });
}
