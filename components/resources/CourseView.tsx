"use client";

import type { CSSProperties } from "react";
import {
  Bot,
  BookOpen,
  Check,
  Clock3,
  Compass,
  FileSignature,
  GitBranch,
  PhoneCall,
  Plug,
  Sparkles,
  Users,
  Flag,
  GraduationCap,
  MessagesSquare,
  Rocket,
  Search,
  Send,
  Trophy,
  type LucideIcon,
} from "lucide-react";

/*
 * The course experience in Sales Toolkit: a premium overview (hero, progress,
 * modules, lesson cards with cover art) and the cover images themselves.
 * Covers are drawn in code (no image files to host), one look per module.
 */

export type CourseLessonItem = {
  id: string;
  title: string;
  description: string | null;
  body: string | null;
  kind: string;
};

type Theme = { from: string; to: string; glow: string; icon: LucideIcon; name: string };

const THEMES: Record<number, Theme> = {
  1: { from: "#1D4ED8", to: "#0B1531", glow: "#60A5FA", icon: Compass, name: "Foundations" },
  2: { from: "#6D28D9", to: "#150B2E", glow: "#A78BFA", icon: Search, name: "Prospecting" },
  3: { from: "#0F766E", to: "#06201E", glow: "#2DD4BF", icon: Send, name: "Outreach" },
  4: { from: "#B45309", to: "#2A1405", glow: "#F5C518", icon: MessagesSquare, name: "Conversations" },
  5: { from: "#BE185D", to: "#2B0717", glow: "#F472B6", icon: Trophy, name: "Closing" },
  6: { from: "#4D7C0F", to: "#121F04", glow: "#84CC16", icon: Rocket, name: "Habits" },
};
// The BaseLead manual's modules get their own look (matched by module name).
const NAMED: Record<string, Theme> = {
  "getting started": { from: "#1D4ED8", to: "#0B1531", glow: "#60A5FA", icon: Sparkles, name: "Getting started" },
  "connect your tools": { from: "#0F766E", to: "#06201E", glow: "#2DD4BF", icon: Plug, name: "Connect your tools" },
  "find clients": { from: "#6D28D9", to: "#150B2E", glow: "#A78BFA", icon: Search, name: "Find clients" },
  "manage your deals": { from: "#0369A1", to: "#061A2B", glow: "#38BDF8", icon: GitBranch, name: "Manage your deals" },
  "reach out": { from: "#C2410C", to: "#2A0F05", glow: "#FB923C", icon: Send, name: "Reach out" },
  calls: { from: "#15803D", to: "#06200F", glow: "#4ADE80", icon: PhoneCall, name: "Calls" },
  "meetings & proposals": { from: "#B45309", to: "#2A1405", glow: "#F5C518", icon: FileSignature, name: "Meetings & proposals" },
  "your team": { from: "#BE185D", to: "#2B0717", glow: "#F472B6", icon: Users, name: "Your team" },
  "ai assistants & account": { from: "#4338CA", to: "#0E0B2E", glow: "#818CF8", icon: Bot, name: "AI assistants & account" },
};
const FALLBACK: Theme = { from: "#334155", to: "#0B0F17", glow: "#94A3B8", icon: BookOpen, name: "Lessons" };

export function moduleOf(description: string | null | undefined) {
  const match = description?.match(/^Module\s+(\d+)\s*·\s*([^—–-]+)[—–-]\s*(.+)$/i);
  if (!match) return null;
  return { number: Number(match[1]), name: match[2].trim(), summary: match[3].trim() };
}

export function themeFor(moduleNumber: number | null | undefined, moduleName?: string | null) {
  return (moduleName && NAMED[moduleName.trim().toLowerCase()]) || (moduleNumber && THEMES[moduleNumber]) || FALLBACK;
}

export function readMinutes(body: string | null | undefined) {
  return Math.max(2, Math.round((body || "").split(/\s+/).length / 180));
}

/** Cover art: layered gradient, light streaks and the module's icon. */
export function LessonCover({
  moduleNumber,
  moduleName,
  lesson,
  className = "",
  large = false,
}: {
  moduleNumber: number | null;
  moduleName?: string | null;
  lesson?: number;
  className?: string;
  large?: boolean;
}) {
  const theme = themeFor(moduleNumber, moduleName);
  const Icon = theme.icon;
  const seed = (lesson ?? 1) * 37;
  const id = `g${moduleNumber ?? 0}-${lesson ?? 0}-${large ? "l" : "s"}`;
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }}>
      <svg aria-hidden className="absolute inset-0 h-full w-full" viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id={`${id}-a`} cx="0.8" cy="0.2" r="0.7">
            <stop offset="0" stopColor={theme.glow} stopOpacity="0.55" />
            <stop offset="1" stopColor={theme.glow} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.18" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="400" height="225" fill={`url(#${id}-a)`} />
        {/* soft rings */}
        <circle cx={300 + (seed % 40)} cy={60} r="120" fill="none" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="1.5" />
        <circle cx={300 + (seed % 40)} cy={60} r="80" fill="none" stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1.5" />
        <circle cx={300 + (seed % 40)} cy={60} r="40" fill="none" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="1.5" />
        {/* light streaks */}
        <path d={`M-20 ${170 - (seed % 30)} C 120 ${120 + (seed % 20)}, 220 230, 420 ${140 + (seed % 25)}`} fill="none" stroke={`url(#${id}-b)`} strokeWidth="26" />
        <path d={`M-20 ${200 - (seed % 20)} C 140 160, 260 250, 420 ${190 - (seed % 15)}`} fill="none" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="2" />
        {/* dot grid */}
        {Array.from({ length: 6 }).map((_, row) =>
          Array.from({ length: 10 }).map((__, col) => (
            <circle key={`${row}-${col}`} cx={24 + col * 16} cy={22 + row * 16} r="1.2" fill="#ffffff" fillOpacity={0.05 + ((row + col + seed) % 4) * 0.03} />
          ))
        )}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span
          className={`flex items-center justify-center rounded-2xl backdrop-blur-md ${large ? "h-20 w-20" : "h-12 w-12"}`}
          style={{
            boxShadow: `0 0 60px -10px ${theme.glow}`,
            backgroundColor: "rgba(255,255,255,0.12)",
            border: "1px solid rgba(255,255,255,0.22)",
          }}
        >
          <Icon size={large ? 36 : 22} color="#ffffff" strokeWidth={1.8} />
        </span>
      </div>
      {lesson !== undefined && (
        <span
          className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] backdrop-blur"
          style={{ backgroundColor: "rgba(0,0,0,0.38)", color: "rgba(255,255,255,0.92)" }}
        >
          Lesson {lesson}
        </span>
      )}
    </div>
  );
}

function ProgressRing({ percent }: { percent: number }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-20 w-20 shrink-0">
      <svg viewBox="0 0 72 72" className="h-full w-full -rotate-90">
        <circle cx="36" cy="36" r={r} fill="none" stroke="rgba(148,163,184,0.25)" strokeWidth="6" />
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke="url(#bl-course-ring)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * percent) / 100}
          style={{ transition: "stroke-dashoffset 600ms ease" }}
        />
        <defs>
          <linearGradient id="bl-course-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3B82F6" />
            <stop offset="1" stopColor="#84CC16" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-semibold leading-none text-white">{percent}%</span>
        <span className="mt-0.5 text-[9px] uppercase tracking-wider text-gray-500">done</span>
      </span>
    </div>
  );
}

export default function CourseOverview({
  title,
  description,
  lessons,
  done,
  onOpen,
  badge = "Sales Academy",
}: {
  badge?: string;
  title: string;
  description: string | null;
  lessons: CourseLessonItem[];
  done: Set<string>;
  onOpen: (lesson: CourseLessonItem) => void;
}) {
  const completed = lessons.filter((lesson) => done.has(lesson.id)).length;
  const percent = lessons.length ? Math.round((completed / lessons.length) * 100) : 0;
  const totalMinutes = lessons.reduce((sum, lesson) => sum + readMinutes(lesson.body), 0);
  const next = lessons.find((lesson) => !done.has(lesson.id)) ?? lessons[0];
  const nextIndex = next ? lessons.indexOf(next) + 1 : 1;

  // Group by module (lessons without a module go at the end).
  const groups: { number: number | null; name: string; items: { lesson: CourseLessonItem; index: number }[] }[] = [];
  lessons.forEach((lesson, index) => {
    const mod = moduleOf(lesson.description);
    const key = mod?.number ?? null;
    let group = groups.find((item) => item.number === key);
    if (!group) {
      group = { number: key, name: mod ? mod.name : "More lessons", items: [] };
      groups.push(group);
    }
    group.items.push({ lesson, index: index + 1 });
  });
  groups.sort((a, b) => (a.number ?? 99) - (b.number ?? 99));
  const moduleCount = groups.filter((group) => group.number !== null).length;

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="bl-course-hero relative overflow-hidden rounded-3xl border border-white/10 bg-[#0A0A0E]">
        <div className="bl-course-hero-glow pointer-events-none absolute inset-0 bg-[radial-gradient(70%_90%_at_0%_0%,rgba(59,130,246,0.25),transparent_60%),radial-gradient(60%_80%_at_100%_100%,rgba(167,139,250,0.22),transparent_60%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#60A5FA]/70 to-transparent" />
        <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#3B82F6]/30 bg-[#3B82F6]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#93C5FD]">
              <GraduationCap size={13} /> {badge}
            </span>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">{title}</h2>
            <p className="mt-3 max-w-xl text-[15px] leading-7 text-gray-400">
              {description || "A step-by-step program to find, contact and close more clients — with practical exercises inside BaseLead."}
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs text-gray-300">
              {[
                [`${lessons.length} lessons`, BookOpen],
                [`${moduleCount || 1} modules`, Flag],
                [`${totalMinutes} min total`, Clock3],
              ].map(([label, Icon]) => {
                const I = Icon as LucideIcon;
                return (
                  <span key={label as string} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
                    <I size={13} className="text-gray-400" /> {label as string}
                  </span>
                );
              })}
            </div>
            {next && (
              <button
                type="button"
                onClick={() => onOpen(next)}
                className="bl-course-cta mt-7 inline-flex items-center gap-2.5 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black shadow-[0_10px_40px_-10px_rgba(255,255,255,0.5)] transition hover:-translate-y-0.5"
              >
                <BookOpen size={15} />
                {completed === 0 ? "Start the course" : completed === lessons.length ? "Review the course" : `Continue · Lesson ${nextIndex}`}
              </button>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur">
            <div className="flex items-center gap-4">
              <ProgressRing percent={percent} />
              <div>
                <p className="text-sm font-semibold text-white">Your progress</p>
                <p className="mt-0.5 text-xs text-gray-500">
                  {completed} of {lessons.length} lessons completed
                </p>
              </div>
            </div>
            {next && completed < lessons.length && (
              <button type="button" onClick={() => onOpen(next)} className="mt-5 flex w-full items-center gap-3 rounded-xl border border-white/10 bg-black/30 p-2.5 text-left transition hover:border-white/20">
                <LessonCover moduleNumber={moduleOf(next.description)?.number ?? null} moduleName={moduleOf(next.description)?.name} className="h-12 w-16 shrink-0 rounded-lg" />
                <span className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500">Up next</span>
                  <span className="block truncate text-sm font-medium text-white">{next.title}</span>
                </span>
              </button>
            )}
            {completed === lessons.length && lessons.length > 0 && (
              <p className="mt-5 flex items-center gap-2 rounded-xl border border-[#84CC16]/30 bg-[#84CC16]/10 p-3 text-sm text-[#BEF264]">
                <Trophy size={16} /> Course completed. Great work!
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Modules */}
      {groups.map((group) => {
        const theme = themeFor(group.number, group.name);
        const finished = group.items.filter(({ lesson }) => done.has(lesson.id)).length;
        return (
          <section key={group.name}>
            <div className="mb-4 flex items-end justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: `${theme.glow}1f`, color: theme.glow }}>
                  <theme.icon size={17} />
                </span>
                <div>
                  {group.number !== null && (
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: theme.glow }}>
                      Module {group.number}
                    </p>
                  )}
                  <h3 className="text-lg font-semibold tracking-tight text-white">{group.name}</h3>
                </div>
              </div>
              <span className="shrink-0 text-xs text-gray-500">
                {finished}/{group.items.length} done
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {group.items.map(({ lesson, index }) => {
                const isDone = done.has(lesson.id);
                const mod = moduleOf(lesson.description);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => onOpen(lesson)}
                    className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0D0D10] text-left transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)]"
                    style={{ "--glow": theme.glow } as CSSProperties}
                  >
                    <div className="relative">
                      <LessonCover moduleNumber={mod?.number ?? null} moduleName={mod?.name} lesson={index} className="aspect-[16/9] w-full transition duration-500 group-hover:scale-[1.03]" />
                      {isDone && (
                        <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-[#84CC16] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-black">
                          <Check size={11} strokeWidth={3} /> Done
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <p className="line-clamp-2 text-[15px] font-semibold leading-snug text-white">{lesson.title}</p>
                      <p className="mt-1.5 line-clamp-2 text-[13px] leading-5 text-gray-500">{mod?.summary ?? lesson.description}</p>
                      <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
                        <span className="flex items-center gap-1.5">
                          <Clock3 size={12} /> {readMinutes(lesson.body)} min
                        </span>
                        <span className="font-medium transition group-hover:translate-x-0.5" style={{ color: theme.glow }}>
                          {isDone ? "Review →" : "Start →"}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
