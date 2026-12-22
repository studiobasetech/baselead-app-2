import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getWorkspaceAccess } from "@/lib/workspace";
import { askAiJson, isAiConfigured } from "@/lib/ai";
import { contextForAi, loadWorkspaceContext, ruleAnswer } from "@/lib/assistant";
import { appPrompt, sitePrompt } from "@/lib/eva/knowledge";
import { tooMany, visitorKey } from "@/lib/eva/limit";

export const maxDuration = 30;

type Msg = { role: "user" | "model"; text: string };

/*
 * Eva's answers.
 *   mode "site": public website visitors (BaseLead's receptionist).
 *   mode "app":  signed-in users; answers from their own workspace (voice of Ask BaseLead).
 * Body: { mode, lang, messages: [{ role: "user" | "model", text }] }
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { mode?: string; lang?: string; messages?: Msg[] };
  const mode = body.mode === "app" ? "app" : "site";
  const lang = body.lang === "es" ? "es" : "en";
  const messages = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => m && typeof m.text === "string" && (m.role === "user" || m.role === "model"))
    .slice(-12)
    .map((m) => ({ role: m.role, text: m.text.replace(/\s+/g, " ").trim().slice(0, 800) }));
  const question = [...messages].reverse().find((m) => m.role === "user")?.text;
  if (!question) return NextResponse.json({ error: "No question" }, { status: 400 });

  if (tooMany(`chat:${visitorKey(request)}`, mode === "app" ? 40 : 20)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }
  if (!isAiConfigured()) return NextResponse.json({ error: "AI unavailable" }, { status: 503 });

  const transcript = messages.map((m) => `${m.role === "user" ? (mode === "app" ? "User" : "Visitor") : "Eva"}: ${m.text}`).join("\n");

  try {
    if (mode === "site") {
      const out = await askAiJson<{ reply?: string; offerBooking?: boolean; wantsToBook?: boolean }>(
        `Conversation so far:\n${transcript}\n\nWrite Eva's next answer.`,
        { system: sitePrompt(lang), maxTokens: 300 }
      );
      const reply = String(out.reply || "").replace(/[*_#`]/g, "").trim().slice(0, 600);
      if (!reply) throw new Error("empty");
      return NextResponse.json({ reply, offerBooking: !!out.offerBooking, wantsToBook: !!out.wantsToBook });
    }

    const supabase = await createClient();
    const access = await getWorkspaceAccess(supabase);
    if (!access) return NextResponse.json({ error: "Please sign in." }, { status: 401 });

    const context = await loadWorkspaceContext(supabase, access);
    const rules = ruleAnswer(question, context);
    const out = await askAiJson<{ reply?: string }>(
      `Workspace data (JSON):\n${JSON.stringify(contextForAi(context))}\n\nConversation so far:\n${transcript}\n\nWrite Eva's next answer.`,
      { system: appPrompt(lang), maxTokens: 350 }
    );
    const reply = String(out.reply || "").replace(/[*_#`]/g, "").trim().slice(0, 700);
    if (!reply) throw new Error("empty");
    return NextResponse.json({ reply, offerBooking: false, wantsToBook: false, links: rules.links });
  } catch (error) {
    console.warn("Eva AI error:", error);
    return NextResponse.json({ error: "AI unavailable" }, { status: 502 });
  }
}
