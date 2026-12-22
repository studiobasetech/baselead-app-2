/*
 * Eva's scripted lines (English + Spanish) and the small booking flow.
 * The AI answers normal questions; these lines cover greetings, the demo
 * booking steps, goodbyes, and a backup when the AI is unavailable.
 * Ported from the Studio Base website's Eva (data/receptionist.ts).
 */

export type EvaLang = "en" | "es";
export type EvaMode = "site" | "app";
type Bi = Record<EvaLang, string>;

export const LINES = {
  greetSite: {
    en: "Hi, I'm Eva, BaseLead's AI receptionist. Would you like to hear what I can do for you?",
    es: "¡Hola! Soy Eva, la recepcionista con inteligencia artificial de BaseLead. ¿Quieres saber lo que puedo hacer por ti?",
  },
  greetApp: {
    en: "Hi, I'm Eva. Want to hear what I can help you with?",
    es: "¡Hola! Soy Eva. ¿Quieres saber en qué te puedo ayudar?",
  },
  introSite: {
    en: "I can explain how BaseLead finds clients for your business, answer your questions about plans and pricing, or book you a quick demo with our team. What would you like?",
    es: "Puedo explicarte cómo BaseLead encuentra clientes para tu negocio, responder tus preguntas sobre planes y precios, o agendarte una demostración rápida con nuestro equipo. ¿Qué te gustaría?",
  },
  introApp: {
    en: "I can tell you who to call today, how your pipeline is doing, or anything about your leads. Just ask.",
    es: "Puedo decirte a quién llamar hoy, cómo va tu pipeline o cualquier cosa sobre tus leads. Solo pregúntame.",
  },
  introNo: {
    en: "No problem. What can I help you with?",
    es: "No hay problema. ¿En qué te puedo ayudar?",
  },
  hello: { en: "Hi there! How can I help you?", es: "¡Hola! ¿En qué te puedo ayudar?" },
  idleBye: {
    en: "It seems you stepped away, so I'll hang up for now. Call me again anytime!",
    es: "Parece que te fuiste, así que voy a colgar por ahora. ¡Llámame cuando quieras!",
  },
  micBlocked: {
    en: "I can't hear you yet, because the microphone is blocked. To talk with me, allow the microphone in your browser, or just type your message below.",
    es: "Todavía no te escucho porque el micrófono está bloqueado. Para hablar conmigo, permite el micrófono en tu navegador, o escribe tu mensaje abajo.",
  },
  what: {
    en: "BaseLead finds real businesses that need what you sell, and the person who decides. It scores each one with AI, writes the emails, follows up for you, and lets your team call leads from one app.",
    es: "BaseLead encuentra negocios reales que necesitan lo que vendes, y a la persona que decide. Califica cada uno con inteligencia artificial, escribe los correos, da seguimiento por ti y permite que tu equipo llame a los leads desde una sola app.",
  },
  price: {
    en: "Starter is 79 dollars a month, Pro is 199, and Scale is 399. Every plan starts with a free seven-day trial, no credit card needed. Would you like a quick demo?",
    es: "Starter cuesta 79 dólares al mes, Pro 199 y Scale 399. Todos los planes empiezan con una prueba gratis de siete días, sin tarjeta de crédito. ¿Te gustaría una demostración rápida?",
  },
  trial: {
    en: "You can try BaseLead free for seven days, no credit card needed. Just press Start free trial at the top of the page.",
    es: "Puedes probar BaseLead gratis por siete días, sin tarjeta de crédito. Solo presiona Prueba gratis en la parte de arriba de la página.",
  },
  calls: {
    en: "Yes. Your team can call leads in the USA and Canada right from BaseLead, from your own business number. Calls are recorded, summarized by AI and saved on the lead.",
    es: "Sí. Tu equipo puede llamar a leads en Estados Unidos y Canadá desde BaseLead, con tu propio número de empresa. Las llamadas se graban, la inteligencia artificial las resume y se guardan en el lead.",
  },
  bookName: {
    en: "Great! Let's set up your demo. First, what's your name?",
    es: "¡Perfecto! Vamos a agendar tu demostración. Primero, ¿cuál es tu nombre?",
  },
  bookEmail: {
    en: "Thank you! What's the best email to reach you? You can type it below.",
    es: "¡Gracias! ¿Cuál es el mejor correo para contactarte? Puedes escribirlo abajo.",
  },
  badEmail: {
    en: "Hmm, that email doesn't look quite right. Could you type it again?",
    es: "Mmm, ese correo no parece correcto. ¿Podrías escribirlo de nuevo?",
  },
  bookNeed: {
    en: "Perfect. In a few words, what does your business sell, and who are your ideal clients?",
    es: "Perfecto. En pocas palabras, ¿qué vende tu negocio y quiénes son tus clientes ideales?",
  },
  booked: {
    en: "You're all set! Our team will email you within one business day. If you like, pick a time for your demo with the link I left in the chat. Anything else I can help with?",
    es: "¡Listo! Nuestro equipo te escribirá en un día hábil. Si quieres, elige un horario para tu demostración con el enlace que te dejé en el chat. ¿Algo más en lo que te ayude?",
  },
  bookedNoLink: {
    en: "You're all set! Our team will email you within one business day to schedule your demo. Anything else I can help with?",
    es: "¡Listo! Nuestro equipo te escribirá en un día hábil para agendar tu demostración. ¿Algo más en lo que te ayude?",
  },
  sendFail: {
    en: "I'm sorry, I couldn't send that just now. Please email info at studiobase dot tech, or start your free trial at the top of the page.",
    es: "Lo siento, no pude enviarlo en este momento. Por favor escribe a info arroba studiobase punto tech, o empieza tu prueba gratis en la parte de arriba de la página.",
  },
  cancelled: {
    en: "No problem, I've cancelled that. Is there anything else you'd like to know?",
    es: "No hay problema, lo cancelé. ¿Hay algo más que quieras saber?",
  },
  no: { en: "No problem! Is there anything else you'd like to know?", es: "¡No hay problema! ¿Hay algo más que quieras saber?" },
  welcome: { en: "You're welcome! Anything else I can help with?", es: "¡Con gusto! ¿Algo más en lo que te ayude?" },
  bye: { en: "Thanks for talking with me. Have a wonderful day!", es: "Gracias por hablar conmigo. ¡Que tengas un excelente día!" },
  fallbackSite: {
    en: "Sorry, I didn't quite get that. You can ask me what BaseLead does, about pricing or calling, or I can book you a quick demo.",
    es: "Perdón, no te entendí bien. Puedes preguntarme qué hace BaseLead, sobre precios o llamadas, o puedo agendarte una demostración rápida.",
  },
  fallbackApp: {
    en: "I couldn't reach my answers just now. Try again in a moment, or type your question in the chat.",
    es: "No pude obtener mi respuesta en este momento. Inténtalo de nuevo en un momento, o escribe tu pregunta en el chat.",
  },
} satisfies Record<string, Bi>;

export type LineId = keyof typeof LINES;

export const CHIPS: Record<EvaMode, { label: Bi; say: Bi }[]> = {
  site: [
    { label: { en: "What does it do?", es: "¿Qué hace?" }, say: { en: "What does BaseLead do?", es: "¿Qué hace BaseLead?" } },
    { label: { en: "Pricing", es: "Precios" }, say: { en: "How much does it cost?", es: "¿Cuánto cuesta?" } },
    { label: { en: "Calling", es: "Llamadas" }, say: { en: "Can my team call leads?", es: "¿Mi equipo puede llamar a los leads?" } },
    { label: { en: "Book a demo", es: "Agendar demo" }, say: { en: "I'd like to book a demo", es: "Quiero agendar una demostración" } },
  ],
  app: [
    { label: { en: "Who to call today?", es: "¿A quién llamo hoy?" }, say: { en: "Who should I contact today?", es: "¿A quién debo contactar hoy?" } },
    { label: { en: "Hot leads", es: "Leads calientes" }, say: { en: "Show my hot leads", es: "Muéstrame mis leads calientes" } },
    { label: { en: "My pipeline", es: "Mi pipeline" }, say: { en: "How is my pipeline?", es: "¿Cómo va mi pipeline?" } },
  ],
};

/* ---------- understanding short answers ---------- */

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9@.\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const has = (text: string, words: string[]) => {
  const t = ` ${norm(text)} `;
  return words.some((w) => t.includes(` ${w} `) || (w.endsWith("*") && t.includes(` ${w.slice(0, -1)}`)));
};

const YES = ["yes", "yeah", "yep", "sure", "ok", "okay", "please", "of course", "sounds good", "go ahead", "absolutely", "perfect", "great", "si", "claro", "por favor", "dale", "perfecto", "de acuerdo", "bueno", "esta bien"];
const NO = ["no", "nope", "nah", "not now", "maybe later", "no thanks", "ahora no", "despues", "luego", "no gracias", "todavia no"];
const CANCEL = ["cancel", "stop", "never mind", "nevermind", "forget it", "cancela", "cancelar", "olvidalo", "ya no"];
const BOOK = ["book*", "schedul*", "demo*", "appointment*", "meeting", "call me", "contact me", "talk to someone", "talk to a person", "agend*", "cita*", "reunion*", "demostracion*", "llamame", "contactenme", "hablar con alguien"];
const BYE = ["bye", "goodbye", "thats all", "that is all", "nothing else", "adios", "eso es todo", "nada mas", "hasta luego", "chao"];
const THANKS = ["thanks", "thank you", "gracias", "appreciate it"];
const HELLO = ["hi", "hello", "hey", "good morning", "good afternoon", "hola", "buenas", "buenos dias", "buenas tardes"];

/** a short "yes" / "no" */
export const isYes = (said: string) => norm(said).split(" ").length <= 6 && has(said, YES);
export const isNo = (said: string) => norm(said).split(" ").length <= 6 && has(said, NO);

export function detectLang(text: string): EvaLang | null {
  const raw = text.toLowerCase();
  let es = (raw.match(/[ñ¿¡áéíóú]/g) || []).length * 2;
  let en = 0;
  const ES = ["que", "como", "cuanto", "hola", "quiero", "necesito", "tienen", "puedo", "para", "una", "los", "las", "con", "por", "gracias", "mi", "es", "son", "esta", "donde", "cual", "negocio", "empresa", "ayuda", "cuesta", "y", "de", "el", "la", "me", "se", "en"];
  const EN = ["what", "how", "the", "you", "do", "does", "is", "are", "can", "hello", "want", "need", "your", "my", "much", "and", "of", "to", "i", "it", "have", "with", "for", "about", "business", "please", "thanks", "yes", "hi", "a", "in"];
  for (const w of norm(text).split(" ")) {
    if (ES.includes(w)) es++;
    if (EN.includes(w)) en++;
  }
  if (es >= 2 && es > en * 1.5) return "es";
  if (en >= 2 && en > es * 1.5) return "en";
  return null;
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** "anna at gmail dot com" → "anna@gmail.com" */
export function spokenEmail(s: string) {
  return s
    .toLowerCase()
    .replace(/\s+(at|arroba)\s+/g, "@")
    .replace(/\s+(dot|punto)\s+/g, ".")
    .replace(/\s+/g, "")
    .replace(/[,;]+$/g, "")
    .replace(/\.$/, "");
}

/** strip "my name is" / "me llamo" */
export function cleanName(s: string) {
  return s
    .trim()
    .replace(/^(hi|hello|hola)[,!. ]+/i, "")
    .replace(/^(my name is|my name's|i am|i'm|it's|this is|me llamo|mi nombre es|soy)\s+/i, "")
    .replace(/[.!?]+$/, "")
    .trim()
    .slice(0, 80);
}

export type Step = "chat" | "name" | "email" | "need";
export type Lead = { name: string; email: string; need: string };
export type ConvState = { step: Step; offered: boolean; lead: Lead };
export const initialState = (): ConvState => ({ step: "chat", offered: false, lead: { name: "", email: "", need: "" } });

/**
 * The scripted part of the conversation: the booking steps, yes/no after an
 * offer, goodbye. `ask` = let the AI answer (normal question).
 */
export type Reply = { state: ConvState; line?: LineId; submit?: Lead; end?: boolean; ask?: boolean };

export function reply(prev: ConvState, said: string, mode: EvaMode): Reply {
  const st: ConvState = { ...prev, lead: { ...prev.lead } };

  if (st.step !== "chat") {
    if (has(said, CANCEL) && norm(said).split(" ").length <= 4) return { state: initialState(), line: "cancelled" };
    if (st.step === "name") {
      st.lead.name = cleanName(said) || said.trim();
      st.step = "email";
      return { state: st, line: "bookEmail" };
    }
    if (st.step === "email") {
      const e = EMAIL_RE.test(said.trim()) ? said.trim() : spokenEmail(said);
      if (!EMAIL_RE.test(e)) return { state: st, line: "badEmail" };
      st.lead.email = e;
      st.step = "need";
      return { state: st, line: "bookNeed" };
    }
    st.lead.need = said.trim().slice(0, 1000);
    return { state: initialState(), submit: st.lead };
  }

  const words = norm(said).split(" ").filter(Boolean);
  const short = words.length <= 4;
  const startBooking = (): Reply => ({ state: { ...st, step: "name", offered: false }, line: "bookName" });

  if (mode === "site") {
    if (st.offered && short) {
      if (has(said, NO)) return { state: { ...st, offered: false }, line: "no" };
      if (has(said, YES)) return startBooking();
    }
    if (has(said, BOOK)) return startBooking();
  }
  if (short && has(said, BYE)) return { state: initialState(), line: "bye", end: true };
  if (short && has(said, THANKS)) return { state: { ...st, offered: false }, line: "welcome" };
  if (words.length <= 2 && has(said, HELLO)) return { state: { ...st, offered: false }, line: "hello" };
  return { state: { ...st, offered: false }, ask: true };
}

/** backup answer when the AI can't be reached (website only) */
export function backupLine(said: string): { line: LineId; offers: boolean } {
  if (has(said, ["price*", "cost*", "how much", "plan*", "precio*", "cuanto", "costo*", "plan"])) return { line: "price", offers: true };
  if (has(said, ["trial", "free", "prueba", "gratis"])) return { line: "trial", offers: false };
  if (has(said, ["call*", "phone*", "llamad*", "telefono*", "llamar"])) return { line: "calls", offers: false };
  if (has(said, ["what", "how", "que", "como", "baselead", "work*", "funciona"])) return { line: "what", offers: false };
  return { line: "fallbackSite", offers: false };
}
