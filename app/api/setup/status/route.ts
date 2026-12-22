import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, hasAdminClient } from "@/lib/supabase/admin";
import { isTelnyxConfigured } from "@/lib/phone/telnyx";
import { getWorkspaceAccess } from "@/lib/workspace";
import { isPlatformAdmin } from "@/lib/platform-admin";

/*
 * Launch checklist: tells the user exactly what is configured and what is
 * missing. Never returns secret values — only true/false and error text.
 */

type Check = {
  id: string;
  group: "Required" | "Recommended" | "Optional";
  title: string;
  ok: boolean;
  detail: string;
  action?: { label: string; href: string };
};

const NEW_TABLES = [
  "tasks",
  "lead_activities",
  "calendar_events",
  "sequences",
  "booking_pages",
  "proposals",
  "lead_contacts",
];

const env = (...names: string[]) => names.some((name) => Boolean(process.env[name]?.trim()));

export async function GET() {
  const supabase = await createClient();
  const access = await getWorkspaceAccess(supabase);

  if (!access) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  if (!isPlatformAdmin(access.user.email)) {
    return NextResponse.json({ error: "Only the BaseLead owner can see the launch checklist." }, { status: 403 });
  }

  const checks: Check[] = [];

  /* ---------- Database ---------- */
  const tableErrors: string[] = [];
  for (const table of NEW_TABLES) {
    const { error } = await supabase.from(table).select("id", { head: true, count: "exact" }).limit(1);
    if (error) tableErrors.push(`${table}: ${error.message}`);
  }

  {
    const { error } = await supabase.from("leads").select("do_not_contact", { head: true, count: "exact" }).limit(1);
    if (error) tableErrors.push(`leads.do_not_contact: run supabase/UPDATE_2_RUN_THIS.sql (${error.message})`);
  }

  const permissionProblem = tableErrors.some((message) => /permission denied/i.test(message));

  checks.push({
    id: "database",
    group: "Required",
    title: "Database tables",
    ok: tableErrors.length === 0,
    detail: tableErrors.length
      ? permissionProblem
        ? "The tables exist but Supabase is blocking the app. Run supabase/FIX_PERMISSIONS.sql in Supabase → SQL Editor."
        : tableErrors.every((message) => message.startsWith("leads.do_not_contact"))
          ? "One small update is missing: run supabase/UPDATE_2_RUN_THIS.sql in Supabase → SQL Editor (adds unsubscribe support)."
          : `Run supabase/RUN_THIS_IN_SUPABASE.sql in Supabase → SQL Editor. (${tableErrors[0]})`
      : "Tasks, timeline, sequences, bookings, proposals and contacts are ready.",
  });

  /* ---------- Server key ---------- */
  let adminOk = false;
  let adminError = "";
  if (hasAdminClient()) {
    const { error } = await createAdminClient()
      .from("company_profiles")
      .select("id", { head: true, count: "exact" })
      .limit(1);
    adminOk = !error;
    adminError = error?.message ?? "";
  }

  checks.push({
    id: "service-key",
    group: "Required",
    title: "Supabase server key",
    ok: adminOk,
    detail: adminOk
      ? "Automation, notifications, bookings, proposals and calls can run on the server."
      : hasAdminClient()
        ? /permission denied/i.test(adminError)
          ? "The key is correct, but Supabase hasn't given it access to your tables. Run supabase/UPDATE_5_RUN_THIS.sql in Supabase → SQL Editor."
          : `The key was rejected: ${adminError}. Copy the secret key again from Supabase → Project Settings → API Keys and update it in Vercel.`
        : "Add SUPABASE_SERVICE_ROLE_KEY (Supabase → Project Settings → API Keys → secret key) in Vercel → Environment Variables, then redeploy.",
  });

  /* ---------- Lead source ---------- */
  checks.push({
    id: "google-places",
    group: "Recommended",
    title: "Google Places API (richer lead data)",
    ok: env("GOOGLE_PLACES_API_KEY"),
    detail: env("GOOGLE_PLACES_API_KEY")
      ? "Lead Discovery searches real businesses on Google Maps (ratings, reviews, more phones and websites)."
      : "Lead Discovery already works with free OpenStreetMap data. Add a Google Places key later (needs billing on Google Cloud) for ratings, reviews and more complete contact info.",
    action: { label: "Open Google Cloud", href: "https://console.cloud.google.com/apis/library/places.googleapis.com" },
  });

  /* ---------- Google sign-in for Gmail/Calendar ---------- */
  const googleOAuth = env("GOOGLE_CLIENT_ID") && env("GOOGLE_CLIENT_SECRET");
  checks.push({
    id: "google-oauth",
    group: "Required",
    title: "Google connection (Gmail & Calendar)",
    ok: googleOAuth,
    detail: googleOAuth
      ? "Your team can connect Gmail and Google Calendar."
      : `Google Cloud Console → APIs & Services → enable Gmail API and Google Calendar API → Credentials → OAuth client ID (Web application). Authorized redirect URI: ${(process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "")}/api/integrations/oauth/google/callback — then set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.`,
    action: { label: "Open Google Cloud", href: "https://console.cloud.google.com/apis/credentials" },
  });

  /* ---------- This user's connections ---------- */
  const { data: creds } = await supabase
    .from("integration_credentials")
    .select("provider")
    .eq("user_id", access.user.id);
  const providers = new Set((creds ?? []).map((row) => row.provider as string));
  const { data: emailAccount } = await supabase.from("email_accounts").select("email").eq("user_id", access.user.id).limit(1).maybeSingle();
  if (emailAccount) providers.add("email-account");

  checks.push({
    id: "gmail",
    group: "Required",
    title: "Your email connected",
    ok: providers.has("gmail") || providers.has("email-account"),
    detail: providers.has("email-account")
      ? `Emails go out from ${emailAccount?.email} and replies are detected automatically.`
      : providers.has("gmail")
        ? "Emails go out from your Gmail and replies are detected automatically."
        : "Connect Gmail or any other email account (IMAP/SMTP) so you can email leads and detect replies.",
    action: { label: "Go to Integrations", href: "/integrations" },
  });

  checks.push({
    id: "calendar",
    group: "Recommended",
    title: "Your Google Calendar connected",
    ok: providers.has("google-calendar") || providers.has("google_calendar"),
    detail: "Lets leads book real free slots and creates Google Meet links automatically.",
    action: { label: "Go to Integrations", href: "/integrations" },
  });

  /* ---------- Reply detection ---------- */
  const replyTracking = env("INBOUND_REPLY_DOMAIN") && env("INBOUND_EMAIL_SECRET");
  checks.push({
    id: "reply-tracking",
    group: "Recommended",
    title: "Automatic reply detection",
    ok: replyTracking || process.env.GMAIL_INBOX_READ === "true",
    detail: replyTracking
      ? "Replies are detected through your reply-tracking address (no inbox access needed)."
      : process.env.GMAIL_INBOX_READ === "true"
        ? "Replies are detected by scanning Gmail (restricted scope — needs Google's paid security review before public launch)."
        : "Free with Cloudflare Email Routing: set INBOUND_REPLY_DOMAIN and deploy cloudflare/reply-worker.js (SETUP-BASELEAD.md section 15). Until then, mark replies manually in Outreach.",
  });

  /* ---------- Booking link ---------- */
  const { data: booking } = await supabase
    .from("booking_pages")
    .select("slug")
    .eq("user_id", access.user.id)
    .maybeSingle();

  checks.push({
    id: "booking",
    group: "Recommended",
    title: "Your booking link",
    ok: Boolean(booking?.slug),
    detail: booking?.slug
      ? `Leads can book you at /book/${booking.slug}.`
      : "Create your booking link on the Today, Calls or Outreach page so the {{booking_link}} token works in emails.",
    action: { label: "Open Today", href: "/today" },
  });

  /* ---------- AI ---------- */
  checks.push({
    id: "ai",
    group: "Recommended",
    title: "AI writing & lead analysis",
    ok: env("ANTHROPIC_API_KEY") || env("GEMINI_API_KEY"),
    detail: env("ANTHROPIC_API_KEY")
      ? "AI (Claude) writes outreach and analyzes leads."
      : env("GEMINI_API_KEY")
        ? "AI (Gemini) writes outreach and analyzes leads."
        : "Add GEMINI_API_KEY (free, aistudio.google.com) or ANTHROPIC_API_KEY. Without it, emails use templates and scoring uses rules.",
    action: { label: "Get a free Gemini key", href: "https://aistudio.google.com/apikey" },
  });

  /* ---------- Billing ---------- */
  const prices = ["STARTER", "PRO", "SCALE"].flatMap((plan) => [
    `STRIPE_PRICE_${plan}_MONTHLY`,
    `STRIPE_PRICE_${plan}_YEARLY`,
  ]);
  const missingPrices = prices.filter((name) => !env(name));
  const stripeOk = env("STRIPE_SECRET_KEY") && env("STRIPE_WEBHOOK_SECRET") && missingPrices.length === 0;

  checks.push({
    id: "stripe",
    group: access.isOwner ? "Recommended" : "Optional",
    title: "Subscriptions (Stripe)",
    ok: stripeOk,
    detail: stripeOk
      ? "Customers can subscribe and pay for BaseLead plans."
      : `Needed to sell BaseLead to other companies. Missing: ${[
          !env("STRIPE_SECRET_KEY") && "STRIPE_SECRET_KEY",
          !env("STRIPE_WEBHOOK_SECRET") && "STRIPE_WEBHOOK_SECRET",
          missingPrices.length && `${missingPrices.length} price IDs`,
        ]
          .filter(Boolean)
          .join(", ")}. See SETUP-BASELEAD.md section 6.`,
    action: { label: "Open Stripe", href: "https://dashboard.stripe.com/apikeys" },
  });

  /* ---------- Legal ---------- */
  checks.push({
    id: "legal",
    group: "Recommended",
    title: "Privacy Policy & Terms contact details",
    ok: env("NEXT_PUBLIC_SUPPORT_EMAIL"),
    detail: env("NEXT_PUBLIC_SUPPORT_EMAIL")
      ? "Your /privacy and /terms pages show your support email (Google and Apple require this)."
      : "Add NEXT_PUBLIC_SUPPORT_EMAIL (and optionally NEXT_PUBLIC_LEGAL_ENTITY, NEXT_PUBLIC_LEGAL_STATE) in Vercel → Environment Variables (then redeploy) so /privacy and /terms show how to contact you.",
    action: { label: "View Privacy Policy", href: "/privacy" },
  });

  /* ---------- Optional extras ---------- */
  checks.push({
    id: "hunter",
    group: "Optional",
    title: "Decision-maker emails (Hunter.io)",
    ok: env("HUNTER_API_KEY"),
    detail: "Finds owners' and managers' emails for each lead. Free plan available at hunter.io → API.",
    action: { label: "Open Hunter", href: "https://hunter.io/api-keys" },
  });

  let phoneNumberOk = false;
  if (adminOk && isTelnyxConfigured()) {
    const { count } = await createAdminClient()
      .from("phone_numbers")
      .select("id", { count: "exact", head: true })
      .eq("company_id", access.company.id)
      .eq("status", "active");
    phoneNumberOk = (count ?? 0) > 0;
  }
  checks.push({
    id: "phone",
    group: "Optional",
    title: "BaseLead Phone (Telnyx)",
    ok: phoneNumberOk,
    detail: phoneNumberOk
      ? "Your team can call leads in the USA and Canada. Calls are recorded and summarized by AI."
      : isTelnyxConfigured()
      ? "Telnyx is connected. Pick a business number in Calls → Phone setup to start calling."
      : "Add the four TELNYX_ keys in Vercel → Environment Variables, then redeploy.",
    action: phoneNumberOk ? undefined : { label: "Open Phone setup", href: "/calls?tab=setup" },
  });

  checks.push({
    id: "automation",
    group: "Optional",
    title: "24/7 automation (when the app is online)",
    ok: env("CRON_SECRET") && !/localhost/.test(process.env.APP_URL ?? "localhost"),
    detail:
      "Follow-ups, reply detection and reminders run automatically every day once BaseLead is online (Vercel). Use “Check replies & run follow-ups” on Today to run them right away.",
  });

  const required = checks.filter((check) => check.group === "Required");

  return NextResponse.json({
    checks,
    requiredDone: required.filter((check) => check.ok).length,
    requiredTotal: required.length,
    done: checks.filter((check) => check.ok).length,
    total: checks.length,
  });
}
