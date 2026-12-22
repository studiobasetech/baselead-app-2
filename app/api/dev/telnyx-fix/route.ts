import { NextResponse } from "next/server";
import { telnyx } from "@/lib/phone/telnyx";

/*
 * Development only. GET = show the settings BaseLead needs (no secrets).
 * GET ?apply=1 = fix them: calling profile on the Voice App, and
 * "Receive SIP URI calls: only my connections" on the SIP connection
 * (needed so incoming calls can be passed to the rep's app).
 */
type Obj = Record<string, unknown>;
const pick = (obj: unknown, key: string) => ((obj ?? {}) as Obj)[key];
const HIDE = /pass|secret|token|key/i;

function clean(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value as Obj).filter(([k]) => !HIDE.test(k)).map(([k, v]) => [k, clean(v)]));
  }
  return value;
}

export async function GET(request: Request) {
  if (process.env.NODE_ENV === "production") return NextResponse.json({ error: "Not available." }, { status: 404 });
  const apply = new URL(request.url).searchParams.get("apply") === "1";
  // ?webhook=https://your-site/api/phone/webhook moves both Telnyx webhooks to that address.
  const webhook = new URL(request.url).searchParams.get("webhook");
  const appId = process.env.TELNYX_CALL_CONTROL_APP_ID ?? "";
  const connectionId = process.env.TELNYX_CREDENTIAL_CONNECTION_ID ?? "";
  const changes: string[] = [];

  try {
    const profiles = (pick(await telnyx("GET", "outbound_voice_profiles"), "data") ?? []) as Obj[];
    const profile = profiles.find((p) => /base\s*lead/i.test(String(p.name))) ?? profiles[0];
    const app = pick(await telnyx("GET", `call_control_applications/${appId}`), "data") as Obj;
    let connection = pick(await telnyx("GET", `credential_connections/${connectionId}`), "data") as Obj;

    if (apply && profile) {
      const outbound = (pick(app, "outbound") ?? {}) as Obj;
      if (outbound.outbound_voice_profile_id !== profile.id) {
        await telnyx("PATCH", `call_control_applications/${appId}`, {
          application_name: app.application_name,
          webhook_event_url: app.webhook_event_url,
          outbound: { ...outbound, outbound_voice_profile_id: profile.id },
        });
        changes.push(`Voice App: calling profile set to "${profile.name}"`);
      }
      const inbound = (pick(connection, "inbound") ?? {}) as Obj;
      if (connection.sip_uri_calling_preference !== "internal") {
        await telnyx("PATCH", `credential_connections/${connectionId}`, { sip_uri_calling_preference: "internal" });
        changes.push('SIP connection: "Receive SIP URI calls" set to only my connections');
      }
      void inbound;
      if (webhook && /^https:\/\/[^\s]+\/api\/phone\/webhook$/.test(webhook)) {
        await telnyx("PATCH", `call_control_applications/${appId}`, {
          application_name: app.application_name,
          webhook_event_url: webhook,
        });
        await telnyx("PATCH", `credential_connections/${connectionId}`, { webhook_event_url: webhook });
        changes.push(`Webhooks moved to ${webhook}`);
      }
      connection = pick(await telnyx("GET", `credential_connections/${connectionId}`), "data") as Obj;
    }

    const appNow = apply ? (pick(await telnyx("GET", `call_control_applications/${appId}`), "data") as Obj) : app;
    return NextResponse.json({
      applied: apply,
      changes,
      voiceApp: { name: appNow.application_name, webhook: appNow.webhook_event_url, outboundProfile: pick(pick(appNow, "outbound"), "outbound_voice_profile_id") },
      sipConnection: clean(connection),
    });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : String(error), changes }, { status: 500 });
  }
}
