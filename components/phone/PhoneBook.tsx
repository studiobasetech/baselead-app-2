"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { BookOpen, Building2, ExternalLink, Mail, MapPin, Phone, Search, UserRound } from "lucide-react";
import { supabase } from "@/components/lib/supabase";
import { usePlan } from "@/components/plans/PlanProvider";
import CallButton from "@/components/phone/CallButton";
import { formatPhone } from "@/components/phone/PhoneDialer";

/*
 * Phonebook: an address book of every saved lead that has a phone number,
 * plus the people (contacts) found for each lead. It updates by itself when
 * leads are added or changed anywhere in the app.
 */

type Person = { id: string; name: string; title: string | null; phone: string; email: string | null };

type Entry = {
  id: string;
  company: string;
  contact: string | null;
  phone: string | null;
  email: string | null;
  city: string | null;
  category: string | null;
  status: string | null;
  people: Person[];
};

const LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "#"];

const STATUS: Record<string, string> = {
  new: "New Lead",
  contacted: "Contacted",
  responded: "Responded",
  meeting: "Meeting",
  qualified: "Qualified",
  proposal: "Proposal",
  negotiation: "Negotiation",
  won: "Won",
  lost: "Lost",
  nurture: "Nurture",
  pipeline: "In pipeline",
};

function letterOf(text: string) {
  const first = text.trim().charAt(0).toUpperCase();
  const plain = first.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return /[A-Z]/.test(plain) ? plain : "#";
}

function str(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function firstPhone(row: Record<string, unknown>) {
  if (Array.isArray(row.phone_numbers)) {
    const found = (row.phone_numbers as unknown[]).map(str).find(Boolean);
    if (found) return found;
  }
  return str(row.phone);
}

function firstEmail(row: Record<string, unknown>) {
  if (Array.isArray(row.email_addresses)) {
    const found = (row.email_addresses as unknown[]).map(str).find(Boolean);
    if (found) return found;
  }
  return str(row.email);
}

export default function PhoneBook() {
  const { companyId } = usePlan();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [letter, setLetter] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [flip, setFlip] = useState(0);

  const load = useCallback(async () => {
    if (!companyId) return;
    const [leadRows, contactRows] = await Promise.all([
      supabase.from("leads").select("*").eq("company_id", companyId).order("company", { ascending: true }).limit(5000),
      supabase.from("lead_contacts").select("id, lead_id, full_name, first_name, last_name, title, phone, email").eq("company_id", companyId).limit(10000),
    ]);

    const peopleByLead = new Map<string, Person[]>();
    for (const row of (contactRows.data ?? []) as Record<string, unknown>[]) {
      const phone = str(row.phone);
      const leadId = str(row.lead_id);
      if (!phone || !leadId) continue;
      const name = str(row.full_name) || [str(row.first_name), str(row.last_name)].filter(Boolean).join(" ") || "Contact";
      const list = peopleByLead.get(leadId) ?? [];
      list.push({ id: String(row.id), name, title: str(row.title), phone, email: str(row.email) });
      peopleByLead.set(leadId, list);
    }

    const list: Entry[] = [];
    for (const row of (leadRows.data ?? []) as Record<string, unknown>[]) {
      const id = String(row.id);
      const phone = firstPhone(row);
      const people = peopleByLead.get(id) ?? [];
      if (!phone && people.length === 0) continue;
      const raw = (row.raw_data ?? {}) as Record<string, unknown>;
      list.push({
        id,
        company: str(row.company) || str(row.name) || "Unnamed business",
        contact: (() => {
          const person = str(row.contact_name) || (str(row.company) ? str(row.name) : null);
          const company = str(row.company) || str(row.name) || "";
          return person && person.toLowerCase() !== company.toLowerCase() ? person : null;
        })(),
        phone,
        email: firstEmail(row),
        city: str(row.city) || str(row.location) || str(raw.city),
        category: str(row.category) || str(row.industry) || str(raw.category),
        status: str(row.status),
        people,
      });
    }
    list.sort((a, b) => a.company.localeCompare(b.company, undefined, { sensitivity: "base" }));
    setEntries(list);
    setLoading(false);
  }, [companyId]);

  // First load, then stay up to date: new or changed leads anywhere in the app, or coming back to the tab.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    const refresh = () => void load();
    const onVisible = () => document.visibilityState === "visible" && refresh();
    window.addEventListener("baselead:data-changed", refresh);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisible);
    const timer = window.setInterval(refresh, 60000);
    return () => {
      window.removeEventListener("baselead:data-changed", refresh);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(timer);
    };
  }, [load]);

  const byLetter = useMemo(() => {
    const map = new Map<string, Entry[]>();
    for (const entry of entries) {
      const key = letterOf(entry.company);
      map.set(key, [...(map.get(key) ?? []), entry]);
    }
    return map;
  }, [entries]);

  const searching = query.trim().length > 0;
  const activeLetter = letter && byLetter.has(letter) ? letter : LETTERS.find((item) => byLetter.has(item)) ?? "A";

  const visible = useMemo(() => {
    if (!searching) return byLetter.get(activeLetter) ?? [];
    const needle = query.trim().toLowerCase();
    const digits = needle.replace(/\D/g, "");
    return entries.filter((entry) => {
      const text = [entry.company, entry.contact, entry.city, entry.category, ...entry.people.map((p) => p.name)].join(" ").toLowerCase();
      const phones = [entry.phone, ...entry.people.map((p) => p.phone)].join(" ").replace(/\D/g, "");
      return text.includes(needle) || (digits.length >= 3 && phones.includes(digits));
    });
  }, [searching, byLetter, activeLetter, query, entries]);

  const selected = visible.find((entry) => entry.id === selectedId) ?? visible[0] ?? null;

  function openLetter(next: string) {
    if (!byLetter.has(next)) return;
    setQuery("");
    setLetter(next);
    setSelectedId(null);
    setFlip((value) => value + 1);
  }

  return (
    <section className="bl-phonebook mt-6">
      {/* Letter strip on phones */}
      <div className="mb-3 flex gap-1 overflow-x-auto pb-1 lg:hidden">
        {LETTERS.map((item) => {
          const has = byLetter.has(item);
          const active = !searching && item === activeLetter;
          return (
            <button
              key={item}
              type="button"
              disabled={!has}
              onClick={() => openLetter(item)}
              data-active={active}
              className="bl-pb-chip flex h-8 min-w-8 shrink-0 items-center justify-center rounded-lg px-2 text-xs font-semibold disabled:opacity-30"
            >
              {item}
            </button>
          );
        })}
      </div>

      <div className="relative lg:pr-11">
        {/* The book */}
        <div className="bl-pb-cover relative rounded-[26px] p-2.5 sm:p-3">
          <div className="bl-pb-spread relative grid overflow-hidden rounded-[18px] lg:grid-cols-2">
            {/* Spine */}
            <div aria-hidden className="bl-pb-spine pointer-events-none absolute inset-y-0 left-1/2 hidden w-16 -translate-x-1/2 lg:block" />

            {/* LEFT PAGE: list */}
            <div className="bl-pb-page bl-pb-page-left relative min-h-[560px] px-5 pb-6 pt-5 sm:px-7">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="bl-pb-badge flex h-9 w-9 items-center justify-center rounded-xl">
                    <BookOpen size={17} strokeWidth={2.2} />
                  </span>
                  <div>
                    <p className="bl-pb-ink text-[15px] font-semibold tracking-[-0.01em]">Phonebook</p>
                    <p className="bl-pb-muted text-[11px]">
                      {loading ? "Opening…" : `${entries.length} ${entries.length === 1 ? "contact" : "contacts"} · updates from your saved leads`}
                    </p>
                  </div>
                </div>
              </div>

              <label className="bl-pb-search mt-4 flex items-center gap-2 rounded-xl px-3">
                <Search size={14} className="bl-pb-muted shrink-0" />
                <input
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setSelectedId(null);
                  }}
                  placeholder="Search name, company, city or number"
                  className="bl-pb-ink h-10 w-full bg-transparent text-sm outline-none placeholder:text-gray-500"
                />
              </label>

              <div key={searching ? "search" : `${activeLetter}-${flip}`} className="bl-pb-turn mt-5">
                <div className="flex items-end gap-3">
                  <span className="bl-pb-letter font-serif text-[52px] leading-none">{searching ? "⌕" : activeLetter}</span>
                  <span className="bl-pb-muted mb-1.5 text-[11px] uppercase tracking-[0.18em]">
                    {searching ? `${visible.length} found` : `${visible.length} ${visible.length === 1 ? "entry" : "entries"}`}
                  </span>
                </div>

                <ul className="bl-pb-lines mt-3">
                  {loading &&
                    [0, 1, 2, 3, 4].map((i) => <li key={i} className="bl-pb-skeleton my-[14px] h-5 rounded-md" />)}
                  {!loading && entries.length === 0 && (
                    <li className="bl-pb-muted py-10 text-center text-sm leading-6">
                      Your phonebook fills up by itself.
                      <br />
                      Save leads with a phone number and they appear here.
                      <br />
                      <Link href="/search" className="bl-pb-accent font-medium underline underline-offset-4">
                        Find leads
                      </Link>
                    </li>
                  )}
                  {!loading && entries.length > 0 && visible.length === 0 && (
                    <li className="bl-pb-muted py-10 text-center text-sm">No contacts match “{query}”.</li>
                  )}
                  {visible.map((entry) => {
                    const active = selected?.id === entry.id;
                    return (
                      <li key={entry.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedId(entry.id)}
                          data-active={active}
                          className="bl-pb-row group flex h-12 w-full items-center gap-3 rounded-lg px-2 text-left"
                        >
                          <span className="min-w-0 flex-[3]">
                            <span className="bl-pb-ink block truncate text-[14px] font-medium" data-no-translate>
                              {entry.company}
                            </span>
                            {(entry.contact || entry.people[0]) && (
                              <span className="bl-pb-muted block truncate text-[11px]" data-no-translate>
                                {entry.contact || entry.people[0]?.name}
                              </span>
                            )}
                          </span>
                          <span className="bl-pb-dots hidden min-w-4 flex-1 self-center 2xl:block" aria-hidden />
                          <span className="bl-pb-ink shrink-0 font-mono text-[12.5px] tabular-nums" data-no-translate>
                            {formatPhone(entry.phone || entry.people[0]?.phone)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* RIGHT PAGE: the selected contact */}
            <div className="bl-pb-page bl-pb-page-right relative min-h-[560px] border-t px-5 pb-6 pt-5 sm:px-7 lg:border-t-0">
              {selected ? (
                <div key={selected.id} className="bl-pb-turn">
                  <p className="bl-pb-muted text-[10px] font-semibold uppercase tracking-[0.2em]">Contact card</p>
                  <div className="mt-3 flex items-start gap-3.5">
                    <span className="bl-pb-avatar flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-serif text-2xl">
                      {letterOf(selected.company) === "#" ? <Building2 size={22} /> : selected.company.trim().charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <h3 className="bl-pb-ink text-[22px] font-semibold leading-tight tracking-[-0.02em]" data-no-translate>
                        {selected.company}
                      </h3>
                      <div className="bl-pb-muted mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px]">
                        {selected.category && <span data-no-translate>{selected.category}</span>}
                        {selected.city && (
                          <span className="inline-flex items-center gap-1" data-no-translate>
                            <MapPin size={11} /> {selected.city}
                          </span>
                        )}
                        {selected.status && STATUS[selected.status] && (
                          <span className="bl-pb-pill rounded-full px-2 py-0.5 text-[10.5px] font-medium">{STATUS[selected.status]}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <ul className="bl-pb-lines mt-6">
                    {selected.phone && (
                      <ContactLine
                        icon={<Building2 size={15} />}
                        label={selected.contact || "Main line"}
                        phone={selected.phone}
                        leadId={selected.id}
                        leadName={selected.company}
                      />
                    )}
                    {selected.people
                      .filter((person) => person.phone !== selected.phone)
                      .map((person) => (
                        <ContactLine
                          key={person.id}
                          icon={<UserRound size={15} />}
                          label={person.name}
                          sub={person.title}
                          phone={person.phone}
                          leadId={selected.id}
                          leadName={selected.company}
                        />
                      ))}
                    {selected.email && (
                      <li className="flex h-14 items-center gap-3 px-1">
                        <span className="bl-pb-icon flex h-8 w-8 items-center justify-center rounded-lg">
                          <Mail size={15} />
                        </span>
                        <a href={`mailto:${selected.email}`} className="bl-pb-ink min-w-0 truncate text-[13px] hover:underline" data-no-translate>
                          {selected.email}
                        </a>
                      </li>
                    )}
                  </ul>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {(selected.phone || selected.people[0]) && (
                      <CallButton
                        number={selected.phone || selected.people[0].phone}
                        leadId={selected.id}
                        leadName={selected.company}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#22C55E] px-5 py-2.5 text-sm font-semibold text-white"
                      >
                        <Phone size={15} fill="currentColor" /> Call
                      </CallButton>
                    )}
                    <Link
                      href={`/leads?lead=${selected.id}`}
                      className="bl-pb-ghost inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
                    >
                      <ExternalLink size={14} /> Open lead
                    </Link>
                  </div>

                  <p className="bl-pb-muted absolute bottom-5 right-7 font-serif text-[11px] italic">
                    {searching ? "search" : `${activeLetter} · ${Math.max(1, visible.indexOf(selected) + 1)}/${visible.length}`}
                  </p>
                </div>
              ) : (
                <div className="flex h-full min-h-[480px] flex-col items-center justify-center text-center">
                  <span className="bl-pb-avatar flex h-16 w-16 items-center justify-center rounded-2xl">
                    <BookOpen size={26} />
                  </span>
                  <p className="bl-pb-ink mt-4 text-[15px] font-semibold">Pick a contact</p>
                  <p className="bl-pb-muted mt-1 max-w-[240px] text-[12px] leading-5">
                    Their numbers, people and a one-tap Call button open on this page.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Thumb index tabs (computers) */}
        <nav aria-label="Letters" className="absolute inset-y-6 right-0 hidden w-11 flex-col justify-between lg:flex">
          {LETTERS.map((item, index) => {
            const has = byLetter.has(item);
            const active = !searching && item === activeLetter;
            return (
              <button
                key={item}
                type="button"
                disabled={!has}
                onClick={() => openLetter(item)}
                data-active={active}
                style={{ "--i": index } as CSSProperties}
                className="bl-pb-tab flex flex-1 items-center justify-center rounded-r-md text-[10px] font-bold disabled:cursor-default"
              >
                {item}
              </button>
            );
          })}
        </nav>
      </div>
    </section>
  );
}

function ContactLine({
  icon,
  label,
  sub,
  phone,
  leadId,
  leadName,
}: {
  icon: React.ReactNode;
  label: string;
  sub?: string | null;
  phone: string;
  leadId: string;
  leadName: string;
}) {
  return (
    <li className="flex h-14 items-center gap-3 px-1">
      <span className="bl-pb-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="bl-pb-ink block truncate text-[13px] font-medium" data-no-translate>
          {label}
        </span>
        {sub && (
          <span className="bl-pb-muted block truncate text-[11px]" data-no-translate>
            {sub}
          </span>
        )}
      </span>
      <span className="bl-pb-ink font-mono text-[13px] tabular-nums" data-no-translate>
        {formatPhone(phone)}
      </span>
      <CallButton
        number={phone}
        leadId={leadId}
        leadName={leadName}
        title="Call"
        className="bl-pb-call flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
      >
        <Phone size={13} fill="currentColor" />
      </CallButton>
    </li>
  );
}
