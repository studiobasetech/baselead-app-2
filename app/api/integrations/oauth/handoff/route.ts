import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createOAuthHandoff } from "@/lib/integrations/google-oauth";

// Phone app: a 5-minute pass so Google sign-in can finish in the phone's browser
// without signing in to BaseLead again there.
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  return NextResponse.json({ token: createOAuthHandoff(user.id) }, { headers: { "Cache-Control": "no-store" } });
}
