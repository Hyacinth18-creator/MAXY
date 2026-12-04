import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getWorkspaceContext() {
  let supabase;
  try {
    supabase = await createSupabaseServerClient();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Supabase is unavailable.";
    return {
      error: NextResponse.json({ error: message, code: "SERVICE_UNAVAILABLE" }, { status: 503 }),
    } as const;
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return {
      error: NextResponse.json({ error: "Authentication required.", code: "UNAUTHENTICATED" }, { status: 401 }),
    } as const;
  }

  const { data: membership, error: membershipError } = await supabase
    .from("organisation_members")
    .select("organisation_id, role")
    .eq("user_id", userData.user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (membershipError) {
    return {
      error: NextResponse.json({ error: "Unable to resolve workspace membership.", code: "WORKSPACE_LOOKUP_FAILED" }, { status: 500 }),
    } as const;
  }

  if (!membership) {
    return {
      error: NextResponse.json({ error: "No workspace is associated with this account.", code: "WORKSPACE_REQUIRED" }, { status: 403 }),
    } as const;
  }

  return {
    supabase,
    user: userData.user,
    organisationId: membership.organisation_id as string,
    role: membership.role as string,
  } as const;
}

export type WorkspaceContext = Exclude<
  Awaited<ReturnType<typeof getWorkspaceContext>>,
  { error: NextResponse }
>;
