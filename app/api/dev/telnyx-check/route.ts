import { NextResponse } from "next/server";
import { telnyx } from "@/lib/phone/telnyx";

/*
 * Development only: checks that the Telnyx keys in .env.local work and that
 * the Voice App, SIP connection and calling profile are set up. Never shows secrets.
 * Open http://localhost:3000/api/dev/telnyx-check
 */
export async function GET() {
  if (process.env.NODE_ENV === "production") return NextResponse.json({ error: "Not available." }, { status: 404 });

  const appId = process.env.TELNYX_CALL_CONTROL_APP_ID ?? "";
  const connectionId = process.env.TELNYX_CREDENTIAL_CONNECTION_ID ?? "";
  const result: Record<string, unknown> = {
    keys: {
      TELNYX_API_KEY: Boolean(process.env.TELNYX_API_KEY),
      TELNYX_PUBLIC_KEY: Boolean(process.env.TELNYX_PUBLIC_KEY),
      TELNYX_CALL_CONTROL_APP_ID: Boolean(appId),
      TELNYX_CREDENTIAL_CONNECTION_ID: Boolean(connectionId),
    },
  };

  const check = async (name: string, run: () => Promise<unknown>) => {
    try {
      result[name] = await run();
    } catch (error) {
      result[name] = { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  };

  type Obj = Record<string, unknown>;
  const pick = (obj: unknown, key: string) => ((obj ?? {}) as Obj)[key];

  await check("apiKey", async () => {
    const data = pick(await telnyx("GET", "balance"), "data");
    return { ok: true, balance: pick(data, "balance"), currency: pick(data, "currency") };
  });

  await check("voiceApp", async () => {
    const app = pick(await telnyx("GET", `call_control_applications/${appId}`), "data");
    return {
      ok: true,
      name: pick(app, "application_name"),
      active: pick(app, "active"),
      webhook: pick(app, "webhook_event_url"),
      outboundProfile: pick(pick(app, "outbound"), "outbound_voice_profile_id") ?? null,
    };
  });

  await check("sipConnection", async () => {
    const connection = pick(await telnyx("GET", `credential_connections/${connectionId}`), "data");
    return {
      ok: true,
      name: pick(connection, "connection_name"),
      active: pick(connection, "active"),
      webhook: pick(connection, "webhook_event_url"),
      outboundProfile: pick(pick(connection, "outbound"), "outbound_voice_profile_id") ?? null,
      receiveSipUriCalls: pick(connection, "sip_uri_calling_preference") ?? null,
    };
  });

  await check("outboundProfiles", async () => {
    const list = (pick(await telnyx("GET", "outbound_voice_profiles"), "data") ?? []) as Obj[];
    return list.map((profile) => ({
      id: profile.id,
      name: profile.name,
      enabled: profile.enabled,
      allowedCountries: profile.whitelisted_destinations,
      maxRate: profile.max_destination_rate,
      dailyLimit: profile.daily_spend_limit_enabled ? profile.daily_spend_limit : "off",
      recording: pick(profile.call_recording, "call_recording_type"),
    }));
  });

  await check("numbers", async () => {
    const list = (pick(await telnyx("GET", "phone_numbers?page[size]=20"), "data") ?? []) as Obj[];
    return list.map((n) => ({ number: n.phone_number, status: n.status, connection: n.connection_id }));
  });

  await check("verifiedNumbers", async () => {
    const list = (pick(await telnyx("GET", "verified_numbers"), "data") ?? []) as Obj[];
    // Only the last 4 digits, so the full number isn't shown.
    return list.map((n) => ({ endsIn: String(n.phone_number ?? "").slice(-4), verified: Boolean(n.verified_at) }));
  });

  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}
