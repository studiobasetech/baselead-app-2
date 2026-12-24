import { NextResponse } from "next/server";
import { tooMany, visitorKey } from "@/lib/eva/limit";

/*
 * Eva's voice (Deepgram Aura-2: Thalia in English, Celeste in Spanish), streamed
 * so she starts talking while the audio is still arriving.
 * GET /api/eva/tts?lang=en|es&text=...   Needs DEEPGRAM_API_KEY (Vercel → Environment Variables).
 * Without the key Eva still works; her answers show as text only.
 */
const VOICES = { en: "thalia", es: "celeste" } as const;
const PREVIEW_VOICES = {
  en: ["thalia", "apollo", "arcas", "aries", "atlas", "draco", "hermes", "hyperion", "jupiter", "mars", "neptune", "odysseus", "orion", "orpheus", "pluto", "saturn", "zeus"],
  es: ["celeste", "alvaro", "aquila", "javier", "nestor", "sirio", "valerio", "luciano"],
} as const;

export async function GET(request: Request) {
  const key = process.env.DEEPGRAM_API_KEY;
  if (!key) return NextResponse.json({ error: "Voice not configured" }, { status: 503 });

  const url = new URL(request.url);
  const lang = url.searchParams.get("lang") === "es" ? "es" : "en";
  const text = (url.searchParams.get("text") || "").replace(/\s+/g, " ").trim().slice(0, 700);
  if (!text) return NextResponse.json({ error: "No text" }, { status: 400 });

  // Only from BaseLead's own pages.
  const referer = request.headers.get("referer") || "";
  if (referer && !referer.startsWith(url.origin)) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  if (tooMany(`tts:${visitorKey(request)}`, 90)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  // Optional ?voice= to preview another Aura-2 voice (only names on this list).
  const asked = (url.searchParams.get("voice") || "").toLowerCase();
  const voice = (PREVIEW_VOICES[lang] as readonly string[]).includes(asked)
    ? asked
    : (lang === "es" ? process.env.EVA_VOICE_ES : process.env.EVA_VOICE_EN) || VOICES[lang];
  const response = await fetch(`https://api.deepgram.com/v1/speak?model=aura-2-${voice}-${lang}&encoding=mp3`, {
    method: "POST",
    headers: { Authorization: `Token ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  }).catch(() => null);

  if (!response?.ok || !response.body) return NextResponse.json({ error: "Voice unavailable" }, { status: 502 });
  return new Response(response.body, {
    headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=604800" },
  });
}
