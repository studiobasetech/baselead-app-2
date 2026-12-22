import { NextResponse } from "next/server";
import { resolveMx } from "node:dns/promises";
import { createClient } from "@/lib/supabase/server";

/*
 * Works out who hosts an email address (from the domain and its mail servers),
 * so users only type their email and password — no server names or ports.
 * GET ?email=you@company.com → { provider, google, guess? }
 */
const BY_DOMAIN: Record<string, string> = {
  "gmail.com": "google", "googlemail.com": "google",
  "yahoo.com": "yahoo", "ymail.com": "yahoo", "rocketmail.com": "yahoo",
  "icloud.com": "icloud", "me.com": "icloud", "mac.com": "icloud",
  "outlook.com": "outlook", "hotmail.com": "outlook", "live.com": "outlook", "msn.com": "outlook",
  "zoho.com": "zoho", "zohomail.com": "zoho",
};

const BY_MX: [RegExp, string][] = [
  [/google\.com$|googlemail\.com$/i, "google"],
  [/outlook\.com$|office365|microsoft/i, "outlook"],
  [/hostinger/i, "hostinger"],
  [/zoho/i, "zoho"],
  [/secureserver\.net$/i, "godaddy"],
  [/privateemail\.com$|registrar-servers\.com$/i, "namecheap"],
  [/ionos|1and1|perfora/i, "ionos"],
  [/yahoodns|yahoo/i, "yahoo"],
  [/icloud|me\.com$/i, "icloud"],
];

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });

  const email = (new URL(request.url).searchParams.get("email") || "").trim().toLowerCase();
  const domain = email.split("@")[1];
  if (!domain || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain)) return NextResponse.json({ provider: null });

  let provider: string | null = BY_DOMAIN[domain] ?? null;
  if (!provider) {
    const mx = await resolveMx(domain).catch(() => []);
    const hosts = mx.sort((a, b) => a.priority - b.priority).map((record) => record.exchange);
    provider = BY_MX.find(([pattern]) => hosts.some((host) => pattern.test(host)))?.[1] ?? null;
  }

  if (provider === "google") return NextResponse.json({ provider: "gmail-app", google: true });
  if (provider) return NextResponse.json({ provider, google: false });
  // Unknown host (cPanel and similar): the usual server name is mail.<domain>.
  return NextResponse.json({ provider: "custom", google: false, guess: { smtpHost: `mail.${domain}`, imapHost: `mail.${domain}` } });
}
