"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { EvaProvider, useEva } from "./EvaProvider";
import EvaPanel from "./EvaPanel";

/* Floating "Talk to Eva" button + popup on the public website. */
function EvaWidget() {
  const { widgetOpen, setWidgetOpen, inCall, status, lang } = useEva();
  const tr = (en: string, es: string) => (lang === "es" ? es : en);

  useEffect(() => {
    if (!widgetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setWidgetOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [widgetOpen, setWidgetOpen]);

  return (
    <>
      <div
        role="dialog"
        aria-label={tr("Eva, AI receptionist", "Eva, recepcionista IA")}
        aria-hidden={!widgetOpen}
        className={`bl-stay-dark fixed inset-x-3 bottom-24 z-[60] h-[min(560px,calc(100dvh-7.5rem))] origin-bottom-right overflow-hidden rounded-[24px] border border-white/10 bg-[#0B0B0F]/95 shadow-[0_30px_100px_-20px_rgba(59,130,246,0.55)] backdrop-blur-xl transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] sm:inset-x-auto sm:right-6 sm:h-[min(600px,calc(100dvh-8rem))] sm:w-[390px] ${
          widgetOpen ? "pointer-events-auto translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-6 scale-[.96] opacity-0"
        }`}
      >
        <EvaPanel onClose={() => setWidgetOpen(false)} />
      </div>

      <div className="fixed bottom-5 right-4 z-[60] flex items-center gap-3 sm:bottom-6 sm:right-6">
        {!widgetOpen && (
          <button
            type="button"
            onClick={() => setWidgetOpen(true)}
            className="hidden items-center gap-2 rounded-full border border-white/10 bg-[#0B0B0F]/90 bl-stay-dark px-4 py-2.5 text-xs font-medium text-white shadow-[0_10px_30px_-10px_rgba(59,130,246,0.6)] backdrop-blur-md transition hover:border-blue-400/50 sm:flex"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" />
            </span>
            {inCall ? tr("On call with Eva", "En llamada con Eva") : tr("Talk to Eva · AI receptionist", "Habla con Eva · recepcionista IA")}
          </button>
        )}
        <button
          type="button"
          onClick={() => setWidgetOpen(!widgetOpen)}
          aria-label={widgetOpen ? tr("Minimize Eva", "Minimizar a Eva") : tr("Talk to Eva, our AI receptionist", "Habla con Eva, nuestra recepcionista IA")}
          aria-expanded={widgetOpen}
          className="group relative flex h-16 w-16 items-center justify-center rounded-full border border-white/15 bg-black shadow-[0_10px_40px_-8px_rgba(59,130,246,0.85)] transition-transform hover:scale-105"
        >
          {widgetOpen ? (
            <X size={22} className="text-white" />
          ) : (
            <>
              <span className="absolute inset-1.5 overflow-hidden rounded-full">
                <span
                  className={`absolute -inset-2 animate-spin rounded-full bg-[conic-gradient(from_0deg,#3b82f6,#22d3ee,#8b5cf6,#60a5fa,#3b82f6)] blur-md ${
                    status === "speaking" ? "[animation-duration:2s]" : "[animation-duration:6s]"
                  }`}
                />
                <span className="absolute inset-3 rounded-full bg-white/80 blur-[6px]" />
              </span>
              {inCall && <span className="absolute -right-0.5 -top-0.5 h-4 w-4 rounded-full border-2 border-black bg-green-400" />}
            </>
          )}
        </button>
      </div>
    </>
  );
}

export default function SiteEva() {
  return (
    <EvaProvider mode="site">
      <EvaWidget />
    </EvaProvider>
  );
}
