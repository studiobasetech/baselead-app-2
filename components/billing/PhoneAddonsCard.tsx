"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Clock3, Phone, PhoneCall, Zap } from "lucide-react";

import { PHONE_ADDONS, PHONE_MINUTES_PACK, PHONE_OVERAGE_PER_MINUTE, type PhoneAddonKind, type PlanName } from "@/lib/plans";
import { isNativeApp, openInSystemBrowser } from "@/lib/native";

type OwnedAddon = { kind: PhoneAddonKind; quantity: number; applies: boolean };

const ICONS: Record<PhoneAddonKind, typeof Phone> = {
  starter_phone: Phone,
  extra_line: PhoneCall,
  power_line: Zap,
};

async function openUrl(url: string) {
  // In the phone app, payments open in the browser (App Store rules).
  if (isNativeApp()) await openInSystemBrowser(url);
  else window.location.assign(url);
}

/* Phone add-ons on the Billing page: what the plan can add, and what's already on. */
export default function PhoneAddonsCard({
  plan,
  onToast,
}: {
  plan: PlanName | string;
  onToast: (message: string) => void;
}) {
  const [owned, setOwned] = useState<OwnedAddon[]>([]);
  const [canBuy, setCanBuy] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/phone/addons", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return;
        const data = await response.json();
        setOwned(Array.isArray(data.addons) ? data.addons : []);
        setCanBuy(Boolean(data.paidAndActive));
      })
      .catch(() => undefined);
  }, []);

  async function buy(kind: PhoneAddonKind) {
    setBusy(kind);
    try {
      const response = await fetch("/api/phone/addons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind }),
      });
      const data = await response.json().catch(() => ({}));
      if (data.url) await openUrl(data.url);
      else onToast(data.error || "Could not open checkout.");
    } finally {
      setBusy(null);
    }
  }

  async function manage() {
    setBusy("manage");
    try {
      const response = await fetch("/api/phone/addons/manage", { method: "POST" });
      const data = await response.json().catch(() => ({}));
      if (data.url) await openUrl(data.url);
      else onToast(data.error || "Could not open billing.");
    } finally {
      setBusy(null);
    }
  }

  const addons = Object.values(PHONE_ADDONS);
  const hasOwned = owned.some((addon) => addon.quantity > 0);

  return (
    <div className="bl-card rounded-2xl border border-white/10 bg-[#0D0D0D] p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#22C55E]/15 text-[#22C55E]">
            <Phone size={18} />
          </span>
          <div>
            <h3 className="text-base font-semibold text-white">Phone add-ons</h3>
            <p className="mt-0.5 text-xs text-gray-500">
              More lines and minutes for calling leads in the USA and Canada. Billed monthly, cancel anytime.
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {hasOwned && (
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void manage()}
              className="whitespace-nowrap rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-gray-300 transition hover:border-white/20 hover:text-white disabled:opacity-50"
            >
              Manage add-ons
            </button>
          )}
          <Link
            href="/calls?tab=setup"
            className="whitespace-nowrap rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-gray-300 transition hover:border-white/20 hover:text-white"
          >
            Phone setup
          </Link>
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-3">
        {addons.map((addon) => {
          const Icon = ICONS[addon.kind];
          const forPlan = addon.plans.includes(plan as PlanName);
          const mine = owned.find((item) => item.kind === addon.kind && item.quantity > 0);
          const oneOnly = addon.kind === "starter_phone";

          return (
            <div
              key={addon.kind}
              className={`flex flex-col rounded-xl border p-4 ${
                forPlan ? "border-white/10 bg-[#101010]" : "border-white/5 bg-[#0A0A0A] opacity-60"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Icon size={15} className="text-[#22C55E]" />
                  {addon.name}
                </span>
                {mine && (
                  <span className="rounded-full bg-[#22C55E]/15 px-2 py-0.5 text-[10px] font-semibold text-[#22C55E]">
                    {mine.quantity > 1 ? `On × ${mine.quantity}` : "On"}
                  </span>
                )}
              </div>
              <p className="mt-2 text-2xl font-semibold text-white">
                ${addon.price}
                <span className="text-xs font-normal text-gray-500">/month</span>
              </p>
              <p className="mt-1 flex-1 text-xs leading-5 text-gray-400">{addon.description}</p>
              <p className="mt-2 text-[10px] uppercase tracking-wide text-gray-600">
                {addon.plans.join(" & ")} plan{addon.plans.length > 1 ? "s" : ""}
              </p>

              {forPlan ? (
                <button
                  type="button"
                  disabled={busy !== null || !canBuy || (oneOnly && Boolean(mine))}
                  onClick={() => void buy(addon.kind)}
                  className="mt-3 flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#22C55E] text-xs font-semibold text-black transition hover:bg-[#2FD46B] disabled:cursor-not-allowed disabled:bg-white/[0.05] disabled:text-gray-500"
                >
                  {oneOnly && mine ? (
                    <>
                      <Check size={13} /> Active
                    </>
                  ) : busy === addon.kind ? (
                    "Opening…"
                  ) : mine ? (
                    "Add another"
                  ) : (
                    "Add"
                  )}
                </button>
              ) : (
                <p className="mt-3 flex h-10 items-center justify-center rounded-lg border border-white/5 text-[11px] text-gray-600">
                  Not on your plan
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-col gap-2 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3 text-xs text-gray-400 sm:flex-row sm:items-center sm:gap-6">
        <span className="flex items-center gap-2">
          <Clock3 size={13} className="text-[#3B82F6]" />
          {`Extra minutes: ${PHONE_MINUTES_PACK.minutes.toLocaleString()} for $${PHONE_MINUTES_PACK.price}, one time (Calls → Phone setup)`}
        </span>
        <span>{`Or turn on automatic overage at $${PHONE_OVERAGE_PER_MINUTE.toFixed(2)}/minute with a spending cap.`}</span>
      </div>

      {!canBuy && (
        <p className="mt-3 text-[11px] text-gray-600">
          Add-ons can be bought once your subscription is active (not during the free trial).
        </p>
      )}
    </div>
  );
}
