"use client";

import { useEffect } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { NATIVE_SCHEME } from "@/lib/native";

export default function OAuthDone({ path, error }: { path: string; error: string | null }) {
  const target = new URL(path, "https://x.invalid");
  if (error) target.searchParams.set("error", error);
  const appLink = `${NATIVE_SCHEME}://open?path=${encodeURIComponent(target.pathname + target.search)}`;

  // Jump straight back into the app.
  useEffect(() => {
    const timer = setTimeout(() => window.location.assign(appLink), 400);
    return () => clearTimeout(timer);
  }, [appLink]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#050505] px-6 text-center text-white">
      <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#0B0B0D] p-8">
        {error ? (
          <XCircle className="mx-auto text-[#F87171]" size={44} />
        ) : (
          <CheckCircle2 className="mx-auto text-[#22C55E]" size={44} />
        )}
        <h1 className="mt-4 text-xl font-semibold">{error ? "Couldn't connect" : "Connected"}</h1>
        <p className="mt-2 text-sm text-gray-400">{error || "Your account is connected. Go back to BaseLead to continue."}</p>
        <a href={appLink} className="mt-6 block rounded-xl bg-[#3B82F6] py-3 text-sm font-semibold text-white">
          Return to BaseLead
        </a>
      </div>
    </main>
  );
}
