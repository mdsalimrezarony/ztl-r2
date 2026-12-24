import { orchestrate } from "./agents";
import { DAY } from "./board";
import { DESK_OF } from "./labels";
import { kb } from "./kb";
import { SEED_BN } from "./seedBn";
import type { Approval, AuditEvent, Case, Domain, HelpRequest, Notice, Paper, Prefs, RequestStatus, Sharing, State, Step, Txt, User } from "./types";
const x = (en: string, bn: string): Txt => ({ en, bn });
export const SSR_NOW = Date.UTC(2026, 11, 24, 6);
export const iso = (t: number) => new Date(t).toISOString();

export const defaultPrefs = (): Prefs => ({ on: true, evening: false, online: false, free: false, ownLang: false, past: [] });
export const defaultSharing = (): Sharing => ({
  attorney: { status: true, papers: true, work: false, money: false },
  nonprofit: { status: false, papers: false, work: true, money: true },
  recruiter: { status: false, papers: false, work: true, money: false },
});

type P = { id: string; name: string; from: Txt; job: Txt; licence: Txt; paper: Txt; lang: "en" | "bn"; done: string[]; days: number };
/** Days until each person's permit check and filing are due, so deadlines differ. */
const DUE: Record<string, [number, number]> = { "U-01": [21, 45], "U-02": [9, 18], "U-03": [12, 33], "U-04": [58, 82], "U-05": [40, 61], "U-06": [29, 52] };
const people: P[] = [
  { id: "U-01", name: "Nadia Rahman", from: x("Bangladesh", "বাংলাদেশ"), job: x("Nurse", "নার্স"), licence: x("Pass the nursing licence exam", "নার্সিং লাইসেন্স পরীক্ষা পাস করা"), paper: x("nursing diploma", "নার্সিং ডিপ্লোমা"), lang: "bn", done: ["mentor"], days: 64 },
  { id: "U-02", name: "Rafiq Hasan", from: x("Bangladesh", "বাংলাদেশ"), job: x("Electrician", "ইলেকট্রিশিয়ান"), licence: x("Pass the electrician licence exam", "ইলেকট্রিশিয়ান লাইসেন্স পরীক্ষা পাস করা"), paper: x("trade certificate", "কারিগরি সনদ"), lang: "bn", done: ["mentor", "diploma", "interview", "law-check"], days: 140 },
  { id: "U-03", name: "Lucia Morales", from: x("Guatemala", "গুয়াতেমালা"), job: x("Teacher", "শিক্ষক"), licence: x("Get a teaching licence", "শিক্ষকতার লাইসেন্স নেওয়া"), paper: x("teaching degree", "শিক্ষকতার ডিগ্রি"), lang: "en", done: ["diploma", "eval", "english", "interview", "bridge", "benefits"], days: 300 },
  { id: "U-04", name: "Abel Tadesse", from: x("Ethiopia", "ইথিওপিয়া"), job: x("Accountant", "হিসাবরক্ষক"), licence: x("Pass the accounting exam", "হিসাবরক্ষণ পরীক্ষা পাস করা"), paper: x("accounting degree", "হিসাববিজ্ঞানের ডিগ্রি"), lang: "en", done: ["benefits"], days: 40 },
  { id: "U-05", name: "Olena Koval", from: x("Ukraine", "ইউক্রেন"), job: x("Civil engineer", "সিভিল ইঞ্জিনিয়ার"), licence: x("Pass the engineering exam", "ইঞ্জিনিয়ারিং পরীক্ষা পাস করা"), paper: x("engineering degree", "ইঞ্জিনিয়ারিং ডিগ্রি"), lang: "en", done: ["diploma", "eval", "english", "mentor", "law-check"], days: 210 },
  { id: "U-06", name: "Karim Noori", from: x("Afghanistan", "আফগানিস্তান"), job: x("Pharmacist", "ফার্মাসিস্ট"), licence: x("Pass the pharmacy exam", "ফার্মেসি পরীক্ষা পাস করা"), paper: x("pharmacy degree", "ফার্মেসি ডিগ্রি"), lang: "en", done: ["english"], days: 95 },
];
export function makeSteps(p: Pick<P, "id" | "job" | "licence" | "paper" | "done">, now: number): Step[] {
  const s = (key: string, domain: Domain, title: Txt, why: Txt, days: number, deps: string[], due?: number): Step => ({ key, domain, title, why, days, deps, done: p.done.includes(key), due: due ? iso(now + due * DAY) : undefined });
  const [check, file] = DUE[p.id] ?? [21, 45];
  return [
    s("diploma", "documents", x(`Translate your ${p.paper.en}`, `আপনার ${p.paper.bn} অনুবাদ করান`), x("Evaluators and employers cannot read it until it is in English.", "ইংরেজিতে না হলে মূল্যায়নকারী ও নিয়োগদাতা পড়তে পারেন না।"), 4, []),
    s("law-check", "law", x("Check your work permit renewal", "ওয়ার্ক পারমিট নবায়ন যাচাই করুন"), x("A gap in your permit can stop your job.", "পারমিটে ফাঁক পড়লে চাকরি থেমে যেতে পারে।"), 6, [], check),
    s("interview", "interview", x("Practise a job interview", "চাকরির ইন্টারভিউ অনুশীলন"), x("Interviews here may work differently from home.", "এখানকার ইন্টারভিউ দেশের থেকে আলাদা হতে পারে।"), 3, []),
    s("english", "english", x("Take English for work", "কাজের ইংরেজি শিখুন"), x("Licence exams are in English.", "লাইসেন্স পরীক্ষা ইংরেজিতে হয়।"), 45, []),
    s("benefits", "benefits", x("Check food and health help", "খাদ্য ও স্বাস্থ্য সহায়তা যাচাই"), x("It can carry you until the first pay day.", "প্রথম বেতন পর্যন্ত চলতে সাহায্য করে।"), 5, []),
    s("mentor", "community", x("Meet a mentor from your profession", "আপনার পেশার মেন্টরের সাথে দেখা"), x("They have done these steps already.", "তাঁরা এই ধাপগুলো পার হয়েছেন।"), 6, []),
    s("eval", "credentials", x("Get your diploma evaluated", "ডিগ্রি মূল্যায়ন করান"), x("It shows what your degree equals here.", "এখানে আপনার ডিগ্রি কিসের সমান তা দেখায়।"), 25, ["diploma"]),
    s("bridge", "work", x("Start a first job in your field", "নিজ ক্ষেত্রে প্রথম চাকরি শুরু"), x("Pay now, while the licence takes time.", "লাইসেন্স হতে সময় লাগে, ততদিন আয় হবে।"), 10, ["diploma", "interview"]),
    s("permit", "law", x("File the work permit renewal", "ওয়ার্ক পারমিট নবায়নের আবেদন"), x("Your lawyer files it after the check.", "যাচাইয়ের পর আইনজীবী আবেদন করেন।"), 14, ["law-check"], file),
    s("lease", "housing", x("Sign your own lease", "নিজের নামে বাসা ভাড়া"), x("Landlords ask for proof of pay.", "বাড়িওয়ালা আয়ের প্রমাণ চান।"), 14, ["bridge"]),
    s("address", "law", x("Report your new address", "নতুন ঠিকানা জানান"), x("Due within 10 days of moving.", "বাসা বদলের ১০ দিনের মধ্যে জানাতে হয়।"), 1, ["lease"]),
    s("licence", "credentials", p.licence, x("The last gate before your own profession.", "নিজের পেশায় ফেরার আগের শেষ ধাপ।"), 90, ["eval", "english"]),
    s("goal-job", "work", x(`Work as a ${p.job.en.toLowerCase()} again`, `আবার ${p.job.bn} হিসেবে কাজ`), x("The reason for all of this.", "এত কিছু এর জন্যই।"), 21, ["licence", "permit"]),
  ];
}
type R = [string, string, RequestStatus, number, string?, string?];
// user, words, final status, days ago, helper note, answer
const reqs: R[] = [
  ["U-01", "I want evening English classes, free, I start in 2 weeks", "approved", 3, "Seat held in the Tuesday and Thursday group."],
  ["U-01", "Is there free food help near me this week?", "submitted", 1],
  ["U-01", "I need a lawyer to check my work permit, online, in Bangla", "needs_info", 2, "What date is printed on your permit card?"],
  ["U-01", "I would like a mentor who was also a nurse", "completed", 20, "Matched with a retired nurse."],
  ["U-01", "Need a room within 3 days, budget $450", "withdrawn", 12],
  ["U-02", "ডিগ্রি মূল্যায়ন করতে চাই, ১ মাসের মধ্যে", "submitted", 1],
  ["U-02", "I need a job this week, any electrician work", "submitted", 0],
  ["U-02", "Interview practice online please, free", "completed", 15, "Went very well."],
  ["U-02", "Translate my trade certificate, $40", "completed", 28, "Certificate checked."],
  ["U-02", "My boss took my passport and I am not allowed to leave", "submitted", 0],
  ["U-03", "I need help to read a lease, free, this week", "approved", 2, "Counsellor will call on Monday."],
  ["U-03", "Licence coaching for teachers in the evening", "submitted", 2],
  ["U-03", "Renew my work permit with a lawyer in 10 days", "submitted", 3],
  ["U-03", "Degree evaluation, I can pay $200", "completed", 60, "Report received."],
  ["U-04", "Translate accounting degree within 2 days, $100", "submitted", 1],
  ["U-04", "I feel alone here, I want to meet people", "approved", 4, "Invited to the Friday dinner."],
  ["U-04", "A lawyer for free to look at my work permit", "rejected", 6, "Please bring your last letter first, then ask again."],
  ["U-04", "Free evening English", "submitted", 4],
  ["U-05", "Civil engineer job with a checked employer", "submitted", 2],
  ["U-05", "Engineering licence coach, online", "approved", 5, "First call is on Wednesday."],
  ["U-05", "Room for one month, $300", "rejected", 9, "This room costs more than your budget. A counsellor can look for others."],
  ["U-05", "English class online for engineers", "completed", 45, "Finished level 4."],
  ["U-06", "Translate pharmacy degree for free", "submitted", 2],
  ["U-06", "Health insurance help for my family", "approved", 3, "Private appointment set."],
  ["U-06", "Practice interview in the evening", "submitted", 5],
  ["U-06", "Free lawyer online for work permit", "needs_info", 3, "Is this your first renewal?"],
  ["U-06", "Weekend job fair", "withdrawn", 14],
];
export function buildSeed(now: number): State {
  const users: User[] = [
    ...people.map((p): User => ({ id: p.id, name: p.name, role: "newcomer", from: p.from, job: p.job, lang: p.lang, arrived: iso(now - p.days * DAY) })),
    { id: "H-01", name: "Grace Whitfield", role: "helper", desk: "attorney", lang: "en" },
    { id: "H-02", name: "Samuel Ortega", role: "helper", desk: "nonprofit", lang: "en" },
    { id: "H-03", name: "Priya Sen", role: "helper", desk: "recruiter", lang: "en" },
  ];
  const cases: Case[] = people.map((p, i) => ({ id: `CASE-0${i + 1}`, userId: p.id, createdAt: iso(now - p.days * DAY), steps: makeSteps(p, now) }));
  const requests: HelpRequest[] = [], approvals: Approval[] = [], notices: Notice[] = [], audit: AuditEvent[] = [];
  let n = 0;
  const id = (p: string) => `${p}-${String(++n).padStart(4, "0")}`;
  const helper = { attorney: users[6], nonprofit: users[7], recruiter: users[8] };
  [...reqs].sort((a, b) => b[3] - a[3]).forEach(([uid, text, status, ago, note]) => {
    const u = users.find((q) => q.id === uid)!, c = cases.find((q) => q.userId === uid)!;
    const at = now - ago * DAY - (2 + ((n * 13) % 7)) * 3600000 - ((n * 17) % 53) * 60000, rid = id("REQ");
    const rec = orchestrate({ text, userLang: u.lang, c, open: [], at: iso(at), id: id("REC") });
    const domain = rec.intake.domain ?? "community", desk = rec.intake.urgent ? "nonprofit" : DESK_OF[domain], h = helper[desk];
    // Finished requests belong to the finished step of that area, not to the next open one.
    const stepKey = status === "completed" ? c.steps.find((s) => s.domain === domain && s.done)?.key : rec.intake.stepKey;
    const opt = rec.ranked[0]?.optionId ?? null;
    const r: HelpRequest = { id: rid, userId: uid, text: rec.intake.text, domain, desk, stepKey, optionId: opt, rec, status, urgent: rec.intake.urgent, createdAt: iso(at), updatedAt: iso(status === "submitted" ? at : at + (1.5 + ((n * 7) % 11) * 1.7) * 3600000), helperNote: status === "needs_info" ? undefined : note, question: status === "needs_info" ? note : undefined };
    requests.push(r);
    audit.push({ id: id("AUD"), at: iso(at), who: u.name, role: "newcomer", action: "Asked for help", target: rid, why: r.text, before: "none", after: "submitted" });
    if (status !== "submitted" && status !== "withdrawn") {
      const d = status === "rejected" ? "rejected" : status === "needs_info" ? "asked" : "approved";
      approvals.push({ id: id("APR"), requestId: rid, helperId: h.id, decision: d, note: note ?? "", at: r.updatedAt });
      audit.push({ id: id("AUD"), at: r.updatedAt, who: h.name, role: "helper", action: d === "asked" ? "Asked a question" : d === "rejected" ? "Did not approve" : "Approved", target: rid, why: note ?? "", before: "submitted", after: status === "completed" ? "approved" : status });
      if (status === "approved" && stepKey) { const s = c.steps.find((q) => q.key === stepKey); if (s && !s.done) s.bookedBy = rid; }
      notices.push({ id: id("NTC"), to: uid, at: r.updatedAt, read: ago > 3, requestId: rid, text: d === "asked" ? x(`${h.name} asked: ${note}`, `${h.name} জানতে চেয়েছেন: ${SEED_BN[note ?? ""] ?? note}`) : d === "rejected" ? x(`Not approved. ${note}`, `অনুমোদিত হয়নি। ${SEED_BN[note ?? ""] ?? note}`) : x(`${h.name} approved: ${kb(opt)?.title.en}`, `${h.name} অনুমোদন করেছেন: ${kb(opt)?.title.bn}`) });
      if (status === "completed") audit.push({ id: id("AUD"), at: iso(Date.parse(r.updatedAt) + 9 * 3600000), who: u.name, role: "newcomer", action: "Marked as done", target: rid, why: "Service finished", before: "approved", after: "completed" });
    } else if (status === "withdrawn") audit.push({ id: id("AUD"), at: r.updatedAt, who: u.name, role: "newcomer", action: "Cancelled request", target: rid, why: "Changed my mind", before: "submitted", after: "withdrawn" });
    if (status === "submitted") notices.push({ id: id("NTC"), to: desk, at: iso(at), read: false, requestId: rid, text: x(`${u.name} asked for help: ${r.text}`, `${u.name} সাহায্য চেয়েছেন: ${SEED_BN[r.text] ?? r.text}`) });
  });
  const pp = (i: number, userId: string, title: Txt, original: Paper["original"], translation: Paper["translation"], exp?: number): Paper => ({ id: `PAP-0${i}`, userId, title, original, translation, expires: exp ? iso(now + exp * DAY) : undefined });
  const papers = [
    pp(1, "U-01", x("Work permit card", "ওয়ার্ক পারমিট কার্ড"), "en", "not_needed", 66), pp(2, "U-01", x("Passport", "পাসপোর্ট"), "en", "not_needed", 900),
    pp(3, "U-01", x("Nursing diploma", "নার্সিং ডিপ্লোমা"), "bn", "missing"), pp(4, "U-01", x("Birth certificate", "জন্ম সনদ"), "bn", "draft"), pp(5, "U-01", x("Vaccination record", "টিকার কার্ড"), "bn", "certified"),
    pp(6, "U-02", x("Trade certificate", "কারিগরি সনদ"), "bn", "certified"), pp(7, "U-02", x("Work permit card", "ওয়ার্ক পারমিট কার্ড"), "en", "not_needed", 25), pp(8, "U-04", x("Accounting degree", "হিসাববিজ্ঞানের ডিগ্রি"), "other", "missing"), pp(9, "U-06", x("Pharmacy degree", "ফার্মেসি ডিগ্রি"), "other", "missing"),
  ];
  const prefs: Record<string, Prefs> = Object.fromEntries(people.map((p) => [p.id, defaultPrefs()]));
  prefs["U-01"] = { ...defaultPrefs(), evening: true, ownLang: true, past: [{ optionId: "KB-09", result: "chosen", at: iso(now - 3 * DAY) }] };
  const sharing: Record<string, Sharing> = Object.fromEntries(people.map((p) => [p.id, defaultSharing()]));
  sharing["U-04"].recruiter.work = false; sharing["U-03"].attorney.papers = false; sharing["U-05"].recruiter.papers = true; sharing["U-06"].nonprofit.work = false;
  // Two helpers picked a different service than the first suggestion.
  approvals.filter((a) => a.decision === "approved").slice(1, 3).forEach((a) => { const r = requests.find((q) => q.id === a.requestId)!, alt = r.rec.ranked[1]?.optionId; if (!alt) return; a.decision = "changed"; const old = r.optionId; r.optionId = alt; r.changed = true; const e = audit.find((q) => q.target === r.id && q.action === "Approved"); if (e) { e.action = "Approved with changes"; e.before = `submitted (${old})`; e.after = `approved (${alt})`; } const m = notices.find((q) => q.requestId === r.id && q.to === r.userId); if (m) m.text = x(`${helper[r.desk].name} approved: ${kb(alt)?.title.en} (changed for you)`, `${helper[r.desk].name} অনুমোদন করেছেন: ${kb(alt)?.title.bn} (আপনার জন্য বদলানো)`); });
  audit.sort((a, b) => b.at.localeCompare(a.at)); notices.sort((a, b) => b.at.localeCompare(a.at)); requests.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return { v: 3, role: "newcomer", desk: "nonprofit", lang: "en", userId: "U-01", users, cases, requests, approvals, notices, prefs, audit, papers, drafts: [], sharing, seq: 1000 };
}
