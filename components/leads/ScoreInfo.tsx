"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/*
 * The "?" next to "Opportunity Score". Hover (or tap / focus) to see what the score is based on.
 * The tip floats above everything (portal), so cards with hidden overflow don't cut it off.
 */
export default function ScoreInfo({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; above: boolean } | null>(null);

  function show() {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const width = 300;
    const left = Math.min(Math.max(12, rect.left + rect.width / 2 - width / 2), window.innerWidth - width - 12);
    const above = rect.top > 300;
    setPos({ top: above ? rect.top - 10 : rect.bottom + 10, left, above });
  }

  useEffect(() => {
    if (!pos) return;
    const hide = () => setPos(null);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    return () => {
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
    };
  }, [pos]);

  return (
    <>
      <button
        ref={ref}
        type="button"
        aria-label="What is the Opportunity Score based on?"
        onMouseEnter={show}
        onMouseLeave={() => setPos(null)}
        onFocus={show}
        onBlur={() => setPos(null)}
        onClick={(event) => {
          event.stopPropagation();
          if (pos) setPos(null);
          else show();
        }}
        className={`bl-score-info inline-flex h-4 w-4 shrink-0 cursor-help items-center justify-center rounded-full border border-current text-[10px] font-semibold leading-none text-gray-500 transition hover:text-[#3B82F6] ${className}`}
      >
        ?
      </button>
      {pos &&
        createPortal(
          <div
            role="tooltip"
            className="bl-score-tip pointer-events-none fixed z-[500] w-[300px] rounded-2xl border border-white/10 bg-[#111114]/95 p-4 text-left text-xs leading-5 text-gray-300 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.7)] backdrop-blur-xl"
            style={{ top: pos.top, left: pos.left, transform: pos.above ? "translateY(-100%)" : undefined }}
          >
            <p className="text-sm font-semibold text-white">What the Opportunity Score means</p>
            <p className="mt-1">A score from 0 to 100 for how likely this business is to need what you sell and to buy. It&apos;s based on:</p>
            <ul className="mt-2 space-y-1.5">
              <li>
                <span className="font-medium text-white">Gaps you can fix:</span> no website, a site that doesn&apos;t load or isn&apos;t
                secure, no online booking or chat, no social media.
              </li>
              <li>
                <span className="font-medium text-white">Business strength:</span> reviews and rating, since established businesses can
                afford to invest.
              </li>
              <li>
                <span className="font-medium text-white">Easy to reach:</span> email, phone and a known decision maker.
              </li>
              <li>
                <span className="font-medium text-white">Lower for</span> chains and franchises (decisions are made at headquarters) and
                businesses that may be closed.
              </li>
            </ul>
            <p className="mt-2 border-t border-white/10 pt-2 text-[11px] text-gray-400">
              80+ high opportunity · 60–79 good · under 60 lower priority. Your company profile (what you sell, who you sell to) is
              also used to judge the fit.
            </p>
          </div>,
          document.body
        )}
    </>
  );
}
