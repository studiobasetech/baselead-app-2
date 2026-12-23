"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, AudioLines, MessageSquare, Sparkles, X } from "lucide-react";
import { EvaProvider, useEva } from "@/components/eva/EvaProvider";
import EvaPanel from "@/components/eva/EvaPanel";

type Message = { role: "user" | "assistant"; text: string; links?: { label: string; href: string }[] };

const SUGGESTIONS = [
  "Who should I contact today?",
  "Show my hot leads",
  "Who opened my emails?",
  "How is my pipeline?",
];

/*
 * "Ask BaseLead AI": a side panel to ask questions about your leads.
 * Opens from the floating button, or from anywhere with
 * window.dispatchEvent(new CustomEvent("baselead:assistant", { detail: "question" })).
 */
export default function AssistantPanel() {
  return (
    <EvaProvider mode="app">
      <AssistantPanelInner />
    </EvaProvider>
  );
}

function AssistantPanelInner() {
  const eva = useEva();
  const [voice, setVoice] = useState(false);
  // On computers Eva opens as a floating window (like studiobase.tech); on phones, in the side panel.
  const [popup, setPopup] = useState(false);
  const popupRef = useRef(false);
  useEffect(() => {
    popupRef.current = popup;
  }, [popup]);

  function openEva() {
    if (window.matchMedia("(min-width: 1024px)").matches) {
      setPopup((value) => !value);
      return;
    }
    setVoice(true);
    setOpen(true);
  }
  // On phones the Calls page needs the whole screen for the dial pad.
  const onCalls = (usePathname() ?? "").startsWith("/calls");
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  function closePanel() {
    setOpen(false);
    if (eva.inCall) eva.endCall();
  }

  async function ask(question: string) {
    const text = question.trim();
    if (!text || busy) return;
    const history = messages.map(({ role, text: t }) => ({ role, text: t }));
    setMessages((current) => [...current, { role: "user", text }]);
    setInput("");
    setBusy(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text, history }),
      });
      const result = await response.json().catch(() => ({}));
      setMessages((current) => [
        ...current,
        { role: "assistant", text: result.answer || result.error || "Something went wrong. Try again.", links: result.links },
      ]);
    } catch {
      setMessages((current) => [...current, { role: "assistant", text: "I couldn't connect. Check your internet and try again." }]);
    } finally {
      setBusy(false);
    }
  }

  // Open from other parts of the app (e.g. the Today brief).
  useEffect(() => {
    function onOpen(event: Event) {
      setPopup(false);
      setVoice(false);
      setOpen(true);
      const detail = (event as CustomEvent<string | undefined>).detail;
      if (detail) void ask(detail);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (popupRef.current) setPopup(false); // minimize; the call keeps going
      else closePanel();
    }
    window.addEventListener("baselead:assistant", onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("baselead:assistant", onOpen);
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, busy]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  useEffect(() => {
    if (open) window.setTimeout(() => inputRef.current?.focus(), 150);
  }, [open]);

  return (
    <>
      {/* Floating "Talk to Eva" button — same orb as the Studio Base website */}
      {/* Eva's floating window (computers) */}
      <div
        role="dialog"
        aria-label="Eva, AI receptionist"
        aria-hidden={!popup}
        className={`bl-eva-window fixed bottom-28 right-6 z-[60] hidden h-[min(600px,calc(100dvh-8rem))] w-[390px] origin-bottom-right overflow-hidden rounded-[24px] border border-white/10 bg-[#0B0B0F]/95 shadow-[0_30px_100px_-20px_rgba(59,130,246,0.55)] backdrop-blur-xl transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] lg:block ${
          popup && !open ? "pointer-events-auto translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-6 scale-[.96] opacity-0"
        }`}
      >
        {popup && !open && <EvaPanel onClose={() => setPopup(false)} onLink={() => setPopup(false)} />}
      </div>

      {!open && (
        <div className={`${onCalls ? "max-lg:hidden " : ""}bl-assistant-fab fixed bottom-20 right-4 z-[60] flex items-center gap-3 lg:bottom-6 lg:right-6`}>
          <button
            type="button"
            onClick={openEva}
            className={`hidden items-center gap-2 rounded-full border border-white/10 bg-[#0B0B0F]/90 bl-eva-pill px-4 py-2.5 text-xs font-medium text-white shadow-[0_10px_30px_-10px_rgba(59,130,246,0.6)] backdrop-blur-md transition hover:border-blue-400/50 ${popup ? "" : "sm:flex"}`}
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" />
            </span>
            {eva.inCall ? "On call with Eva" : "Talk to Eva · AI receptionist"}
          </button>
          <button
            type="button"
            onClick={openEva}
            aria-label={popup ? "Minimize Eva" : "Talk to Eva, AI receptionist"}
            aria-expanded={popup}
            className="group relative flex h-16 w-16 items-center justify-center rounded-full border border-white/15 bg-black shadow-[0_10px_40px_-8px_rgba(59,130,246,0.85)] transition-transform hover:scale-105"
          >
            {popup ? (
              <X size={22} className="text-white" />
            ) : (
            <>
            <span className="absolute inset-1.5 overflow-hidden rounded-full">
              <span
                className={`absolute -inset-2 animate-spin rounded-full bg-[conic-gradient(from_0deg,#3b82f6,#22d3ee,#8b5cf6,#60a5fa,#3b82f6)] blur-md ${
                  eva.status === "speaking" ? "[animation-duration:2s]" : "[animation-duration:6s]"
                }`}
              />
              <span className="absolute inset-3 rounded-full bg-white/80 blur-[6px]" />
            </span>
            {eva.inCall && <span className="absolute -right-0.5 -top-0.5 h-4 w-4 rounded-full border-2 border-black bg-green-400" />}
            </>
            )}
          </button>
        </div>
      )}

      {/* Panel */}
      <div
        className={`fixed inset-0 z-[95] transition ${open ? "pointer-events-auto" : "pointer-events-none"}`}
        aria-hidden={!open}
      >
        <div
          className={`absolute inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}
          onClick={closePanel}
        />
        <aside
          className={`bl-assistant absolute bottom-0 right-0 top-0 flex w-full max-w-[420px] flex-col border-l border-white/10 text-white shadow-2xl transition-transform duration-300 ease-out ${
            open ? "translate-x-0" : "translate-x-full"
          }`}
          role="dialog"
          aria-label="Ask BaseLead AI"
        >
          <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="bl-icon-tile" style={{ "--tab": "#3B82F6" } as React.CSSProperties}>
                <Sparkles size={16} strokeWidth={2.2} />
              </span>
              <div>
                <p className="text-sm font-semibold">Ask BaseLead AI</p>
                <p className="text-[11px] text-gray-500">{voice ? "Talk with Eva, out loud" : "Answers from your own leads and emails"}</p>
              </div>
            </div>
            <div className="ml-auto mr-1 flex rounded-lg border border-white/10 p-0.5">
              <button
                type="button"
                onClick={() => {
                  if (eva.inCall) eva.endCall();
                  setVoice(false);
                }}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium transition ${!voice ? "bg-white/10 text-white" : "text-gray-500 hover:text-white"}`}
                aria-pressed={!voice}
              >
                <MessageSquare size={13} /> Chat
              </button>
              <button
                type="button"
                onClick={() => setVoice(true)}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium transition ${voice ? "bg-[#3B82F6] text-white" : "text-gray-500 hover:text-white"}`}
                aria-pressed={voice}
              >
                <AudioLines size={13} /> Voice
              </button>
            </div>
            <button type="button" onClick={closePanel} className="rounded-lg p-1.5 text-gray-500 hover:text-white" aria-label="Close">
              <X size={18} />
            </button>
          </header>

          {voice ? (
            <div className="min-h-0 flex-1">
              <EvaPanel embedded onLink={closePanel} />
            </div>
          ) : (
          <>
          <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
            {messages.length === 0 && (
              <div>
                <p className="text-sm text-gray-300">Hi! Ask me anything about your leads, emails and deals.</p>
                <div className="mt-4 grid gap-2">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => void ask(suggestion)}
                      className="rounded-xl border border-white/10 px-3.5 py-2.5 text-left text-sm text-gray-300 transition hover:border-[#3B82F6]/40 hover:bg-[#3B82F6]/[0.06] hover:text-white"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) =>
              message.role === "user" ? (
                <div key={index} className="flex justify-end">
                  <p className="max-w-[85%] rounded-2xl rounded-br-md bg-[#3B82F6] px-3.5 py-2.5 text-sm text-white">{message.text}</p>
                </div>
              ) : (
                <div key={index} className="max-w-[92%]">
                  <p className="whitespace-pre-wrap rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.03] px-3.5 py-3 text-sm leading-6 text-gray-200">
                    <RichText text={message.text} />
                  </p>
                  {message.links && message.links.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {message.links.map((link) => (
                        <Link
                          key={link.href + link.label}
                          href={link.href}
                          onClick={closePanel}
                          className="rounded-full border border-[#3B82F6]/30 bg-[#3B82F6]/[0.06] px-2.5 py-1 text-[11px] font-medium text-[#3B82F6] transition hover:bg-[#3B82F6]/15"
                        >
                          {link.label} →
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )
            )}

            {busy && (
              <div className="flex items-center gap-1.5 px-1 text-gray-500" aria-label="Thinking">
                <span className="bl-dot h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
                <span className="bl-dot h-1.5 w-1.5 rounded-full bg-[#3B82F6]" style={{ animationDelay: "150ms" }} />
                <span className="bl-dot h-1.5 w-1.5 rounded-full bg-[#3B82F6]" style={{ animationDelay: "300ms" }} />
              </div>
            )}
          </div>

          <form
            className="border-t border-white/10 p-4"
            onSubmit={(event) => {
              event.preventDefault();
              void ask(input);
            }}
          >
            <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-2 focus-within:border-[#3B82F6]/50">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void ask(input);
                  }
                }}
                rows={1}
                placeholder="Ask about a lead, your pipeline…"
                className="max-h-32 min-h-[36px] flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-white outline-none placeholder:text-gray-600"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#3B82F6] text-white transition hover:bg-[#2F74E8] disabled:opacity-40"
                aria-label="Send"
              >
                <ArrowUp size={16} />
              </button>
            </div>
          </form>
          </>
          )}
        </aside>
      </div>
    </>
  );
}

/** Light markdown for AI answers: **bold** and "* " / "- " bullets, without showing the symbols. */
function RichText({ text }: { text: string }) {
  const lines = text.replace(/\r/g, "").split("\n");
  return (
    <>
      {lines.map((line, index) => {
        const bullet = /^\s*[*\-•]\s+/.test(line);
        const body = line.replace(/^\s*[*\-•]\s+/, "").replace(/^#{1,6}\s+/, "");
        const parts = body.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
        return (
          <span key={index} className={bullet ? "flex gap-2" : "block"}>
            {bullet && <span aria-hidden className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-current opacity-60" />}
            <span>
              {parts.map((part, i) =>
                part.startsWith("**") && part.endsWith("**") ? (
                  <strong key={i} className="font-semibold text-white">
                    {part.slice(2, -2)}
                  </strong>
                ) : (
                  <span key={i}>{part.replace(/\*\*/g, "")}</span>
                )
              )}
              {!body && "\u00a0"}
            </span>
          </span>
        );
      })}
    </>
  );
}
