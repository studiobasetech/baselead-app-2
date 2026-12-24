/*
 * Lead insights that help any B2B salesperson: opening hours + the lead's local time,
 * best time to call, years in business, company size and a standard industry.
 * Pure functions (no network) — the API route adds the slow parts (domain age, AI size estimate).
 */

/* ---------------- time zone ---------------- */

const US_TZ: Record<string, string> = {
  CT: "America/New_York", DE: "America/New_York", DC: "America/New_York", FL: "America/New_York", GA: "America/New_York",
  ME: "America/New_York", MD: "America/New_York", MA: "America/New_York", NH: "America/New_York", NJ: "America/New_York",
  NY: "America/New_York", NC: "America/New_York", OH: "America/New_York", PA: "America/New_York", RI: "America/New_York",
  SC: "America/New_York", VT: "America/New_York", VA: "America/New_York", WV: "America/New_York", MI: "America/Detroit",
  IN: "America/Indiana/Indianapolis", KY: "America/New_York",
  AL: "America/Chicago", AR: "America/Chicago", IL: "America/Chicago", IA: "America/Chicago", KS: "America/Chicago",
  LA: "America/Chicago", MN: "America/Chicago", MS: "America/Chicago", MO: "America/Chicago", NE: "America/Chicago",
  ND: "America/Chicago", OK: "America/Chicago", SD: "America/Chicago", TN: "America/Chicago", TX: "America/Chicago",
  WI: "America/Chicago",
  AZ: "America/Phoenix", CO: "America/Denver", ID: "America/Boise", MT: "America/Denver", NM: "America/Denver",
  UT: "America/Denver", WY: "America/Denver",
  CA: "America/Los_Angeles", NV: "America/Los_Angeles", OR: "America/Los_Angeles", WA: "America/Los_Angeles",
  AK: "America/Anchorage", HI: "Pacific/Honolulu", PR: "America/Puerto_Rico",
};

const US_NAMES: Record<string, string> = {
  alabama: "AL", alaska: "AK", arizona: "AZ", arkansas: "AR", california: "CA", colorado: "CO", connecticut: "CT",
  delaware: "DE", florida: "FL", georgia: "GA", hawaii: "HI", idaho: "ID", illinois: "IL", indiana: "IN", iowa: "IA",
  kansas: "KS", kentucky: "KY", louisiana: "LA", maine: "ME", maryland: "MD", massachusetts: "MA", michigan: "MI",
  minnesota: "MN", mississippi: "MS", missouri: "MO", montana: "MT", nebraska: "NE", nevada: "NV",
  "new hampshire": "NH", "new jersey": "NJ", "new mexico": "NM", "new york": "NY", "north carolina": "NC",
  "north dakota": "ND", ohio: "OH", oklahoma: "OK", oregon: "OR", pennsylvania: "PA", "rhode island": "RI",
  "south carolina": "SC", "south dakota": "SD", tennessee: "TN", texas: "TX", utah: "UT", vermont: "VT",
  virginia: "VA", washington: "WA", "west virginia": "WV", wisconsin: "WI", wyoming: "WY",
  "district of columbia": "DC", "puerto rico": "PR",
};

const MX_TZ: [RegExp, string][] = [
  [/baja california sur|\bbcs\b/i, "America/Mazatlan"],
  [/baja california|\bbc\b|tijuana|mexicali|ensenada/i, "America/Tijuana"],
  [/sonora|hermosillo/i, "America/Hermosillo"],
  [/sinaloa|nayarit|mazatl/i, "America/Mazatlan"],
  [/chihuahua|ju[aá]rez/i, "America/Chihuahua"],
  [/quintana roo|canc[uú]n|playa del carmen|tulum/i, "America/Cancun"],
];

export function timezoneFor(lead: { state?: string | null; country?: string | null; location?: string | null; longitude?: number | null }) {
  const country = String(lead.country || "").toLowerCase();
  const where = `${lead.state || ""} ${lead.location || ""}`;
  if (/mexico|méxico|\bmx\b/.test(country) || /mexico|méxico|cdmx/i.test(where)) {
    return MX_TZ.find(([re]) => re.test(where))?.[1] ?? "America/Mexico_City";
  }
  const raw = String(lead.state || "").trim();
  let code: string | undefined = raw.length === 2 ? raw.toUpperCase() : US_NAMES[raw.toLowerCase()];
  if (!code) {
    const fromLocation = String(lead.location || "").match(/,\s*([A-Z]{2})\b/);
    code = fromLocation?.[1];
  }
  if (code && US_TZ[code]) return US_TZ[code];
  // Last resort: longitude bands for North America.
  const lon = typeof lead.longitude === "number" ? lead.longitude : null;
  if (lon !== null) {
    if (lon > -85) return "America/New_York";
    if (lon > -102) return "America/Chicago";
    if (lon > -114) return "America/Denver";
    return "America/Los_Angeles";
  }
  return null;
}

const TZ_LABEL: Record<string, string> = {
  "America/New_York": "Eastern", "America/Detroit": "Eastern", "America/Indiana/Indianapolis": "Eastern",
  "America/Chicago": "Central", "America/Denver": "Mountain", "America/Boise": "Mountain", "America/Phoenix": "Arizona",
  "America/Los_Angeles": "Pacific", "America/Anchorage": "Alaska", "Pacific/Honolulu": "Hawaii",
  "America/Puerto_Rico": "Atlantic", "America/Mexico_City": "Mexico City", "America/Tijuana": "Tijuana",
  "America/Hermosillo": "Sonora", "America/Mazatlan": "Pacific (MX)", "America/Chihuahua": "Chihuahua",
  "America/Cancun": "Cancún",
};
export const timezoneLabel = (tz: string) => TZ_LABEL[tz] ?? tz.split("/").pop()?.replace(/_/g, " ") ?? tz;

/** Weekday (0=Mon … 6=Sun) and minutes since midnight in a time zone. */
export function nowIn(tz: string, at = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const day = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(get("weekday"));
  return { day, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

export function localTimeLabel(tz: string, at = new Date()) {
  return new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" }).format(at);
}

/* ---------------- opening hours (OpenStreetMap format) ---------------- */

export type WeekHours = ([number, number][] | null)[]; // index 0=Mon … 6=Sun; null = unknown, [] = closed

const DAY_CODES = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

export function parseOpeningHours(value: unknown): WeekHours | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const text = value.trim();
  if (/^24\/7$/.test(text)) return Array.from({ length: 7 }, () => [[0, 1440]] as [number, number][]);
  const week: WeekHours = Array.from({ length: 7 }, () => null);
  let understood = false;
  for (const rule of text.split(";").map((r) => r.trim()).filter(Boolean)) {
    if (/^PH\b/i.test(rule)) continue; // public holidays: skip
    const match = rule.match(/^((?:(?:Mo|Tu|We|Th|Fr|Sa|Su)(?:\s*-\s*(?:Mo|Tu|We|Th|Fr|Sa|Su))?\s*,?\s*)+)\s*(.*)$/);
    let days: number[] = [];
    let times = rule;
    if (match) {
      times = match[2].trim();
      for (const part of match[1].split(",").map((p) => p.trim()).filter(Boolean)) {
        const [a, b] = part.split("-").map((d) => DAY_CODES.indexOf(d.trim()));
        if (a < 0) continue;
        if (b === undefined || b < 0) days.push(a);
        else for (let d = a; d !== (b + 1) % 7; d = (d + 1) % 7) days.push(d);
      }
    } else if (/^\d/.test(rule)) {
      days = [0, 1, 2, 3, 4, 5, 6]; // "09:00-17:00" = every day
    } else {
      continue;
    }
    if (/^(off|closed)$/i.test(times)) {
      days.forEach((d) => (week[d] = []));
      understood = true;
      continue;
    }
    const ranges: [number, number][] = [];
    for (const range of times.split(",")) {
      const m = range.trim().match(/^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
      if (!m) continue;
      const start = Number(m[1]) * 60 + Number(m[2]);
      let end = Number(m[3]) * 60 + Number(m[4]);
      if (end <= start) end += 1440;
      ranges.push([start, end]);
    }
    if (ranges.length) {
      days.forEach((d) => (week[d] = ranges));
      understood = true;
    }
  }
  // In this format, days that aren't listed are closed.
  return understood ? week.map((d) => d ?? []) : null;
}

const fmt = (minutes: number) => {
  const m = ((minutes % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return mm ? `${h12}:${String(mm).padStart(2, "0")} ${suffix}` : `${h12} ${suffix}`;
};

export function hoursText(ranges: [number, number][] | null) {
  if (ranges === null) return "Hours not listed";
  if (!ranges.length) return "Closed";
  if (ranges.length === 1 && ranges[0][0] === 0 && ranges[0][1] >= 1440) return "Open 24 hours";
  return ranges.map(([a, b]) => `${fmt(a)} – ${fmt(b)}`).join(", ");
}

export function openState(week: WeekHours | null, tz: string, at = new Date()) {
  if (!week) return null;
  const { day, minutes } = nowIn(tz, at);
  const today = week[day];
  const yesterday = week[(day + 6) % 7];
  const inRange = (ranges: [number, number][] | null, m: number) => (ranges ?? []).some(([a, b]) => m >= a && m < b);
  const open = inRange(today, minutes) || inRange(yesterday, minutes + 1440);
  let closesAt: number | null = null;
  if (open) {
    const r = (today ?? []).find(([a, b]) => minutes >= a && minutes < b) ?? (yesterday ?? []).find(([a, b]) => minutes + 1440 >= a && minutes + 1440 < b);
    closesAt = r && !(r[0] === 0 && r[1] >= 1440) ? r[1] : null;
  }
  // next opening
  let next: string | null = null;
  if (!open) {
    for (let offset = 0; offset < 7 && !next; offset++) {
      const d = (day + offset) % 7;
      const start = (week[d] ?? []).map(([a]) => a).filter((a) => offset > 0 || a > minutes).sort((x, y) => x - y)[0];
      if (start !== undefined) {
        const dayName = offset === 0 ? "today" : offset === 1 ? "tomorrow" : ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][d];
        next = `Opens ${dayName} at ${fmt(start)}`;
      }
    }
  }
  return { open, today: hoursText(today), closes: closesAt !== null ? `Closes at ${fmt(closesAt)}` : null, next };
}

/** Best time to call: avoid the first and last hour; mid-morning or mid-afternoon on Tue–Thu. */
export function bestTimeToCall(week: WeekHours | null) {
  const base = week ?? Array.from({ length: 7 }, (_, d) => (d < 5 ? ([[540, 1020]] as [number, number][]) : []));
  const slots: string[] = [];
  const midweek = [1, 2, 3].filter((d) => (base[d] ?? []).length);
  const ref = base[midweek[0] ?? 0] ?? [];
  if (!ref.length) return week ? "Call during their opening hours" : "Tue–Thu, 10–11:30 AM or 2–4 PM their time";
  const [open, close] = [Math.min(...ref.map((r) => r[0])), Math.max(...ref.map((r) => r[1]))];
  const am: [number, number] = [Math.max(open + 60, 600), Math.min(690, close - 60)];
  const pm: [number, number] = [Math.max(open + 60, 840), Math.min(960, close - 60)];
  if (am[1] - am[0] >= 30) slots.push(`${fmt(am[0])}–${fmt(am[1])}`);
  if (pm[1] - pm[0] >= 30) slots.push(`${fmt(pm[0])}–${fmt(pm[1])}`);
  const days = midweek.length ? "Tue–Thu" : "Weekdays";
  return slots.length ? `${days}, ${slots.join(" or ")} their time` : "Call during their opening hours";
}

/* ---------------- industry ---------------- */

export const INDUSTRY_GROUPS: [string, RegExp][] = [
  ["Healthcare", /dent|orthodon|clinic|doctor|medical|physician|chiro|physio|therap|hospital|health|podiatr|optic|optometr|pharmac|dermatolog|surgery|pediatr|cardio|veterinar|vet\b/i],
  ["Beauty & Wellness", /beauty|salon|hair|barber|nail|spa|massage|lash|esthetic|aesthetic|tattoo|cosmetic|wax/i],
  ["Food & Drink", /restaurant|food|caf[eé]|coffee|bakery|bar\b|pub|brewer|winery|catering|pizza|taco|deli|ice cream|alcohol|liquor/i],
  ["Home Services & Construction", /plumb|electric|roof|hvac|heating|construct|contractor|builder|remodel|paint|landscap|garden|clean|janitor|pest|pool|solar|fenc|floor|carpent|handyman|locksmith|moving/i],
  ["Professional Services", /law|attorney|legal|account|cpa|tax|bookkeep|consult|marketing|advertis|agency|design|architect|engineer|notary|staffing|recruit|employment|it\b|software|tech/i],
  ["Finance & Insurance", /financ|bank|mortgage|loan|insur|wealth|credit/i],
  ["Real Estate", /real estate|realtor|estate agent|property|apartment|leasing/i],
  ["Retail", /retail|store|shop|boutique|cloth|fashion|jewel|furniture|florist|gift|hardware|mall|bicycle|electronics|book/i],
  ["Automotive", /auto|car\b|cars|mechanic|tire|tyre|garage|dealer|body shop|car wash/i],
  ["Fitness & Sports", /gym|fitness|yoga|pilates|crossfit|martial|dance|sport/i],
  ["Education & Childcare", /school|academy|tutor|education|training|college|daycare|childcare|preschool|kindergarten/i],
  ["Hospitality & Travel", /hotel|motel|lodging|inn\b|hostel|travel|tour/i],
  ["Logistics & Manufacturing", /logistic|shipping|freight|trucking|warehouse|manufactur|factory|wholesale|distribut/i],
  ["Nonprofit & Religious", /church|ministr|nonprofit|charity|place of worship|temple|mosque/i],
];

export function industryGroup(...values: (string | null | undefined | string[])[]) {
  const text = values.flat().filter(Boolean).join(" ");
  return INDUSTRY_GROUPS.find(([, re]) => re.test(text))?.[0] ?? "Other";
}

/* ---------------- years in business ---------------- */

export function yearsSince(isoDate: string | null | undefined) {
  if (!isoDate) return null;
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return null;
  const years = (Date.now() - date.getTime()) / (365.25 * 86400000);
  return { year: date.getFullYear(), years: Math.max(0, Math.floor(years)) };
}
