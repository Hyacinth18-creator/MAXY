import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST() {
  let supabase;
  try {
    supabase = await createSupabaseServerClient();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Supabase is unavailable.";
    return NextResponse.json({ error: message, code: "SERVICE_UNAVAILABLE" }, { status: 503 });
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return NextResponse.json({ error: "Authentication required.", code: "UNAUTHENTICATED" }, { status: 401 });
  }

  const metadataName = userData.user.user_metadata?.workspace_name;
  const emailName = userData.user.email?.split("@")[0];
  const workspaceName =
    (typeof metadataName === "string" && metadataName.trim()) ||
    (emailName ? `${emailName}'s Workspace` : null);

  if (!workspaceName || workspaceName.length > 200) {
    return NextResponse.json({ error: "A workspace name between 1 and 200 characters is required.", code: "WORKSPACE_NAME_REQUIRED" }, { status: 400 });
  }

  const { data: organisationId, error } = await supabase.rpc(
    "ensure_personal_organisation",
    { requested_name: workspaceName },
  );

  if (error) {
    return NextResponse.json({ error: "Unable to set up your workspace.", code: "WORKSPACE_SETUP_FAILED" }, { status: 500 });
  }

  return NextResponse.json({ data: { organisationId } });
}
