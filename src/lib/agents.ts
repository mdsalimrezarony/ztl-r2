import { KB, kb } from "./kb";
import { DOMAINS } from "./labels";
import { statusOf, unlocks, blockers } from "./board";
import type { Case, Domain, Factor, Flag, HelpRequest, Intake, KBRecord, Lang, Missing, Prefs, Ranked, Recommendation, TraceLine, Txt } from "./types";
const x = (en: string, bn: string): Txt => ({ en, bn });
export const MAX_TEXT = 600;

const WORDS: Record<Domain, string[]> = {
  law: ["lawyer", "attorney", "visa", "work permit", "permit", "green card", "asylum", "immigration", "status", "uscis", "court", "new address", "আইনজীবী", "ভিসা", "পারমিট", "গ্রিন কার্ড", "আশ্রয়", "উকিল"],
  documents: ["translat", "diploma", "certificate", "birth cert", "document", "papers", "passport", "অনুবাদ", "ডিপ্লোমা", "সনদ", "কাগজ", "পাসপোর্ট"],
  credentials: ["credential", "licence", "license", "evaluat", "degree", "recogni", "qualif", "লাইসেন্স", "ডিগ্রি", "মূল্যায়ন", "যোগ্যতা"],
  english: ["english", "esl", "class", "speak better", "language course", "ইংরেজি", "ক্লাস", "ভাষা শেখা"],
  work: ["job", "work ", "hire", "employer", "salary", "resume", "cv", "earn", "চাকরি", "কাজ", "বেতন", "নিয়োগ"],
  interview: ["interview", "practice question", "ইন্টারভিউ", "সাক্ষাৎকার"],
  housing: ["apartment", "house", "housing", "rent", "room", "lease", "landlord", "place to live", "বাসা", "ভাড়া", "ঘর", "বাড়ি"],
  benefits: ["benefit", "food", "medicaid", "snap", "health insurance", "groceries", "খাবার", "সুবিধা", "স্বাস্থ্য বীমা", "ভাতা"],
  community: ["mentor", "friend", "lonely", "alone", "community", "meet people", "মেন্টর", "বন্ধু", "একা"],
};
const URGENT = ["hit me", "hits me", "hitting me", "beats me", "beat me", "hurt me", "hurts me", "locks the door", "locks me", "give me my passport", "give back my passport", " মারে", "আটকে রাখ", "violen", "afraid of my", "locked", "took my passport", "keeps my passport", "detained", "arrested", "not allowed to leave", "threat", "মারধর", "আটক", "হুমকি", "পাসপোর্ট নিয়ে নিয়েছে", "পাসপোর্ট আটকে"];
const has = (t: string, w: string) => (/[a-z]/.test(w) ? new RegExp(`(^|[^a-z])${w.trim()}${w.endsWith(" ") ? "([^a-z]|$)" : ""}`).test(t) : t.includes(w));
const bnDigits = (t: string) => t.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));

/** Hides ID-like numbers before anything is stored. */
export function maskIds(text: string): { text: string; count: number } {
  let count = 0;
  const out = text.replace(/\b\d{3}-\d{2}-\d{4}\b|\bA[-\s]?\d{8,9}\b|\b[A-Z]{1,2}\d{7,8}\b|\b\d{9,16}\b/gi, () => { count++; return "[number hidden]"; });
  return { text: out, count };
}

/** Front Desk: plain words in, typed fields out. */
export function frontDesk(raw: string, forced?: Domain): Intake {
  const m = maskIds(raw.trim().slice(0, MAX_TEXT));
  const t = " " + bnDigits(m.text.toLowerCase()) + " ";
  const scored = (Object.keys(WORDS) as Domain[]).map((d) => ({ d, n: WORDS[d].filter((w) => has(d === "work" ? t.replace(/work permit/g, " ").replace(/ওয়ার্ক পারমিট/g, " ") : t, w)).length })).filter((s) => s.n > 0).sort((a, b) => b.n - a.n);
  const domain = forced ?? scored[0]?.d ?? null;
  const free = /\bfree\b|no money|can.?t pay|cannot pay|ফ্রি|বিনামূল্যে|টাকা নেই/.test(t);
  const money = t.match(/(?:\$|usd|ডলার)\s?(\d{1,5})|(\d{1,5})\s?(?:\$|dollars?|usd|ডলার)/);
  const days = t.match(/(\d{1,3})\s?(days?|weeks?|months?|দিন|সপ্তাহ|মাস)/);
  let withinDays: number | null = null;
  if (days) withinDays = +days[1] * (/week|সপ্তাহ/.test(days[2]) ? 7 : /month|মাস/.test(days[2]) ? 30 : 1);
  else if (/today|tomorrow|urgent|আজ|কাল|জরুরি/.test(t)) withinDays = 2;
  else if (/this week|soon|এই সপ্তাহ|তাড়াতাড়ি/.test(t)) withinDays = 7;
  const budget = money ? +(money[1] ?? money[2]) : free ? 0 : null;
  const missing: Missing[] = [];
  if (!domain) missing.push("area");
  if (budget === null) missing.push("budget");
  if (withinDays === null) missing.push("when");
  return {
    text: m.text, domain, others: scored.map((s) => s.d).filter((d) => d !== domain), hits: domain ? (scored.find((s) => s.d === domain)?.n ?? 1) : 0, budget, withinDays,
    evening: /evening|night|after work|সন্ধ্যা|রাতে/.test(t), online: /online|phone|from home|video|অনলাইন|ফোনে|ঘরে বসে/.test(t),
    lang: /bangla|bengali|বাংলা/.test(t) ? "bn" : null, missing, masked: m.count, urgent: URGENT.some((w) => t.includes(w)),
  };
}

/** Records Room: finds services and rules for one area and returns their record IDs. */
export function recordsRoom(domain: Domain | null): { services: KBRecord[]; rules: KBRecord[] } {
  if (!domain) return { services: [], rules: [] };
  return { services: KB.filter((k) => k.kind === "service" && k.domain === domain), rules: KB.filter((k) => k.kind === "rule" && k.domain === domain) };
}

export const guessStep = (domain: Domain | null, c: Case | undefined, text = ""): string | undefined => {
  if (!domain || !c) return undefined;
  const open = c.steps.filter((s) => s.domain === domain && !s.done);
  if (domain === "law" && /address|ঠিকানা/.test(text.toLowerCase())) return open.find((s) => s.key === "address")?.key;
  return (open.find((s) => statusOf(s, c.steps) === "ready") ?? open[0])?.key;
};

const COMMON = new Set("with need want help free from this that have your for the and can days week weeks month pay near online evening someone please would like find step first আমার চাই দরকার একটি জন্য সাথে মধ্যে দিনের সাহায্য বিনামূল্যে".split(" "));
/** Words from the request that also appear in a service's own title or summary. */
function sharedWords(text: string, o: KBRecord): string[] {
  const hay = `${o.title.en} ${o.summary.en} ${o.title.bn} ${o.summary.bn}`.toLowerCase(), stem = (w: string) => (/^[a-z]/.test(w) ? w.replace(/(ing|ers|er|es|ed|e|s)$/, "") : w);
  return [...new Set(text.toLowerCase().split(/[^\p{L}\p{M}]+/u).filter((w) => w.length > 3 && !COMMON.has(w) && stem(w).length > 2 && hay.includes(stem(w))))];
}
/** Route Planner: a fixed 100-point score, then small, visible changes from the person's own preferences. */
export function routePlanner(i: Intake, services: KBRecord[], userLang: Lang, prefs?: Prefs): Ranked[] {
  const lang = i.lang ?? userLang;
  return services.map((o): Ranked => {
    const f: Factor[] = [];
    const step = !!i.stepKey && o.steps.includes(i.stepKey), same = sharedWords(i.text, o), base = step ? 23 : 12, fit = base + Math.min(12, same.length * 4);
    f.push({ label: x("Fits your step", "আপনার ধাপের সাথে মেলে"), max: 35, points: fit, note: same.length ? x(`Matches your words: ${same.slice(0, 3).join(", ")}`, `আপনার কথার সাথে মেলে: ${same.slice(0, 3).join(", ")}`) : step ? x("Made for this step", "এই ধাপের জন্য") : x("Same area, different step", "একই বিষয়, অন্য ধাপ") });
    const costPts = o.cost === 0 ? 20 : i.budget !== null ? (o.cost <= i.budget ? 15 : 3) : Math.max(4, Math.round(18 - o.cost / 15));
    f.push({ label: x("Cost", "খরচ"), max: 20, points: costPts, note: o.cost === 0 ? x("Free", "বিনামূল্যে") : i.budget !== null && o.cost > i.budget ? x(`$${o.cost}, more than you can pay`, `$${o.cost}, আপনার সাধ্যের বেশি`) : x(`$${o.cost}`, `$${o.cost}`) });
    const late = i.withinDays !== null && o.waitDays > i.withinDays;
    const waitPts = i.withinDays === null ? Math.max(3, Math.round(20 - o.waitDays * 0.7)) : late ? Math.max(1, 9 - (o.waitDays - i.withinDays!) * 3) : 20;
    f.push({ label: x("Speed", "কত দ্রুত"), max: 20, points: waitPts, note: late ? x(`${o.waitDays} days, later than you asked`, `${o.waitDays} দিন, আপনার চাওয়ার পরে`) : x(`Starts in ${o.waitDays} days`, `${o.waitDays} দিনে শুরু`) });
    const own = o.langs.includes(lang);
    f.push({ label: x("Language", "ভাষা"), max: 15, points: own ? 15 : 5, note: own ? (lang === "bn" ? x("Bangla spoken", "বাংলায় কথা বলা যায়") : x("English spoken", "ইংরেজিতে কথা বলা যায়")) : x("English only", "শুধু ইংরেজি") });
    const want = [i.evening && x("evening", "সন্ধ্যা"), i.online && x("online", "অনলাইন")].filter(Boolean) as Txt[];
    const ok = (!i.evening || o.evening) && (!i.online || o.online);
    f.push({ label: x("Time and place", "সময় ও স্থান"), max: 10, points: want.length ? (ok ? 10 : 2) : 7, note: want.length ? (ok ? x("Matches the time and place you asked for", "আপনার চাওয়া সময় ও স্থানের সাথে মেলে") : x("Does not match the time or place you asked for", "আপনার চাওয়া সময় বা স্থানের সাথে মেলে না")) : x("You did not say", "আপনি বলেননি") });
    let score = f.reduce((a, b) => a + b.points, 0);
    const why: Txt[] = [];
    if (prefs?.on) {
      if (prefs.free && o.cost === 0) { score += 4; why.push(x("free services", "বিনামূল্যের সেবা")); }
      if (prefs.evening && o.evening) { score += 4; why.push(x("evenings", "সন্ধ্যার সময়")); }
      if (prefs.online && o.online) { score += 4; why.push(x("online meetings", "অনলাইন সাক্ষাৎ")); }
      if (prefs.ownLang && o.langs.includes("bn")) { score += 3; why.push(x("Bangla speakers", "বাংলাভাষী সহায়ক")); }
      if (prefs.past.some((p) => p.optionId === o.id && p.result === "rejected")) score -= 6;
    }
    return { optionId: o.id, score: Math.max(0, Math.min(100, score)), factors: f, prefNote: why.length ? x(`Applied because you prefer ${why.map((w) => w.en).join(", ")}`, `আপনার পছন্দ অনুযায়ী: ${why.map((w) => w.bn).join(", ")}`) : undefined };
  }).sort((a, b) => b.score - a.score || a.optionId.localeCompare(b.optionId));
}

/** Safeguard: can warn or block. It never approves anything. */
export function safeguard(i: Intake, ranked: Ranked[], c: Case | undefined, open: HelpRequest[]): Flag[] {
  const out: Flag[] = [];
  if (i.urgent) out.push({ level: "block", code: "URGENT", ruleId: "R-03", text: x("You may be in danger. We will not suggest a service. A person should read this first. In the US, call 911 in an emergency, or the National Human Trafficking Hotline at 1-888-373-7888.", "আপনি হয়তো বিপদে আছেন। আমরা এখানে সেবা সাজেস্ট করব না। আগে একজন মানুষ এটি পড়বেন। যুক্তরাষ্ট্রে জরুরি হলে 911, অথবা মানব পাচার হটলাইন 1-888-373-7888 এ কল করুন।") });
  if (i.masked) out.push({ level: "info", code: "ID-HIDDEN", text: x("We hid an ID number from your message. Helpers do not need it here.", "আপনার বার্তা থেকে একটি আইডি নম্বর লুকানো হয়েছে। এখানে সহায়কদের এটি লাগে না।") });
  if (!i.domain) out.push({ level: "warn", code: "NOT-SURE", text: x("Not sure what kind of help this is. Pick an area below and we will look again.", "কোন ধরনের সাহায্য তা নিশ্চিত নই। নিচে একটি বিষয় বেছে নিন, আমরা আবার খুঁজব।") });
  const step = c?.steps.find((s) => s.key === i.stepKey);
  if (step && c && statusOf(step, c.steps) === "waiting") {
    const b = blockers(step, c.steps);
    // Walk back to a step that can really start today.
    const back = (k: string): string => { const q = c.steps.find((o) => o.key === k)!, p = blockers(q, c.steps); return p.length ? back(p[0].key) : k; };
    const root = back(step.key), free = c.steps.find((o) => o.key === root && !o.bookedBy);
    out.push({ level: "warn", code: "TOO-EARLY", firstStep: free?.key, text: x(`"${step.title.en}" has to wait for: ${b.map((s) => s.title.en).join(", ")}. You can still ask now, but it will go faster in the right order.`, `"${step.title.bn}" এর আগে দরকার: ${b.map((s) => s.title.bn).join(", ")}। এখনও চাইতে পারেন, তবে ঠিক ক্রমে গেলে দ্রুত হবে।`) });
  }
  if (i.domain && open.some((r) => r.domain === i.domain && r.stepKey === i.stepKey && ["submitted", "needs_info", "approved"].includes(r.status)))
    out.push({ level: "warn", code: "DUPLICATE", text: x("You already have an open request for this step.", "এই ধাপের জন্য আপনার একটি অনুরোধ ইতিমধ্যে চলছে।") });
  const top = kb(ranked[0]?.optionId);
  if (top?.evening && !top.online && open.filter((r) => r.status === "approved" && kb(r.optionId)?.evening).length > 0)
    out.push({ level: "warn", code: "TIME-CLASH", text: x("You already have an evening booking. Check that the two evenings do not clash.", "আপনার আগেই একটি সন্ধ্যার বুকিং আছে। সময় মিলে যাচ্ছে কি না দেখুন।") });
  if (top && i.budget !== null && ranked.every((r) => (kb(r.optionId)?.cost ?? 0) > i.budget!)) out.push({ level: "warn", code: "OVER-BUDGET", text: x("Everything we found costs more than you said you can pay.", "পাওয়া সব সেবাই আপনার বলা সাধ্যের বেশি।") });
  if (i.domain === "law") out.push({ level: "info", code: "NOT-LEGAL-ADVICE", ruleId: "R-03", text: x("This is not legal advice. Only a lawyer or accredited representative can give that.", "এটি আইনি পরামর্শ নয়। শুধু আইনজীবী বা স্বীকৃত প্রতিনিধি তা দিতে পারেন।") });
  if (i.domain === "benefits") out.push({ level: "info", code: "BENEFITS-RULES", ruleId: "R-06", text: x("Rules on benefits and green cards are changing. A helper will go through this with you before you apply.", "সুবিধা ও গ্রিন কার্ডের নিয়ম বদলাচ্ছে। আবেদনের আগে সহায়ক আপনার সাথে দেখবেন।") });
  return out;
}

/** Orchestrator: runs the four agents in order and keeps a trace of each step. */
export function orchestrate(a: { text: string; domain?: Domain; stepKey?: string; userLang: Lang; prefs?: Prefs; c?: Case; open: HelpRequest[]; at: string; id: string; tweak?: Partial<Pick<Intake, "budget" | "withinDays" | "evening" | "online" | "lang">> }): Recommendation {
  const intake: Intake = { ...frontDesk(a.text, a.domain), ...a.tweak };
  if (a.tweak) intake.missing = intake.missing.filter((m) => (m === "budget" ? intake.budget === null : m === "when" ? intake.withinDays === null : true));
  // Two needs in one message: if the first one waits for the second, start with the second.
  if (!a.domain && a.c && intake.domain && intake.others.length) {
    const first = guessStep(intake.domain, a.c, a.text), steps = a.c.steps;
    const before = intake.others.find((d) => { const k = guessStep(d, a.c, a.text); return !!k && !!first && unlocks(k, steps).some((q) => q.key === first); });
    if (before) { intake.insteadOf = intake.domain; intake.others = [intake.domain, ...intake.others.filter((d) => d !== before)]; intake.domain = before; }
  }
  intake.stepKey = a.stepKey ?? guessStep(intake.domain, a.c, a.text);
  const found = recordsRoom(intake.domain);
  const ranked = intake.urgent ? [] : routePlanner(intake, found.services, a.userLang, a.prefs);
  const flags = safeguard(intake, ranked, a.c, a.open);
  const gap = ranked.length > 1 ? ranked[0].score - ranked[1].score : 0;
  const fit = ranked.length ? ranked[0].score * 0.55 : 0;
  const confidence = !ranked.length ? 0 : Math.round(Math.max(20, Math.min(95, fit + Math.min(20, gap) + Math.min(3, intake.hits) * 6 + (2 - intake.missing.length) * 5)));
  const n = intake.stepKey ? unlocks(intake.stepKey, a.c?.steps ?? []).length : 0;
  const ruleIds = found.rules.map((r) => r.id);
  const trace: TraceLine[] = [
    { agent: "front", ids: [], note: intake.domain ? x(`Understood: ${DOMAINS[intake.domain].en}. ${intake.missing.length ? "Not told: " + intake.missing.map((m) => (m === "budget" ? "what you can pay" : m === "when" ? "how soon" : "the area")).join(", ") : "Nothing missing"}.`, `বোঝা গেছে: ${DOMAINS[intake.domain].bn}। ${intake.missing.length ? "জানা যায়নি: " + intake.missing.map((m) => (m === "budget" ? "কত দিতে পারবেন" : m === "when" ? "কত দ্রুত" : "বিষয়")).join(", ") : "সব তথ্য আছে"}।`) : x("Could not tell which area this is about.", "কোন বিষয়ে তা বোঝা যায়নি।") },
    { agent: "records", ids: [...found.services.map((s) => s.id), ...ruleIds], note: x(`Found ${found.services.length} services and ${found.rules.length} rules.`, `${found.services.length}টি সেবা ও ${found.rules.length}টি নিয়ম পাওয়া গেছে।`) },
    { agent: "route", ids: ranked.slice(0, 1).map((r) => r.optionId), note: ranked.length ? x(`${intake.insteadOf ? `Put ${DOMAINS[intake.domain!].en} before ${DOMAINS[intake.insteadOf].en}, because it has to come first. ` : ""}Best match scores ${ranked[0].score} of 100.${n ? ` This step unlocks ${n} more.` : ""}`, `${intake.insteadOf ? `${DOMAINS[intake.insteadOf].bn} এর আগে ${DOMAINS[intake.domain!].bn} রাখা হলো, কারণ সেটি আগে দরকার। ` : ""}সেরা মিলের স্কোর ১০০-তে ${ranked[0].score}।${n ? ` এই ধাপ আরও ${n}টি খুলে দেয়।` : ""}`) : x("Nothing ranked.", "কিছু সাজানো হয়নি।") },
    { agent: "safeguard", ids: flags.flatMap((f) => (f.ruleId ? [f.ruleId] : [])), note: flags.some((f) => f.level === "block") ? x("Stopped. A person must look first.", "থামানো হয়েছে। আগে একজন মানুষ দেখবেন।") : x(flags.length ? `${flags.length} thing(s) to know.` : "No problems found.", flags.length ? `${flags.length}টি বিষয় জানার আছে।` : "কোনো সমস্যা নেই।") },
  ];
  return { id: a.id, intake, ranked, flags, trace, cites: [...ranked.slice(0, 3).map((r) => r.optionId), ...ruleIds], confidence, at: a.at };
}

export interface ScamHit { code: string; text: Txt; ruleId: string; weight: number; quote: string }
const SCAM: [string, RegExp, Txt, string, number][] = [
  ["GUARANTEE", /guarante\w*|100 ?%|sure approval|নিশ্চিত|গ্যারান্টি/i, x("Promises a sure result. Nobody can promise that.", "নিশ্চিত ফলাফলের কথা বলছে। কেউ তা দিতে পারে না।"), "R-04", 35],
  ["PAY-ODDLY", /gift cards?|western union|wire (the )?money|crypto|bitcoin|cash only|cash app|zelle|bkash|বিকাশ|শুধু নগদ/i, x("Asks for a payment that is hard to get back.", "এমনভাবে টাকা চাইছে যা ফেরত পাওয়া কঠিন।"), "R-04", 35],
  ["FEE-FIRST", /(processing|recruitment|registration|training|placement|visa) fee|pay (first|before|now|today|in advance)|advance (payment|fee)|deposit (today|now|first)|অগ্রিম|প্রসেসিং ফি|আগে টাকা/i, x("Asks for money before you get anything.", "কিছু দেওয়ার আগেই টাকা চাইছে।"), "R-04", 30],
  ["NOTARIO", /notario|notary|immigration consultant|নোটারি|দালাল/i, x("A notary or consultant cannot give immigration advice in the US.", "যুক্তরাষ্ট্রে নোটারি বা কনসালট্যান্ট অভিবাসন পরামর্শ দিতে পারেন না।"), "R-03", 35],
  ["KEEPS-ID", /(keep|hold|send|give|hand over)\b.{0,20}\b(passport|original (papers|documents))|পাসপোর্ট (জমা|রেখে|দিন)/i, x("Wants to keep your passport or original papers.", "আপনার পাসপোর্ট বা মূল কাগজ রাখতে চাইছে।"), "R-04", 45],
  ["BLANK-FORM", /blank (form|paper)|sign (it )?(now|and we)|ফাঁকা ফর্ম/i, x("Wants a signature on a form you have not read.", "না পড়া ফর্মে সই চাইছে।"), "R-04", 35],
  ["RUSH", /today only|last chance|act now|immediately|only \d+ (seats|places|spots)|hurry|আজই|শেষ সুযোগ/i, x("Rushes you so you do not check.", "তাড়া দিচ্ছে যাতে আপনি যাচাই না করেন।"), "R-04", 15],
  ["NO-VIEWING", /cannot (show|see|visit)|can.?t (show|see|visit)|out of (the )?country|without (seeing|viewing)/i, x("You cannot see the home or office first.", "আগে বাসা বা অফিস দেখা যাবে না বলছে।"), "R-09", 30],
];
/** Scam check: the warning signs found, with the exact words that triggered each one. */
export function scamCheck(text: string): { level: "high" | "some" | "none"; score: number; hits: ScamHit[] } {
  const hits = SCAM.flatMap(([code, re, t, ruleId, weight]): ScamHit[] => { const m = text.match(re); return m ? [{ code, text: t, ruleId, weight, quote: m[0] }] : []; });
  const score = Math.min(100, hits.reduce((a, h) => a + h.weight, 0));
  return { level: score >= 45 ? "high" : score > 0 ? "some" : "none", score, hits };
}
export interface AnswerCheck { ok: boolean; text: Txt }
/** Interview practice: four simple checks on a written answer. */
export function answerCheck(a: string): AnswerCheck[] {
  const words = a.trim().split(/\s+/).filter(Boolean).length;
  return [
    { ok: words >= 30 && words <= 150, text: words < 30 ? x(`Short (${words} words). Aim for 30 to 150.`, `ছোট (${words} শব্দ)। ৩০ থেকে ১৫০ শব্দ লিখুন।`) : words > 150 ? x(`Long (${words} words). Cut it to under 150.`, `লম্বা (${words} শব্দ)। ১৫০-এর নিচে আনুন।`) : x(`Good length (${words} words).`, `দৈর্ঘ্য ঠিক আছে (${words} শব্দ)।`) },
    { ok: /\b(when i|once|for example|at my|in my last|one day|one time)\b|যখন|একবার|উদাহরণ/i.test(a), text: x("Tells one real example, such as \"When I worked at...\"", "একটি সত্যি উদাহরণ আছে, যেমন \"আমি যখন কাজ করতাম...\"") },
    { ok: /\bI (\w+ ){0,2}(\w+ed|led|made|took|built|ran|kept|gave|taught|found)\b|আমি .*(করেছি|করতাম|দিয়েছি)/i.test(a), text: x("Says what you did yourself, with \"I\".", "আপনি নিজে কী করেছেন তা বলা আছে।") },
    { ok: /\d|result|because of|so that|finally|improv|ফলে|শেষে|[০-৯]/i.test(a), text: x("Ends with a result, or a number.", "শেষে ফলাফল বা সংখ্যা আছে।") },
  ];
}
