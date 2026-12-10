import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next");
  const destination = next === "/reset-password" ? next : "/overview";

  if (!code) {
    return NextResponse.redirect(new URL("/login?authError=confirmation", url.origin));
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return NextResponse.redirect(new URL("/login?authError=confirmation", url.origin));
  }

  const metadataName =
    typeof data.user.user_metadata?.workspace_name === "string"
      ? data.user.user_metadata.workspace_name
      : null;
  const fallbackName = data.user.email?.split("@")[0]
    ? `${data.user.email.split("@")[0]}'s Workspace`
    : null;
  const { error: workspaceError } = await supabase.rpc(
    "ensure_personal_organisation",
    { requested_name: metadataName || fallbackName },
  );

  if (workspaceError) {
    return NextResponse.redirect(new URL("/login?authError=workspace", url.origin));
  }

  return NextResponse.redirect(new URL(destination, url.origin));
}
