import { NextResponse } from "next/server";
import { createAdminClient, hasAdminClient } from "@/lib/supabase/admin";
import { notifyUser } from "@/lib/notify";
import { tooMany, visitorKey } from "@/lib/eva/limit";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** BaseLead's own workspace (the platform owner's main company), where Eva's demo requests are saved. */
async function ownerWorkspace(admin: ReturnType<typeof createAdminClient>) {
  const ownerEmail = (process.env.PLATFORM_ADMIN_EMAILS || "").split(",")[0]?.trim().toLowerCase();
  if (!ownerEmail) return null;

  let userId: string | null = null;
  for (let page = 1; page <= 5 && !userId; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error || !data?.users?.length) break;
    userId = data.users.find((user) => user.email?.toLowerCase() === ownerEmail)?.id ?? null;
    if (data.users.length < 200) break;
  }
  if (!userId) return null;

  const companyId =
    process.env.EVA_COMPANY_ID ||
    (await admin.from("company_profiles").select("id").eq("user_id", userId).maybeSingle()).data?.id ||
    null;
  if (!companyId) return null;

  const { data: bookingPage } = await admin
    .from("booking_pages")
    .select("slug")
    .eq("user_id", userId)
    .eq("active", true)
    .limit(1)
    .maybeSingle();

  return { userId, companyId: companyId as string, slug: (bookingPage?.slug as string | undefined) ?? null };
}

/*
 * A demo request taken by Eva on the website.
 * Saved as a new lead in BaseLead's own workspace + an email notification to the owner.
 * Body: { name, email, need, lang }
 */
export async function POST(request: Request) {
  if (tooMany(`book:${visitorKey(request)}`, 5)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  if (!hasAdminClient()) return NextResponse.json({ error: "Not configured" }, { status: 503 });

  const body = (await request.json().catch(() => ({}))) as { name?: string; email?: string; need?: string; lang?: string };
  const name = (body.name || "").trim().slice(0, 80);
  const email = (body.email || "").trim().toLowerCase().slice(0, 160);
  const need = (body.need || "").trim().slice(0, 1000);
  if (!name || !EMAIL_RE.test(email)) return NextResponse.json({ error: "Name and a valid email are needed." }, { status: 400 });

  const admin = createAdminClient();
  const owner = await ownerWorkspace(admin);
  if (!owner) return NextResponse.json({ error: "Not configured" }, { status: 503 });

  const { data: existing } = await admin
    .from("leads")
    .select("id")
    .eq("company_id", owner.companyId)
    .ilike("email", email)
    .limit(1)
    .maybeSingle();

  const note = `Demo request from Eva (website${body.lang === "es" ? ", Spanish" : ""}): ${need || "—"}`;

  if (existing) {
    await admin.from("leads").update({ notes: note, updated_at: new Date().toISOString() }).eq("id", existing.id);
  } else {
    const { error } = await admin.from("leads").insert({
      user_id: owner.userId,
      assigned_to: owner.userId,
      company_id: owner.companyId,
      name,
      company: name,
      contact_name: name,
      email,
      notes: note,
      status: "new",
      source: "eva",
      raw_data: { provider: "eva", need, language: body.lang === "es" ? "es" : "en" },
    });
    if (error) {
      console.warn("Eva booking save error:", error.message);
      return NextResponse.json({ error: "Could not save." }, { status: 500 });
    }
  }

  await notifyUser(admin, owner.userId, "new_lead", {
    subject: `Demo request from Eva: ${name}`,
    heading: "Eva booked a demo request on the website",
    lines: [`${name} (${email})`, need ? `What they need: ${need}` : "", "Saved as a new lead in BaseLead."].filter(Boolean),
    ctaLabel: "Open leads",
    ctaPath: "/leads",
  }).catch(() => undefined);

  return NextResponse.json({ ok: true, bookingUrl: owner.slug ? `/book/${owner.slug}` : null });
}
