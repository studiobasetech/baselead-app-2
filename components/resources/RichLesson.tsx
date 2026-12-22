"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, BookOpen, Check, Clock3, Lightbulb, Mail, Quote, Sparkles, Target } from "lucide-react";
import { LessonCover, moduleOf, readMinutes, themeFor } from "@/components/resources/CourseView";

/*
 * Turns a plain-text lesson or template into a polished, easy-to-read page:
 * ALL-CAPS lines become section titles, "•" bullets, "1." numbered steps,
 * "→" answers, "☐" checklists, EXAMPLE sections become sample cards and
 * EXERCISE sections become a highlighted action card. Plain text stays editable.
 */

type Block =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "bullets"; items: string[] }
  | { type: "steps"; items: string[] }
  | { type: "checklist"; items: string[] }
  | { type: "qa"; question: string; answer: string }
  | { type: "answer"; text: string };

type Section = { title: string | null; blocks: Block[] };

const ACCENTS = ["#3B82F6", "#A78BFA", "#2DD4BF", "#F5C518", "#F472B6", "#84CC16"];

function isHeading(line: string) {
  const t = line.trim();
  if (t.length < 3 || t.length > 70) return false;
  if (/^[•☐→"“\d]/.test(t)) return false;
  // "EXERCISE (in BaseLead)": the part in brackets may be lowercase
  const letters = t.replace(/\([^)]*\)/g, "").replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g, "");
  return letters.length >= 3 && letters === letters.toUpperCase();
}

function parse(body: string): Section[] {
  const sections: Section[] = [{ title: null, blocks: [] }];
  const current = () => sections[sections.length - 1];
  const lines = body.replace(/\r/g, "").split("\n");

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();
    if (!line) continue;

    if (isHeading(line)) {
      sections.push({ title: line, blocks: [] });
      continue;
    }

    const blocks = current().blocks;
    const last = blocks[blocks.length - 1];

    if (line.startsWith("•")) {
      const text = line.replace(/^•\s*/, "");
      if (last?.type === "bullets") last.items.push(text);
      else blocks.push({ type: "bullets", items: [text] });
    } else if (line.startsWith("☐")) {
      const text = line.replace(/^☐\s*/, "");
      if (last?.type === "checklist") last.items.push(text);
      else blocks.push({ type: "checklist", items: [text] });
    } else if (/^\d+\.\s/.test(line)) {
      const text = line.replace(/^\d+\.\s*/, "");
      if (last?.type === "steps") last.items.push(text);
      else blocks.push({ type: "steps", items: [text] });
    } else if (line.startsWith("→")) {
      const text = line.replace(/^→\s*/, "");
      if (last?.type === "paragraph" && /^["“]/.test(last.text)) {
        blocks[blocks.length - 1] = { type: "qa", question: last.text, answer: text };
      } else if (last?.type === "steps") {
        // "1. objection" followed by "→ answer"
        const q = last.items.pop() ?? "";
        if (!last.items.length) blocks.pop();
        blocks.push({ type: "qa", question: q, answer: text });
      } else blocks.push({ type: "answer", text });
    } else {
      blocks.push({ type: "paragraph", text: line });
    }
  }
  return sections.filter((section) => section.title || section.blocks.length);
}

/** "Label: rest" → bold label (used in bullets/steps like "Day 1: Email #1"). */
function Rich({ text }: { text: string }) {
  const match = text.match(/^([^:]{2,38}):\s+(.+)$/);
  if (match && !/https?$/i.test(match[1])) {
    return (
      <>
        <span className="font-semibold text-white">{match[1]}:</span> {match[2]}
      </>
    );
  }
  return <>{text}</>;
}

// Product and brand names keep their capitals in section titles.
const PROPER_NAMES: Record<string, string> = {
  baselead: "BaseLead",
  eva: "Eva",
  gmail: "Gmail",
  google: "Google",
  outlook: "Outlook",
  stripe: "Stripe",
};

function prettyTitle(title: string) {
  // Sentence case, but keep acronyms like "B2B", "ICP" or "L.A.E.R." and brackets as written
  const words = title.split(/(\s+)/).map((word, index) => {
    if (/^\(/.test(word) || /^[A-Z0-9.&/]{2,6}$/.test(word.replace(/[(),:]/g, "")) && /[A-Z]/.test(word) && (word.includes(".") || /\d/.test(word) || /^(ICP|B2B|CRM|AI|FAQ|ROI|USA|CSV|API|EN|ES)$/.test(word.replace(/[(),:]/g, "")))) return word;
    const lower = word.toLowerCase();
    const proper = PROPER_NAMES[lower.replace(/[(),:]/g, "")];
    if (proper) return word.replace(/[A-Za-z]+/, proper);
    return index === 0 ? lower.charAt(0).toUpperCase() + lower.slice(1) : lower;
  });
  return words.join("");
}

function SectionIcon({ title, color }: { title: string; color: string }) {
  const style = { color } as CSSProperties;
  if (/EXERCISE|EJERCICIO/.test(title)) return <Target size={16} style={style} />;
  if (/EXAMPLE|VOICEMAIL|SCRIPT|EJEMPLO/.test(title)) return <Mail size={16} style={style} />;
  if (/TIP|RULE|REGLA|CONSEJO/.test(title)) return <Lightbulb size={16} style={style} />;
  if (/OBJECTION|OBJECIÓN/.test(title)) return <Quote size={16} style={style} />;
  return <Sparkles size={16} style={style} />;
}

function Blocks({ blocks, accent, sample = false }: { blocks: Block[]; accent: string; sample?: boolean }) {
  const [checked, setChecked] = useState<Set<string>>(new Set());
  return (
    <div className="space-y-3">
      {blocks.map((block, index) => {
        if (block.type === "paragraph") {
          return (
            <p key={index} className={sample ? "text-[15px] leading-7 text-gray-200" : "text-[15px] leading-7 text-gray-300"}>
              <Rich text={block.text} />
            </p>
          );
        }
        if (block.type === "bullets") {
          return (
            <ul key={index} className="space-y-2">
              {block.items.map((item) => (
                <li key={item} className="flex gap-3 text-[15px] leading-7 text-gray-300">
                  <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: accent }} />
                  <span>
                    <Rich text={item} />
                  </span>
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === "steps") {
          return (
            <ol key={index} className="space-y-2.5">
              {block.items.map((item, i) => (
                <li key={item} className="flex gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                    style={{ backgroundColor: `${accent}1f`, color: accent }}
                  >
                    {i + 1}
                  </span>
                  <span className="pt-0.5 text-[15px] leading-6 text-gray-200">
                    <Rich text={item} />
                  </span>
                </li>
              ))}
            </ol>
          );
        }
        if (block.type === "checklist") {
          return (
            <ul key={index} className="space-y-2">
              {block.items.map((item) => {
                const on = checked.has(item);
                return (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() =>
                        setChecked((current) => {
                          const next = new Set(current);
                          if (on) next.delete(item);
                          else next.add(item);
                          return next;
                        })
                      }
                      className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-[15px] leading-6 transition ${
                        on ? "border-[#84CC16]/40 bg-[#84CC16]/[0.07] text-white" : "border-white/[0.06] bg-white/[0.02] text-gray-300 hover:border-white/15"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                          on ? "border-[#84CC16] bg-[#84CC16] text-black" : "border-white/25"
                        }`}
                      >
                        {on && <Check size={13} strokeWidth={3} />}
                      </span>
                      {item}
                    </button>
                  </li>
                );
              })}
            </ul>
          );
        }
        if (block.type === "qa") {
          return (
            <div key={index} className="overflow-hidden rounded-xl border border-white/[0.07]">
              <p className="flex gap-2.5 bg-white/[0.03] px-4 py-3 text-[15px] font-semibold text-white">
                <Quote size={15} className="mt-1 shrink-0 text-gray-500" />
                {block.question.replace(/^["“]|["”]$/g, "")}
              </p>
              <p className="flex gap-2.5 px-4 py-3 text-[15px] leading-7 text-gray-300">
                <ArrowRight size={15} className="mt-1.5 shrink-0" style={{ color: accent }} />
                {block.answer}
              </p>
            </div>
          );
        }
        return (
          <p key={index} className="flex gap-2.5 rounded-xl px-4 py-3 text-[15px] leading-7 text-gray-200" style={{ backgroundColor: `${accent}12` }}>
            <ArrowRight size={15} className="mt-1.5 shrink-0" style={{ color: accent }} />
            {block.text}
          </p>
        );
      })}
    </div>
  );
}

/** A lesson header: cover art, module badge, lesson number and reading time. */
export function LessonHero({
  title,
  description,
  body,
  lesson,
  total,
}: {
  title: string;
  description?: string | null;
  body: string;
  lesson?: number;
  total?: number;
}) {
  const mod = moduleOf(description);
  const theme = themeFor(mod?.number, mod?.name);
  const minutes = readMinutes(body);
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B0B0F]">
      {mod && <LessonCover moduleNumber={mod.number} moduleName={mod.name} large className="h-40 w-full sm:h-48" />}
      <div className="relative p-6">
        {!mod && (
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_120%_at_0%_0%,rgba(59,130,246,0.18),transparent_55%)]" />
        )}
        <div className="relative flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em]">
          {mod ? (
            <span className="rounded-full px-2.5 py-1" style={{ backgroundColor: `${theme.glow}1f`, color: theme.glow }}>
              Module {mod.number} · {mod.name}
            </span>
          ) : (
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-gray-300">
              <BookOpen size={11} className="mr-1 inline" /> Resource
            </span>
          )}
          {lesson && (
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-gray-300">
              Lesson {lesson}
              {total ? ` of ${total}` : ""}
            </span>
          )}
          <span className="flex items-center gap-1 text-gray-500">
            <Clock3 size={12} /> {minutes} min read
          </span>
        </div>
        <h2 className="relative mt-4 text-2xl font-semibold leading-tight tracking-tight text-white sm:text-[28px]">{title}</h2>
        {(mod?.summary || description) && <p className="relative mt-2 max-w-2xl text-[15px] leading-6 text-gray-400">{mod?.summary ?? description}</p>}
        {lesson && total ? (
          <div className="relative mt-5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
            <div className="h-full rounded-full" style={{ width: `${Math.round((lesson / total) * 100)}%`, background: `linear-gradient(90deg, ${theme.glow}, #84CC16)` }} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function RichLesson({ body }: { body: string }) {
  const sections = parse(body || "");
  let accentIndex = 0;

  return (
    <div className="space-y-5">
      {sections.map((section, index) => {
        const accent = ACCENTS[accentIndex++ % ACCENTS.length];
        const title = section.title ?? "";
        const exercise = /EXERCISE|EJERCICIO/.test(title);
        const sample = /EXAMPLE|VOICEMAIL|EJEMPLO/.test(title);

        if (exercise) {
          return (
            <section key={index} className="relative overflow-hidden rounded-2xl border border-[#84CC16]/30 bg-gradient-to-br from-[#84CC16]/[0.12] to-transparent p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#84CC16] text-black">
                  <Target size={18} />
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#84CC16]">Your action</p>
                  <h3 className="text-base font-semibold text-white">{prettyTitle(title.replace(/\s*\(.*\)$/, ""))}{/\(.*\)/.test(title) ? ` ${title.match(/\(.*\)/)?.[0]}` : ""}</h3>
                </div>
              </div>
              <div className="mt-4">
                <Blocks blocks={section.blocks} accent="#84CC16" />
              </div>
            </section>
          );
        }

        return (
          <section key={index} className={section.title ? "rounded-2xl border border-white/[0.07] bg-white/[0.015] p-5" : ""}>
            {section.title && (
              <div className="mb-4 flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: `${accent}1a` }}>
                  <SectionIcon title={title} color={accent} />
                </span>
                <h3 className="text-[17px] font-semibold tracking-tight text-white">{prettyTitle(title)}</h3>
              </div>
            )}
            {sample ? (
              <div className="rounded-xl border border-white/10 bg-[#0E0E12] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                <Blocks blocks={section.blocks} accent={accent} sample />
              </div>
            ) : (
              <Blocks blocks={section.blocks} accent={accent} />
            )}
          </section>
        );
      })}
    </div>
  );
}

export function isRichText(body: string | null | undefined): body is string {
  return Boolean(body && body.trim().length > 0);
}

export type { ReactNode };
