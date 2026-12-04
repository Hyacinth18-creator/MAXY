import { NextResponse } from "next/server";
import { getWorkspaceContext } from "@/lib/api/workspace-context";
import { canManageBusinessData } from "@/lib/api/validation";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const context = await getWorkspaceContext();
  if ("error" in context) return context.error;
  if (!canManageBusinessData(context.role)) {
    return NextResponse.json({ error: "Customer profile approval permission required.", code: "FORBIDDEN" }, { status: 403 });
  }

  const { id } = await params;
  const { data, error } = await context.supabase
    .from("ideal_customer_profiles")
    .update({
      status: "approved",
      approved_by: context.user.id,
      approved_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("organisation_id", context.organisationId)
    .eq("status", "draft")
    .select("*")
    .maybeSingle();

  if (error) return NextResponse.json({ error: "Unable to approve customer profile.", code: "ICP_APPROVAL_FAILED" }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Draft customer profile not found.", code: "NOT_FOUND" }, { status: 404 });
  return NextResponse.json({ data });
}
