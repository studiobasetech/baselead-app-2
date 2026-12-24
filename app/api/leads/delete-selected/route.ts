import { NextResponse } from "next/server";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, hasAdminClient } from "@/lib/supabase/admin";
import { getWorkspaceAccess } from "@/lib/workspace";

/*
 * Permanently deletes the selected leads (and what hangs off them).
 * Third confirmation step: the user's password (or, for Google/Apple accounts
 * without a password, their account email). Owners can delete any lead of the
 * workspace; team members only the leads they added.
 * Body: { ids: string[], confirm: "DELETE", password?: string, email?: string }
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    ids?: unknown;
    confirm?: string;
    password?: string;
    email?: string;
  };

  const ids = Array.isArray(body.ids)
    ? [...new Set(body.ids.filter((id): id is string => typeof id === "string" && /^[0-9a-f-]{36}$/i.test(id)))]
    : [];
  if (!ids.length) return NextResponse.json({ error: "No leads selected." }, { status: 400 });
  if (ids.length > 5000) return NextResponse.json({ error: "Too many leads at once." }, { status: 400 });
  if (body.confirm !== "DELETE") return NextResponse.json({ error: "Confirmation required." }, { status: 400 });

  const supabase = await createClient();
  const access = await getWorkspaceAccess(supabase);
  if (!access) return NextResponse.json({ error: "Please sign in." }, { status: 401 });

  const user = access.user;
  const providers = ((user.app_metadata?.providers as string[] | undefined) ?? [user.app_metadata?.provider as string]).filter(Boolean);
  const hasPassword = providers.includes("email");

  // Step 3: prove it's really the account owner.
  if (hasPassword) {
    if (!body.password || !user.email) {
      return NextResponse.json({ error: "Enter your password to confirm." }, { status: 400 });
    }
    const checker = createPlainClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    );
    const { error } = await checker.auth.signInWithPassword({ email: user.email, password: body.password });
    if (error) return NextResponse.json({ error: "That password is not correct." }, { status: 401 });
    // Close only this check's own session (scope "local"). The default would sign the
    // user out on every device, which is what logged people out after deleting.
    await checker.auth.signOut({ scope: "local" }).catch(() => undefined);
  } else if ((body.email ?? "").trim().toLowerCase() !== (user.email ?? "").toLowerCase()) {
    return NextResponse.json({ error: "Type your account email exactly to confirm." }, { status: 401 });
  }

  const db = hasAdminClient() ? createAdminClient() : supabase;

  // Only leads of this workspace; team members only their own.
  let query = db.from("leads").select("id").in("id", ids).eq("company_id", access.company.id);
  if (!access.isOwner) query = query.eq("user_id", user.id);
  const { data: rows, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const allowed = (rows ?? []).map((row) => row.id as string);
  if (!allowed.length) {
    return NextResponse.json({ error: "You can only delete leads you added." }, { status: 403 });
  }

  const quiet = async (promise: PromiseLike<{ error: unknown }>) => {
    try {
      await promise;
    } catch {
      // optional tables may not exist
    }
  };

  for (let i = 0; i < allowed.length; i += 200) {
    const chunk = allowed.slice(i, i + 200);
    await quiet(db.from("search_leads").delete().in("lead_id", chunk));
    await quiet(db.from("outreach").delete().in("lead_id", chunk));
    await quiet(db.from("lead_activities").delete().in("lead_id", chunk));
    await quiet(db.from("lead_contacts").delete().in("lead_id", chunk));
    await quiet(db.from("sequence_enrollments").delete().in("lead_id", chunk));
    await quiet(db.from("tasks").delete().in("lead_id", chunk));
    await quiet(db.from("calendar_events").delete().in("lead_id", chunk));
    await quiet(db.from("calls").update({ lead_id: null }).in("lead_id", chunk));
    await quiet(db.from("proposals").update({ lead_id: null }).in("lead_id", chunk));
    const { error: deleteError } = await db.from("leads").delete().in("id", chunk);
    if (deleteError) return NextResponse.json({ error: deleteError.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, deleted: allowed.length, skipped: ids.length - allowed.length });
}
