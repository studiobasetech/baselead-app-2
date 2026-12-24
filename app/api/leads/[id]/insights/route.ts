import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, hasAdminClient } from "@/lib/supabase/admin";
import { getWorkspaceAccess } from "@/lib/workspace";
import { askAiJson, isAiConfigured } from "@/lib/ai";
import {
  bestTimeToCall,
  hoursText,
  industryGroup,
  localTimeLabel,
  openState,
  parseOpeningHours,
  timezoneFor,
  timezoneLabel,
  yearsSince,
} from "@/lib/leads/insights";

type Ctx = { params: Promise<{ id: string }> };
type Row = Record<string, unknown>;
type Cached = {
  domain_created?: string | null;
  domain_checked_at?: string;
  size?: { employees: string; locations: string } | null;
  size_checked_at?: string;
};

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** When the website's domain was registered (free RDAP lookup). A good stand-in for years in business. */
async function domainCreated(website: string | null) {
  if (!website) return null;
  let host = "";
  try {
    host = new URL(/^https?:\/\//i.test(website) ? website : `https://${website}`).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
  // Shared website builders/social sites say nothing about the business itself.
  if (!host || /(facebook|instagram|wixsite|squarespace|godaddysites|business\.site|linktr\.ee|google|yelp)\./i.test(host)) return null;
  const parts = host.split(".");
  const domain = parts.slice(-2).join(".");
  try {
    const response = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
      headers: { Accept: "application/rdap+json" },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const json = (await response.json()) as { events?: { eventAction?: string; eventDate?: string }[] };
    return json.events?.find((event) => event.eventAction === "registration")?.eventDate ?? null;
  } catch {
    return null;
  }
}

/** Rough size from what we know (AI, cached). */
async function estimateSize(lead: Row) {
  if (!isAiConfigured()) return null;
  try {
    const result = await askAiJson<{ employees: string; locations: string }>(
      `Estimate the size of this local business. Be conservative; most local businesses are small.
Business: ${lead.company || lead.name}
Type: ${lead.category || lead.industry || "unknown"}
Location: ${lead.location || "unknown"}
Website: ${lead.website ? "yes" : "no"}
Public reviews: ${lead.review_count ?? "unknown"}, rating ${lead.rating ?? "unknown"}
Part of a chain/brand: ${(lead.raw_data as Row | null)?.brand ? "yes" : "no or unknown"}
Reply with JSON only: {"employees": one of "1-10" | "11-50" | "51-200" | "201-500" | "500+", "locations": one of "1" | "2-5" | "6-20" | "20+"}`,
      { maxTokens: 80 }
    );
    const employees = ["1-10", "11-50", "51-200", "201-500", "500+"].includes(result.employees) ? result.employees : null;
    const locations = ["1", "2-5", "6-20", "20+"].includes(result.locations) ? result.locations : null;
    return employees || locations ? { employees: employees ?? "unknown", locations: locations ?? "1" } : null;
  } catch {
    return null;
  }
}

export async function GET(_request: Request, { params }: Ctx) {
  const { id } = await params;
  const supabase = await createClient();
  const access = await getWorkspaceAccess(supabase);
  if (!access) return NextResponse.json({ error: "Please sign in." }, { status: 401 });

  const { data: lead } = await supabase.from("leads").select("*").eq("id", id).maybeSingle();
  if (!lead) return NextResponse.json({ error: "Lead not found." }, { status: 404 });

  const raw = ((lead.raw_data ?? {}) as Row) || {};
  const cached = ((raw.insights ?? {}) as Cached) || {};

  // Opening hours + local time
  const tz = timezoneFor(lead as Row);
  const week = parseOpeningHours(raw.opening_hours ?? raw.hours);
  const state = tz ? openState(week, tz) : null;
  const hours = week ? week.map((ranges, index) => ({ day: DAY_NAMES[index], hours: hoursText(ranges) })) : null;

  // Slow parts, cached on the lead for 90 days
  const stale = (iso?: string) => !iso || Date.now() - new Date(iso).getTime() > 90 * 86400000;
  const updates: Cached = { ...cached };
  let changed = false;
  if (stale(cached.domain_checked_at)) {
    updates.domain_created = await domainCreated((lead.website as string) || null);
    updates.domain_checked_at = new Date().toISOString();
    changed = true;
  }
  if (stale(cached.size_checked_at) || (!cached.size && isAiConfigured() && !cached.size_checked_at)) {
    updates.size = await estimateSize(lead as Row);
    updates.size_checked_at = new Date().toISOString();
    changed = true;
  }
  if (changed) {
    await supabase.from("leads").update({ raw_data: { ...raw, insights: updates } }).eq("id", id);
  }

  // Who in the team has contacted this lead (emails, calls, notes/activity)
  const db = hasAdminClient() ? createAdminClient() : supabase;
  const [{ data: emails }, { data: calls }, { data: activities }] = await Promise.all([
    db.from("outreach").select("user_id, sent_at, created_at, status").eq("lead_id", id),
    db.from("calls").select("user_id, started_at, direction").eq("lead_id", id),
    db.from("lead_activities").select("user_id, created_at, type").eq("lead_id", id),
  ]);
  type Touch = { userId: string; channel: "email" | "call" | "note"; at: string };
  const touches: Touch[] = [
    ...((emails ?? []) as Row[])
      .filter((row) => row.user_id && (row.sent_at || ["Sent", "sent", "Opened", "Replied", "Interested"].includes(String(row.status))))
      .map((row) => ({ userId: String(row.user_id), channel: "email" as const, at: String(row.sent_at || row.created_at) })),
    ...((calls ?? []) as Row[])
      .filter((row) => row.user_id && row.direction !== "inbound")
      .map((row) => ({ userId: String(row.user_id), channel: "call" as const, at: String(row.started_at) })),
    ...((activities ?? []) as Row[])
      .filter((row) => row.user_id && /call|email|meeting|visit|note/i.test(String(row.type)))
      .map((row) => ({ userId: String(row.user_id), channel: "note" as const, at: String(row.created_at) })),
  ];

  const byUser = new Map<string, { channels: Set<string>; last: string; count: number }>();
  for (const touch of touches) {
    const entry = byUser.get(touch.userId) ?? { channels: new Set<string>(), last: touch.at, count: 0 };
    entry.channels.add(touch.channel);
    entry.count += 1;
    if (touch.at > entry.last) entry.last = touch.at;
    byUser.set(touch.userId, entry);
  }

  const names = new Map<string, string>();
  if (byUser.size) {
    const { data: members } = await db
      .from("team_members")
      .select("user_id, name, email")
      .eq("company_id", access.company.id)
      .in("user_id", [...byUser.keys()]);
    for (const member of (members ?? []) as Row[]) {
      names.set(String(member.user_id), String(member.name || member.email || "Team member"));
    }
    for (const userId of byUser.keys()) {
      if (names.has(userId)) continue;
      if (userId === access.user.id) {
        const meta = (access.user.user_metadata ?? {}) as Row;
        names.set(userId, String(meta.full_name || meta.name || access.user.email?.split("@")[0] || "You"));
      } else if (hasAdminClient()) {
        const { data } = await createAdminClient().auth.admin.getUserById(userId);
        const meta = (data?.user?.user_metadata ?? {}) as Row;
        names.set(userId, String(meta.full_name || data?.user?.email?.split("@")[0] || "Team member"));
      } else {
        names.set(userId, "Team member");
      }
    }
  }

  const contactedBy = [...byUser.entries()]
    .map(([userId, entry]) => ({
      userId,
      name: names.get(userId) ?? "Team member",
      isYou: userId === access.user.id,
      channels: [...entry.channels],
      touches: entry.count,
      lastAt: entry.last,
    }))
    .sort((a, b) => b.lastAt.localeCompare(a.lastAt));

  const since = yearsSince(updates.domain_created ?? null);

  return NextResponse.json({
    timezone: tz,
    timezoneLabel: tz ? timezoneLabel(tz) : null,
    localTime: tz ? localTimeLabel(tz) : null,
    openNow: state?.open ?? null,
    today: state?.today ?? null,
    closes: state?.closes ?? null,
    nextOpen: state?.next ?? null,
    hours,
    hoursListed: Boolean(week),
    bestTime: bestTimeToCall(week),
    yearsInBusiness: since ? { since: since.year, years: since.years, source: "website domain" } : null,
    size: updates.size ?? null,
    // The map's own type first ("industry" on a lead can hold the search's wording).
    industry: (() => {
      const fromType = industryGroup(lead.category as string, (raw.categories as string[]) ?? []);
      return fromType !== "Other" ? fromType : industryGroup(lead.industry as string);
    })(),
    type: (lead.category as string) || null,
    contactedBy,
  });
}
