"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import {
  LINES,
  backupLine,
  detectLang,
  initialState,
  isNo,
  isYes,
  reply,
  type ConvState,
  type EvaLang,
  type EvaMode,
  type Lead,
  type LineId,
} from "@/lib/eva/lines";

/*
 * Eva, BaseLead's voice assistant: the call itself (voice, listening, conversation, demo booking).
 *   mode "site": on the public website, a receptionist that answers questions and books demos.
 *   mode "app":  inside the app, the voice of Ask BaseLead (answers from the user's workspace).
 * Voice: /api/eva/tts (Deepgram Thalia EN / Celeste ES). Answers: /api/eva/chat.
 * Ported from the Studio Base website's Eva.
 */

export type EvaStatus = "idle" | "connecting" | "speaking" | "listening" | "thinking";
export type EvaLink = { label: string; href: string };
export type EvaMsg = { who: "eva" | "you"; text: string; id: number; links?: EvaLink[] };

type SRResult = { isFinal: boolean; 0: { transcript: string } };
type SREvent = { resultIndex: number; results: ArrayLike<SRResult> };
type SR = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: SREvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
const getSR = (): (new () => SR) | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
};

/** split what Eva says into sentences, so she starts talking after the first one is ready */
function splitSentences(text: string): string[] {
  const raw = text.split(/(?<=[.!?…])\s+/).filter((p) => p.trim());
  const out: string[] = [];
  for (const p of raw) {
    if (out.length && out[out.length - 1].split(" ").length < 4) out[out.length - 1] += " " + p;
    else out.push(p);
  }
  return out.length ? out : [text];
}
const wordCount = (t: string) => t.split(/\s+/).filter(Boolean).length;
/*
 * Eva's voice comes from the SAME Cloudflare Worker as the Studio Base website
 * (Deepgram Aura-2: Thalia in English, Celeste in Spanish), so she sounds identical.
 * The Worker must list BaseLead's address in ALLOWED_ORIGINS.
 * If NEXT_PUBLIC_EVA_VOICE_URL is set to "" (empty), BaseLead uses its own /api/eva/tts instead.
 */
const WORKER_URL = process.env.NEXT_PUBLIC_EVA_VOICE_URL ?? "https://eva-ai.studiobase-tech.workers.dev";
/** remembers that this visitor already allowed the microphone */
const MIC_OK_KEY = "baselead-eva-mic-ok";
const voiceUrl = (text: string, lang: EvaLang) =>
  WORKER_URL
    ? `${WORKER_URL}/?lang=${lang}&tts=${encodeURIComponent(text)}`
    : `/api/eva/tts?lang=${lang}&text=${encodeURIComponent(text)}`;

type EvaApi = {
  mode: EvaMode;
  lang: EvaLang;
  setLang: (lang: EvaLang) => void;
  status: EvaStatus;
  inCall: boolean;
  msgs: EvaMsg[];
  caption: { id: number; shown: number } | null;
  interim: string;
  micOn: boolean;
  micSupported: boolean;
  /** true while the browser is asking for microphone access */
  micAsking: boolean;
  engine: "deepgram" | "browser" | null;
  step: ConvState["step"];
  level: React.MutableRefObject<number>;
  startCall: () => void;
  endCall: () => void;
  send: (text: string) => void;
  toggleMic: () => void;
  /** stop Eva while she's talking */
  interrupt: () => void;
  registerInput: (el: HTMLInputElement | null) => void;
  widgetOpen: boolean;
  setWidgetOpen: (open: boolean) => void;
};

const EvaContext = createContext<EvaApi | null>(null);

export function useEva() {
  const ctx = useContext(EvaContext);
  if (!ctx) throw new Error("useEva must be used inside <EvaProvider>");
  return ctx;
}

export function EvaProvider({ mode, children }: { mode: EvaMode; children: ReactNode }) {
  const { language } = useLanguage();
  const lang: EvaLang = language === "es" ? "es" : "en";
  const [status, setStatus] = useState<EvaStatus>("idle");
  const [inCall, setInCall] = useState(false);
  const [msgs, setMsgs] = useState<EvaMsg[]>([]);
  const [caption, setCaption] = useState<{ id: number; shown: number } | null>(null);
  const captionRef = useRef<{ id: number; shown: number } | null>(null);
  useEffect(() => {
    captionRef.current = caption;
  }, [caption]);
  const [interim, setInterim] = useState("");
  const [micOn, setMicOn] = useState(true);
  const [micSupported, setMicSupported] = useState(false);
  const [step, setStep] = useState<ConvState["step"]>("chat");
  const [widgetOpen, setWidgetOpen] = useState(false);
  const [micAsking, setMicAsking] = useState(false);
  /** which speech recognition is in use: Deepgram (accurate) or the browser's */
  const [engine, setEngine] = useState<"deepgram" | "browser" | null>(null);

  const conv = useRef<ConvState>(initialState());
  const audio = useRef<HTMLAudioElement | null>(null);
  const actx = useRef<AudioContext | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const level = useRef(0);
  const rec = useRef<SR | null>(null);
  const listening = useRef(false);
  const inCallRef = useRef(false);
  const micOnRef = useRef(true);
  const msgId = useRef(0);
  const inputs = useRef(new Set<HTMLInputElement>());
  const langRef = useRef<EvaLang>(lang);
  /** the language Eva listens and speaks in (can be switched in the call window) */
  const [callLang, setCallLang] = useState<EvaLang>(lang);
  const handleUserRef = useRef<(text: string) => void>(() => {});
  const startListeningRef = useRef<(continueTurn?: boolean) => void>(() => {});
  const voiceOk = useRef(true);
  const introOffered = useRef(false);
  const history = useRef<{ role: "user" | "model"; text: string }[]>([]);

  const registerInput = useCallback((el: HTMLInputElement | null) => {
    if (el) inputs.current.add(el);
    inputs.current.forEach((i) => {
      if (!i.isConnected) inputs.current.delete(i);
    });
  }, []);

  const focusInput = useCallback(() => {
    const visible = [...inputs.current].filter((i) => i.isConnected && i.offsetParent !== null);
    visible[visible.length - 1]?.focus({ preventScroll: true });
  }, []);

  const push = useCallback((who: EvaMsg["who"], text: string, links?: EvaLink[]) => {
    const id = ++msgId.current;
    history.current.push({ role: who === "you" ? "user" : "model", text });
    setMsgs((m) => [...m, { who, text, id, links }]);
    return id;
  }, []);

  /* ---------- listening ---------- */
  /* ---------- Deepgram speech-to-text (accurate; used when DEEPGRAM_API_KEY is set) ---------- */
  const dgOk = useRef<boolean | null>(null); // null = not tried yet, false = use the browser's
  const micStream = useRef<MediaStream | null>(null);
  const dg = useRef<{ ws: WebSocket; proc: ScriptProcessorNode; src: MediaStreamAudioSourceNode; sink: GainNode } | null>(null);

  const stopDeepgram = useCallback(() => {
    const d = dg.current;
    dg.current = null;
    if (!d) return;
    d.proc.onaudioprocess = null;
    try {
      d.src.disconnect();
      d.proc.disconnect();
      d.sink.disconnect();
    } catch {
      /* already disconnected */
    }
    try {
      if (d.ws.readyState === WebSocket.OPEN) d.ws.send(JSON.stringify({ type: "CloseStream" }));
      d.ws.close();
    } catch {
      /* already closed */
    }
  }, []);

  /** the microphone stream (echo cancellation on, so Eva doesn't hear herself) */
  const ensureMic = useCallback(async () => {
    if (micStream.current?.active) return micStream.current;
    try {
      micStream.current = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
      });
      return micStream.current;
    } catch {
      return null;
    }
  }, []);

  /* ---------- interrupting Eva: if you start talking while she speaks, she stops ---------- */
  const vad = useRef<{ src: MediaStreamAudioSourceNode; an: AnalyserNode; raf: number } | null>(null);
  const stopVad = useCallback(() => {
    const v = vad.current;
    vad.current = null;
    if (!v) return;
    cancelAnimationFrame(v.raf);
    try {
      v.src.disconnect();
    } catch {
      /* already disconnected */
    }
  }, []);
  const startVad = useCallback(
    (onVoice: () => void) => {
      stopVad();
      const ctx = actx.current;
      const stream = micStream.current;
      if (!ctx || !stream?.active || !micOnRef.current) return;
      const src = ctx.createMediaStreamSource(stream);
      const an = ctx.createAnalyser();
      an.fftSize = 1024;
      src.connect(an); // analysed only, never played
      const buf = new Uint8Array(an.fftSize);
      const started = performance.now();
      let last = started;
      let loud = 0;
      const tick = (now: number) => {
        if (!vad.current) return;
        vad.current.raf = requestAnimationFrame(tick);
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        if (now - started < 500) return; // let her first word start
        an.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) {
          const v = (buf[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / buf.length);
        // a voice clearly louder than any leftover echo of Eva, for about a third of a second
        const threshold = 0.05 + level.current * 0.04;
        loud = rms > threshold ? loud + dt : Math.max(0, loud - dt * 2);
        if (loud > 0.3) {
          stopVad();
          onVoice();
        }
      };
      vad.current = { src, an, raf: requestAnimationFrame(tick) };
    },
    [stopVad]
  );

  /* ---------- hang up after silence (saves Deepgram credit if someone walks away) ---------- */
  const IDLE_HANGUP_MS = 8000;
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idleHangupRef = useRef<() => void>(() => {});
  const clearIdle = useCallback(() => {
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = null;
  }, []);
  const startIdle = useCallback(() => {
    clearIdle();
    idleTimer.current = setTimeout(() => idleHangupRef.current(), IDLE_HANGUP_MS);
  }, [clearIdle]);

  const stopListening = useCallback(() => {
    listening.current = false;
    clearIdle();
    stopDeepgram();
    try {
      rec.current?.abort();
    } catch {
      /* not running */
    }
    setInterim("");
  }, [stopDeepgram, clearIdle]);

  /*
   * Listening. Browsers' speech engines stop by themselves after short pauses,
   * so one "turn" can span several recognizer sessions: the words are collected
   * and Eva only answers after a real pause (you've finished talking).
   */
  const turnText = useRef("");
  const turnDone = useRef(false);
  const startBrowserListening = useCallback((continueTurn = false) => {
    const Ctor = getSR();
    if (!Ctor || !inCallRef.current || !micOnRef.current) {
      setStatus("listening");
      return;
    }
    stopListening();
    if (!continueTurn) {
      turnText.current = "";
      turnDone.current = false;
    }
    const r = new Ctor();
    r.lang = langRef.current === "es" ? "es-US" : "en-US";
    r.interimResults = true;
    r.continuous = true;
    let sessionText = "";
    let silence: ReturnType<typeof setTimeout> | null = null;
    const join = (...parts: string[]) => parts.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
    const finish = () => {
      turnDone.current = true;
      try {
        r.stop();
      } catch {
        /* already stopped */
      }
    };
    // a very long turn still ends (60 s)
    const maxTurn = setTimeout(finish, 60000);
    r.onresult = (e) => {
      let fin = "";
      let inter = "";
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i];
        const t = res[0].transcript.trim();
        if (!t) continue;
        if (res.isFinal) fin = t.toLowerCase().startsWith(fin.toLowerCase()) ? t : join(fin, t);
        else inter = join(inter, t);
      }
      sessionText = join(fin, inter);
      if (sessionText) clearIdle();
      setInterim(join(turnText.current, sessionText));
      if (silence) clearTimeout(silence);
      // Wait for a real pause before answering: longer while a word is still being recognized,
      // and longer still when describing their business.
      const pause = conv.current.step === "need" ? 2800 : inter ? 2200 : 1700;
      silence = setTimeout(finish, pause);
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed" || e.error === "audio-capture") {
        setMicOn(false);
        micOnRef.current = false;
        turnDone.current = true;
      }
    };
    r.onend = () => {
      if (silence) clearTimeout(silence);
      clearTimeout(maxTurn);
      if (rec.current !== r) return;
      turnText.current = join(turnText.current, sessionText);
      if (!listening.current) return;
      if (!turnDone.current && inCallRef.current && micOnRef.current) {
        // the browser stopped on its own mid-sentence: keep listening, same turn
        setTimeout(() => {
          if (inCallRef.current && listening.current) browserRef.current(true);
        }, 120);
        return;
      }
      listening.current = false;
      const said = turnText.current.trim();
      turnText.current = "";
      setInterim("");
      if (said) handleUserRef.current(said);
      else if (inCallRef.current && micOnRef.current) {
        setTimeout(() => {
          if (inCallRef.current && !listening.current) startListeningRef.current();
        }, 250);
      }
    };
    rec.current = r;
    listening.current = true;
    setStatus("listening");
    setEngine("browser");
    try {
      r.start();
    } catch {
      listening.current = false;
    }
  }, [stopListening, clearIdle]);
  const browserRef = useRef<(continueTurn?: boolean) => void>(() => {});
  useEffect(() => {
    browserRef.current = startBrowserListening;
  }, [startBrowserListening]);

  /** Streams the microphone to Deepgram for one turn. Resolves false if Deepgram isn't available. */
  const startDeepgram = useCallback(async (): Promise<boolean> => {
    if (dgOk.current === false || typeof WebSocket === "undefined") return false;
    const tokenRes = await fetch("/api/eva/stt-token", { method: "POST" }).catch(() => null);
    if (!tokenRes?.ok) {
      if (tokenRes && (tokenRes.status === 503 || tokenRes.status === 502)) dgOk.current = false;
      return false;
    }
    const { token } = (await tokenRes.json().catch(() => ({}))) as { token?: string };
    if (!token || !inCallRef.current || !listening.current) return false;

    if (!(await ensureMic())) return false;
    const ctx = actx.current;
    if (!ctx || !inCallRef.current || !listening.current) return false;
    await ctx.resume().catch(() => {});

    const params = new URLSearchParams({
      model: "nova-3",
      // one language is more accurate than "multi"; Eva switches if you change language (EN/ES)
      language: langRef.current === "es" ? "es" : "en",
      encoding: "linear16",
      sample_rate: String(ctx.sampleRate),
      channels: "1",
      interim_results: "true",
      smart_format: "true",
      punctuate: "true",
      endpointing: "500",
      utterance_end_ms: "1600", // Eva answers after ~1.6 s without words
      vad_events: "true",
    });
    // words Deepgram should expect (product names it would otherwise mishear)
    for (const term of ["BaseLead", "Eva", "Studio Base", "pipeline", "leads"]) params.append("keyterm", term);
    const ws = new WebSocket(`wss://api.deepgram.com/v1/listen?${params}`, ["bearer", token]);
    const src = ctx.createMediaStreamSource(micStream.current as MediaStream);
    const proc = ctx.createScriptProcessor(4096, 1, 1);
    const sink = ctx.createGain();
    sink.gain.value = 0; // never play the microphone back
    src.connect(proc);
    proc.connect(sink);
    sink.connect(ctx.destination);
    proc.onaudioprocess = (e) => {
      if (ws.readyState !== WebSocket.OPEN) return;
      const input = e.inputBuffer.getChannelData(0);
      const pcm = new Int16Array(input.length);
      for (let i = 0; i < input.length; i++) {
        const v = Math.max(-1, Math.min(1, input[i]));
        pcm[i] = v < 0 ? v * 0x8000 : v * 0x7fff;
      }
      ws.send(pcm.buffer);
    };
    dg.current = { ws, proc, src, sink };
    setEngine("deepgram");

    const join = (...parts: string[]) => parts.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
    let finals = "";
    let partial = "";
    let done = false;
    const maxTurn = setTimeout(() => finish(), 60000);
    const keepAlive = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: "KeepAlive" }));
    }, 8000);
    function finish() {
      if (done) return;
      done = true;
      clearTimeout(maxTurn);
      clearInterval(keepAlive);
      const wasListening = listening.current && dg.current?.ws === ws;
      if (dg.current?.ws === ws) stopDeepgram();
      if (!wasListening) return;
      listening.current = false;
      setInterim("");
      const said = join(finals, partial);
      if (said) handleUserRef.current(said);
      else if (inCallRef.current && micOnRef.current) {
        setTimeout(() => {
          if (inCallRef.current && !listening.current) startListeningRef.current();
        }, 250);
      }
    }
    ws.onmessage = (event) => {
      let msg: { type?: string; is_final?: boolean; channel?: { alternatives?: { transcript?: string }[] } };
      try {
        msg = JSON.parse(String(event.data));
      } catch {
        return;
      }
      if (msg.type === "Results") {
        const text = msg.channel?.alternatives?.[0]?.transcript?.trim() || "";
        if (msg.is_final) {
          if (text) finals = join(finals, text);
          partial = "";
        } else partial = text;
        if (text) clearIdle();
        setInterim(join(finals, partial));
      } else if (msg.type === "UtteranceEnd" && (finals || partial)) {
        finish(); // you've stopped talking: Eva answers
      }
    };
    ws.onerror = () => finish();
    ws.onclose = () => finish();
    return true;
  }, [stopDeepgram, ensureMic, clearIdle]);

  /** Listen for the next turn: Deepgram when available, otherwise the browser's speech engine. */
  const startListening = useCallback(
    (continueTurn = false) => {
      if (continueTurn) return startBrowserListening(true);
      if (!inCallRef.current || !micOnRef.current || (!getSR() && dgOk.current === false)) {
        setStatus("listening");
        return;
      }
      if (dgOk.current === false) {
        startBrowserListening();
        startIdle();
        return;
      }
      stopListening();
      listening.current = true;
      setStatus("listening");
      startIdle();
      void startDeepgram().then((ok) => {
        if (!ok && inCallRef.current && listening.current && !dg.current) startBrowserListening();
      });
    },
    [startBrowserListening, startDeepgram, stopListening, startIdle]
  );
  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);

  /* ---------- speaking ---------- */
  const loadVoice = useCallback(
    (text: string, l: EvaLang) =>
      splitSentences(text).map((part) => ({
        part,
        url: fetch(voiceUrl(part, l), { mode: "cors" })
          .then((r) => {
            if (r.status === 503 || r.status === 403) voiceOk.current = false; // voice not set up / not allowed yet: text only
            return r.ok && (r.headers.get("content-type") || "").includes("audio") ? r.blob() : null;
          })
          .then((b) => (b ? URL.createObjectURL(b) : null))
          .catch(() => null),
      })),
    []
  );

  const speakSeq = useRef(0);
  const sayText = useCallback(
    (text: string, after?: () => void, links?: EvaLink[]) => {
      const seq = ++speakSeq.current;
      stopListening();
      if (!inCallRef.current) return;
      const mid = push("eva", text, links);
      const a = audio.current;
      const done = () => {
        if (seq !== speakSeq.current) return;
        stopVad();
        setCaption(null);
        level.current = 0;
        if (!inCallRef.current) return;
        if (after) after();
        else if (conv.current.step === "email") {
          setStatus("listening");
          focusInput();
        } else startListening();
      };
      if (!a || !voiceOk.current) return done();
      setStatus("thinking");
      setCaption({ id: mid, shown: 0 });
      const parts = loadVoice(text, langRef.current);
      const total = Math.max(1, wordCount(text));
      let wordsBefore = 0;
      const playPart = async (i: number): Promise<void> => {
        if (seq !== speakSeq.current || !inCallRef.current) return;
        if (i >= parts.length) return done();
        const url = await parts[i].url;
        if (seq !== speakSeq.current) return;
        const words = wordCount(parts[i].part);
        let moved = false;
        const next = () => {
          if (moved) return;
          moved = true;
          wordsBefore += words;
          if (url) URL.revokeObjectURL(url);
          void playPart(i + 1);
        };
        if (!url) return next();
        a.onplaying = () => {
          if (seq !== speakSeq.current) return;
          setStatus("speaking");
          if (!vad.current && micOnRef.current) startVad(() => interruptRef.current());
        };
        a.ontimeupdate = () => {
          const d = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : words * 0.36;
          setCaption({ id: mid, shown: Math.min(1, (wordsBefore + words * Math.min(1, a.currentTime / (d * 0.92))) / total) });
        };
        a.onended = next;
        a.onerror = next;
        a.src = url;
        a.currentTime = 0;
        a.play().catch(next);
      };
      void playPart(0);
    },
    [push, loadVoice, startListening, stopListening, focusInput, startVad, stopVad]
  );

  /** Stop Eva mid-sentence and listen (you started talking, or tapped her). */
  const interruptRef = useRef<() => void>(() => {});
  const interrupt = useCallback(() => {
    if (!inCallRef.current) return;
    speakSeq.current++;
    stopVad();
    const a = audio.current;
    if (a) {
      a.onended = null;
      a.pause();
    }
    // keep only the words she actually said
    const cap = captionRef.current;
    if (cap) {
      setMsgs((list) =>
        list.map((m) => {
          if (m.id !== cap.id || m.text.endsWith("…")) return m;
          const words = m.text.split(" ");
          const shown = Math.max(1, Math.ceil(words.length * cap.shown));
          return shown < words.length ? { ...m, text: `${words.slice(0, shown).join(" ")}…` } : m;
        })
      );
    }
    setCaption(null);
    level.current = 0;
    startListening();
  }, [stopVad, startListening]);
  useEffect(() => {
    interruptRef.current = interrupt;
  }, [interrupt]);
  const speak = useCallback(
    (id: LineId, after?: () => void, links?: EvaLink[]) => sayText(LINES[id][langRef.current], after, links),
    [sayText]
  );
  const sayTextRef = useRef(sayText);
  useEffect(() => {
    sayTextRef.current = sayText;
  }, [sayText]);

  /** Ask Eva's AI (/api/eva/chat). Resolves null if it fails. */
  const askAI = useCallback(async () => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const res = await fetch("/api/eva/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, lang: langRef.current, messages: history.current.slice(-12) }),
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { reply?: string; offerBooking?: boolean; wantsToBook?: boolean; links?: EvaLink[] };
      return data.reply ? { reply: data.reply, offerBooking: !!data.offerBooking, wantsToBook: !!data.wantsToBook, links: data.links } : null;
    } catch (err) {
      console.warn("Eva AI unavailable:", err);
      return null;
    } finally {
      clearTimeout(timer);
    }
  }, [mode]);

  /* ---------- call controls ---------- */
  const endCall = useCallback(() => {
    inCallRef.current = false;
    setInCall(false);
    stopListening();
    stopVad();
    clearIdle();
    micStream.current?.getTracks().forEach((track) => track.stop());
    micStream.current = null;
    if (audio.current) {
      audio.current.onended = null;
      audio.current.pause();
    }
    speakSeq.current++;
    setCaption(null);
    setStatus("idle");
    level.current = 0;
  }, [stopListening, stopVad, clearIdle]);

  useEffect(() => {
    idleHangupRef.current = () => {
      if (!inCallRef.current || !listening.current) return;
      stopListening();
      sayTextRef.current(LINES.idleBye[langRef.current], endCall);
    };
  }, [stopListening, endCall]);

  const submitLead = useCallback(async (lead: Lead) => {
    try {
      const res = await fetch("/api/eva/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...lead, lang: langRef.current }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; bookingUrl?: string | null };
      return res.ok && data.ok ? { ok: true, bookingUrl: data.bookingUrl ?? null } : { ok: false, bookingUrl: null };
    } catch {
      return { ok: false, bookingUrl: null };
    }
  }, []);

  /* ---------- the conversation ---------- */
  const handleUser = useCallback(
    async (text: string) => {
      const said = text.trim();
      if (!said || !inCallRef.current) return;
      stopListening();
      audio.current?.pause();
      speakSeq.current++;
      push("you", said);

      // right after her short hello: "yes, tell me" → what she can do
      if (introOffered.current) {
        introOffered.current = false;
        if (isYes(said)) return speak(mode === "app" ? "introApp" : "introSite");
        if (isNo(said)) return speak("introNo");
      }

      if (conv.current.step === "chat") {
        const spoken = detectLang(said);
        if (spoken && spoken !== langRef.current) {
          langRef.current = spoken;
          setCallLang(spoken);
        }
      }

      const r = reply(conv.current, said, mode);
      conv.current = r.state;
      setStep(r.state.step);

      if (r.submit) {
        setStatus("thinking");
        const result = await submitLead(r.submit);
        if (!inCallRef.current) return;
        if (!result.ok) return speak("sendFail");
        if (result.bookingUrl) {
          const label = langRef.current === "es" ? "Elegir horario para la demo" : "Pick a time for your demo";
          return speak("booked", undefined, [{ label, href: result.bookingUrl }]);
        }
        return speak("bookedNoLink");
      }

      if (r.ask) {
        setStatus("thinking");
        const ai = await askAI();
        if (!inCallRef.current) return;
        if (ai?.wantsToBook && mode === "site") {
          conv.current = { ...conv.current, step: "name", offered: false };
          setStep("name");
          return speak("bookName");
        }
        if (ai) {
          conv.current = { ...conv.current, offered: ai.offerBooking };
          return sayText(ai.reply, undefined, ai.links);
        }
        if (mode === "app") return speak("fallbackApp");
        const backup = backupLine(said);
        conv.current = { ...conv.current, offered: backup.offers };
        return speak(backup.line);
      }

      setStatus("thinking");
      setTimeout(() => {
        if (!inCallRef.current || !r.line) return;
        speak(r.line, r.end ? endCall : undefined);
      }, 120);
    },
    [mode, push, speak, sayText, askAI, stopListening, submitLead, endCall]
  );
  useEffect(() => {
    handleUserRef.current = handleUser;
  }, [handleUser]);

  const send = useCallback((text: string) => void handleUser(text), [handleUser]);

  /** create the audio player + analyser (must run inside a click) */
  const ensureAudio = useCallback(() => {
    if (!audio.current) {
      const a = new Audio();
      a.preload = "auto";
      audio.current = a;
      try {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new Ctx();
        const src = ctx.createMediaElementSource(a);
        const an = ctx.createAnalyser();
        an.fftSize = 512;
        src.connect(an);
        an.connect(ctx.destination);
        actx.current = ctx;
        analyser.current = an;
      } catch {
        /* no Web Audio: the orb just breathes */
      }
    }
    actx.current?.resume().catch(() => {});
  }, []);

  /**
   * Ask the browser for the microphone (the permission prompt shows the first time).
   * Resolves true when Eva can listen.
   */
  const askMicrophone = useCallback(async () => {
    if (!getSR()) return false;
    const media = typeof navigator !== "undefined" ? navigator.mediaDevices : undefined;
    if (!media?.getUserMedia) return true; // the speech engine will ask by itself

    // Already allowed once? Don't ask again.
    try {
      const state = (await navigator.permissions?.query({ name: "microphone" as PermissionName }))?.state;
      if (state === "granted") return true;
      if (state === "denied") return false;
    } catch {
      // This browser can't tell (older Safari): use what we remember.
    }
    try {
      if (window.localStorage.getItem(MIC_OK_KEY) === "1") return true;
    } catch {
      /* storage unavailable */
    }

    // First time: the browser shows its "Allow microphone?" prompt once.
    try {
      setMicAsking(true);
      const stream = await media.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop()); // only needed the permission
      try {
        window.localStorage.setItem(MIC_OK_KEY, "1");
      } catch {
        /* storage unavailable */
      }
      return true;
    } catch {
      return false;
    } finally {
      setMicAsking(false);
    }
  }, []);

  const startCall = useCallback(() => {
    langRef.current = callLang;
    voiceOk.current = true;
    setMicSupported(!!getSR());
    ensureAudio(); // inside the click, so the browser allows Eva's voice
    conv.current = initialState();
    history.current = [];
    setStep("chat");
    setMsgs([]);
    inCallRef.current = true;
    setInCall(true);
    setStatus("connecting");
    const greet: LineId = mode === "app" ? "greetApp" : "greetSite";
    for (const part of splitSentences(LINES[greet][callLang])) void fetch(voiceUrl(part, callLang)).catch(() => {});

    void askMicrophone().then((allowed) => {
      if (!inCallRef.current) return;
      if (!allowed && getSR()) {
        setMicOn(false);
        micOnRef.current = false;
      } else {
        setMicOn(true);
        micOnRef.current = true;
      }
      introOffered.current = true;
      const go = () => speak(greet, !allowed && getSR() ? () => speak("micBlocked") : undefined);
      // open the microphone once for the call (Deepgram listening + interrupting Eva)
      if (allowed) void ensureMic().then(() => inCallRef.current && go());
      else go();
    });
  }, [callLang, mode, speak, ensureAudio, askMicrophone, ensureMic]);

  const toggleMic = useCallback(() => {
    const next = !micOnRef.current;
    if (!next) {
      setMicOn(false);
      micOnRef.current = false;
      stopListening();
      return;
    }
    // turning it on: ask the browser again (it shows the prompt if it can)
    void askMicrophone().then((allowed) => {
      if (!allowed) {
        if (inCallRef.current) speak("micBlocked");
        return;
      }
      setMicOn(true);
      micOnRef.current = true;
      if (inCallRef.current && status === "listening") startListening();
    });
  }, [status, startListening, stopListening, askMicrophone, speak]);

  // voice level for the orb
  useEffect(() => {
    if (status !== "speaking") return;
    let raf = 0;
    const buf = new Uint8Array(256);
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const an = analyser.current;
      if (!an) return;
      an.getByteTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) {
        const v = (buf[i] - 128) / 128;
        sum += v * v;
      }
      level.current = Math.min(1, Math.sqrt(sum / buf.length) * 4.5);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [status]);

  // switching the app language hangs up (voice and listening are per language)
  useEffect(() => {
    if (!inCallRef.current) {
      langRef.current = lang;
      setCallLang(lang);
    }
  }, [lang]);

  /** switch the language Eva hears and speaks (EN / ES) */
  const switchLang = useCallback(
    (next: EvaLang) => {
      if (next === langRef.current) return;
      langRef.current = next;
      setCallLang(next);
      if (inCallRef.current && listening.current) startListening();
    },
    [startListening]
  );

  useEffect(
    () => () => {
      inCallRef.current = false;
      try {
        rec.current?.abort();
      } catch {
        /* ignore */
      }
      audio.current?.pause();
      actx.current?.close().catch(() => {});
    },
    []
  );

  const api = useMemo<EvaApi>(
    () => ({
      mode,
      lang: callLang,
      setLang: switchLang,
      status,
      inCall,
      msgs,
      caption,
      interim,
      micOn,
      micSupported,
      micAsking,
      engine,
      step,
      level,
      startCall,
      endCall,
      send,
      toggleMic,
      interrupt,
      registerInput,
      widgetOpen,
      setWidgetOpen,
    }),
    [mode, callLang, switchLang, status, inCall, msgs, caption, interim, micOn, micSupported, micAsking, engine, step, startCall, endCall, send, toggleMic, interrupt, registerInput, widgetOpen]
  );

  return <EvaContext.Provider value={api}>{children}</EvaContext.Provider>;
}
