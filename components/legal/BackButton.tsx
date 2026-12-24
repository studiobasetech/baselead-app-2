"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

/** Goes back to the page the visitor came from (the app or the landing page); home if opened directly. */
export default function BackButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        const cameFromHere = document.referrer && new URL(document.referrer).origin === window.location.origin;
        if (cameFromHere && window.history.length > 1) router.back();
        else router.push("/");
      }}
      className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-2 pl-3 pr-4 text-sm text-gray-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
      aria-label="Go back"
    >
      <ArrowLeft size={16} />
      Back
    </button>
  );
}
