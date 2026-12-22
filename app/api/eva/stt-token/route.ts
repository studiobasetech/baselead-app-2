import { NextResponse } from "next/server";
import { tooMany, visitorKey } from "@/lib/eva/limit";

/*
 * A short-lived Deepgram token so the browser can stream the microphone to
 * Deepgram's speech-to-text (much more accurate than the browser's own).
 * The real key never leaves the server. Needs DEEPGRAM_API_KEY in Vercel.
 * Without it Eva falls back to the browser's speech recognition.
 */
export async function POST(request: Request) {
  const key = process.env.DEEPGRAM_API_KEY;
  if (!key) return NextResponse.json({ error: "Not configured" }, { status: 503 });

  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  if (tooMany(`stt:${visitorKey(request)}`, 40)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const grant = (body?: string) =>
    fetch("https://api.deepgram.com/v1/auth/grant", {
      method: "POST",
      headers: { Authorization: `Token ${key}`, "Content-Type": "application/json" },
      body,
    }).catch(() => null);

  let response = await grant(JSON.stringify({ ttl_seconds: 60 }));
  if (response && !response.ok && response.status === 400) response = await grant();
  if (!response?.ok) return NextResponse.json({ error: "Speech service unavailable" }, { status: 502 });

  const data = (await response.json().catch(() => ({}))) as { access_token?: string };
  if (!data.access_token) return NextResponse.json({ error: "Speech service unavailable" }, { status: 502 });
  return NextResponse.json({ token: data.access_token }, { headers: { "Cache-Control": "no-store" } });
}
