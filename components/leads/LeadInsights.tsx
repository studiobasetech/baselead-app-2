"use client";

import { useEffect, useState } from "react";
import { Building2, CalendarClock, Clock3, Factory, History, Mail, NotebookPen, Phone, Users } from "lucide-react";

type Insights = {
  timezoneLabel: string | null;
  localTime: string | null;
  openNow: boolean | null;
  today: string | null;
  closes: string | null;
  nextOpen: string | null;
  hours: { day: string; hours: string }[] | null;
  hoursListed: boolean;
  bestTime: string;
  yearsInBusiness: { since: number; years: number; source: string } | null;
  size: { employees: string; locations: string } | null;
  industry: string;
  type: string | null;
  contactedBy: { userId: string; name: string; isYou: boolean; channels: string[]; touches: number; lastAt: string }[];
};

const ago = (iso: string) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  return new Date(iso).toLocaleDateString([], { month: "short", day: "numeric" });
};

const Row = ({ icon: Icon, label, children }: { icon: typeof Clock3; label: string; children: React.ReactNode }) => (
  <div className="flex items-start gap-3 py-2.5">
    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#3B82F6]/10 text-[#3B82F6]">
      <Icon size={14} />
    </span>
    <div className="min-w-0 flex-1">
      <p className="text-[11px] uppercase tracking-wider text-gray-500">{label}</p>
      <div className="mt-0.5 text-sm text-gray-200">{children}</div>
    </div>
  </div>
);

/** Business details for any B2B sale: hours & local time, best time to call, age, size, industry, who has contacted them. */
export default function LeadInsights({ leadId, compact = false }: { leadId: string; compact?: boolean }) {
  const [data, setData] = useState<Insights | null>(null);
  const [loading, setLoading] = useState(true);
  const [showWeek, setShowWeek] = useState(false);

  useEffect(() => {
    let alive = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    const load = () =>
      fetch(`/api/leads/${leadId}/insights`, { cache: "no-store" })
        .then((response) => (response.ok ? response.json() : null))
        .then((result) => alive && setData(result))
        .catch(() => undefined)
        .finally(() => alive && setLoading(false));
    void load();
    // Keep "open now" and "who contacted" current.
    const refresh = () => void load();
    window.addEventListener("baselead:data-changed", refresh);
    const timer = window.setInterval(refresh, 5 * 60000);
    return () => {
      alive = false;
      window.removeEventListener("baselead:data-changed", refresh);
      window.clearInterval(timer);
    };
  }, [leadId]);


  return (
    <section className={`bl-lead-insights rounded-xl border border-white/10 bg-[#0D0D0D] ${compact ? "p-3" : "p-4"}`}>
      <div className="flex items-center justify-between">
        <p className="text-base font-medium text-white">Business details</p>
        {data?.localTime && (
          <span className="text-xs text-gray-500">
            {data.localTime} their time{data.timezoneLabel ? ` · ${data.timezoneLabel}` : ""}
          </span>
        )}
      </div>

      {loading && !data ? (
        <div className="mt-3 space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-9 animate-pulse rounded-lg bg-white/[0.04]" />
          ))}
        </div>
      ) : !data ? (
        <p className="mt-3 text-sm text-gray-500">Details aren&apos;t available right now.</p>
      ) : (
        <div className="mt-1 divide-y divide-white/[0.06]">
          <Row icon={Clock3} label="Opening hours">
            {data.hoursListed ? (
              <>
                <span className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      data.openNow ? "bg-[#22C55E]/12 text-[#22C55E]" : "bg-[#F22F46]/10 text-[#F22F46]"
                    }`}
                  >
                    {data.openNow ? "Open now" : "Closed now"}
                  </span>
                  <span className="text-gray-300">{data.openNow ? data.closes || data.today : data.nextOpen || "Closed today"}</span>
                </span>
                <button type="button" onClick={() => setShowWeek((v) => !v)} className="mt-1 text-xs text-[#3B82F6] hover:underline">
                  {showWeek ? "Hide week" : "See the whole week"}
                </button>
                {showWeek && data.hours && (
                  <ul className="mt-1.5 space-y-0.5 text-xs text-gray-400">
                    {data.hours.map((day) => (
                      <li key={day.day} className="flex justify-between gap-3">
                        <span>{day.day}</span>
                        <span className="text-right text-gray-300">{day.hours}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <span className="text-gray-400">Not listed on the business map</span>
            )}
          </Row>

          <Row icon={CalendarClock} label="Best time to call">
            {data.bestTime}
            {!data.hoursListed && <span className="block text-xs text-gray-500">Based on typical business hours</span>}
          </Row>

          <Row icon={History} label="Years in business">
            {data.yearsInBusiness ? (
              <>
                {data.yearsInBusiness.years < 1 ? "Less than a year" : `About ${data.yearsInBusiness.years} ${data.yearsInBusiness.years === 1 ? "year" : "years"}`}
                <span className="block text-xs text-gray-500">
                  Website since {data.yearsInBusiness.since}
                  {data.yearsInBusiness.years < 2 ? " · new business, likely still choosing suppliers" : ""}
                </span>
              </>
            ) : (
              <span className="text-gray-400">Unknown (no website of their own)</span>
            )}
          </Row>

          <Row icon={Users} label="Company size">
            {data.size ? (
              <>
                {data.size.employees === "unknown" ? "Employees unknown" : `${data.size.employees} employees`} ·{" "}
                {data.size.locations === "1" ? "1 location" : `${data.size.locations} locations`}
                <span className="block text-xs text-gray-500">Estimated by AI</span>
              </>
            ) : (
              <span className="text-gray-400">Not enough information yet</span>
            )}
          </Row>

          <Row icon={Factory} label="Industry">
            {data.industry}
            {data.type && data.type.toLowerCase() !== data.industry.toLowerCase() && (
              <span className="block text-xs text-gray-500">
                <Building2 size={11} className="mr-1 inline" />
                {data.type}
              </span>
            )}
          </Row>

          <Row icon={Users} label="Contacted by">
            {data.contactedBy.length === 0 ? (
              <span className="text-gray-400">No one on your team yet</span>
            ) : (
              <ul className="space-y-1.5">
                {data.contactedBy.map((rep) => (
                  <li key={rep.userId} className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate">
                      {rep.name}
                      {rep.isYou && <span className="text-gray-500"> (you)</span>}
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5 text-xs text-gray-500">
                      {rep.channels.includes("call") && <Phone size={12} />}
                      {rep.channels.includes("email") && <Mail size={12} />}
                      {rep.channels.includes("note") && <NotebookPen size={12} />}
                      {ago(rep.lastAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Row>
        </div>
      )}
    </section>
  );
}
