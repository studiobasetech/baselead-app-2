"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, KeyRound, Loader2, ShieldAlert, Trash2, X } from "lucide-react";
import { supabase } from "@/components/lib/supabase";

/*
 * Delete selected leads with three confirmations:
 *  1. Review what will be deleted
 *  2. Type DELETE
 *  3. Enter your password (Google/Apple accounts: type your account email)
 */
export default function DeleteLeadsDialog({
  ids,
  onClose,
  onDeleted,
}: {
  ids: string[];
  onClose: () => void;
  onDeleted: (deletedIds: string[], count: number) => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [typed, setTyped] = useState("");
  const [secret, setSecret] = useState("");
  const [hasPassword, setHasPassword] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const count = ids.length;
  const plural = count === 1 ? "lead" : "leads";

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      const meta = data.user?.app_metadata ?? {};
      const providers = ((meta.providers as string[] | undefined) ?? [meta.provider as string]).filter(Boolean);
      setHasPassword(providers.includes("email"));
    });
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && !busy && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  async function confirmDelete() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/leads/delete-selected", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, confirm: "DELETE", ...(hasPassword ? { password: secret } : { email: secret }) }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string; deleted?: number };
      if (!response.ok) throw new Error(data.error || "Could not delete the leads.");
      onDeleted(ids, data.deleted ?? count);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the leads.");
      setBusy(false);
    }
  }

  const steps = ["Review", "Confirm", hasPassword ? "Password" : "Verify"];

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`Delete ${count} ${plural}`}>
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#F22F46]/30 bg-[#0D0D0D] shadow-[0_30px_80px_-20px_rgba(242,47,70,0.35)]">
        <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F22F46]/12 text-[#F22F46]">
              <Trash2 size={18} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-white">
                Delete {count} {plural}
              </h2>
              <p className="text-xs text-gray-500">This can&apos;t be undone.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} disabled={busy} className="rounded-lg p-1.5 text-gray-500 hover:bg-white/5 hover:text-white" aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 px-5 pt-4">
          {steps.map((label, index) => {
            const n = index + 1;
            const active = n === step;
            const done = n < step;
            return (
              <div key={label} className="flex flex-1 items-center gap-2">
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                    done ? "bg-[#F22F46] text-white" : active ? "border border-[#F22F46] text-[#F22F46]" : "border border-white/15 text-gray-500"
                  }`}
                >
                  {n}
                </span>
                <span className={`text-xs ${active ? "text-white" : "text-gray-500"}`}>{label}</span>
                {n < 3 && <span className="h-px flex-1 bg-white/10" />}
              </div>
            );
          })}
        </div>

        <div className="space-y-4 px-5 py-5">
          {step === 1 && (
            <>
              <div className="flex gap-3 rounded-xl border border-[#F22F46]/25 bg-[#F22F46]/[0.06] p-3.5">
                <AlertTriangle size={18} className="mt-0.5 shrink-0 text-[#F22F46]" />
                <div className="text-sm leading-6 text-gray-300">
                  You&apos;re about to permanently delete <strong className="text-white">{count} {plural}</strong>, together with
                  their emails, notes, contacts, tasks, meetings and sequence steps. Proposals and call recordings are kept, without the lead.
                </div>
              </div>
              <p className="text-xs leading-5 text-gray-500">Tip: if you only want them out of the way, export them first (Export button).</p>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-gray-300 hover:text-white">
                  Cancel
                </button>
                <button type="button" onClick={() => setStep(2)} className="bl-no-shine rounded-xl bg-[#F22F46] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#d92a3f]">
                  Continue
                </button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <label className="block text-sm text-gray-300">
                Type <strong className="font-mono text-white">DELETE</strong> to confirm
                <input
                  autoFocus
                  value={typed}
                  onChange={(event) => setTyped(event.target.value)}
                  className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-3.5 font-mono text-sm text-white outline-none focus:border-[#F22F46]/60"
                  placeholder="DELETE"
                  autoComplete="off"
                />
              </label>
              <div className="flex justify-between gap-2">
                <button type="button" onClick={() => setStep(1)} className="rounded-xl px-3 py-2.5 text-sm text-gray-400 hover:text-white">
                  Back
                </button>
                <button
                  type="button"
                  disabled={typed.trim() !== "DELETE"}
                  onClick={() => setStep(3)}
                  className="bl-no-shine rounded-xl bg-[#F22F46] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#d92a3f] disabled:opacity-40"
                >
                  Yes, continue
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (secret && !busy) void confirmDelete();
              }}
              className="space-y-4"
            >
              <label className="block text-sm text-gray-300">
                <span className="flex items-center gap-2">
                  {hasPassword ? <KeyRound size={14} /> : <ShieldAlert size={14} />}
                  {hasPassword ? "Enter your BaseLead password" : "You sign in with Google or Apple. Type your account email"}
                </span>
                <input
                  autoFocus
                  type={hasPassword ? "password" : "email"}
                  value={secret}
                  onChange={(event) => setSecret(event.target.value)}
                  className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-3.5 text-sm text-white outline-none focus:border-[#F22F46]/60"
                  autoComplete={hasPassword ? "current-password" : "email"}
                />
              </label>
              {error && <p className="rounded-lg border border-[#F22F46]/30 bg-[#F22F46]/10 px-3 py-2 text-xs text-[#F22F46]">{error}</p>}
              <div className="flex justify-between gap-2">
                <button type="button" onClick={() => setStep(2)} disabled={busy} className="rounded-xl px-3 py-2.5 text-sm text-gray-400 hover:text-white">
                  Back
                </button>
                <button
                  type="submit"
                  disabled={!secret || busy}
                  className="bl-no-shine inline-flex items-center gap-2 rounded-xl bg-[#F22F46] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#d92a3f] disabled:opacity-40"
                >
                  {busy ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                  Delete {count} {plural} permanently
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
