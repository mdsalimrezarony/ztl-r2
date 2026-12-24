import { MAX_TEXT, maskIds, orchestrate } from "./agents";
import { statusOf, unlocks } from "./board";
import { DESK_OF, DESKS, SHARE } from "./labels";
import { kb } from "./kb";
import { buildSeed, defaultPrefs, iso } from "./seed";
import { TRANSITIONS } from "./types";
import type { AuditEvent, Desk, Domain, HelpRequest, Notice, Paper, Prefs, Recommendation, RequestStatus, Role, ShareKey, State, Txt } from "./types";
const x = (en: string, bn: string): Txt => ({ en, bn });
export interface Result { state: State; ok: boolean; msg: Txt; id?: string }
const fail = (state: State, en: string, bn: string): Result => ({ state, ok: false, msg: x(en, bn) });

const nid = (s: State, p: string): [State, string] => [{ ...s, seq: s.seq + 1 }, `${p}-${s.seq + 1}`];
function log(s: State, now: number, e: Omit<AuditEvent, "id" | "at">): State { const [n, id] = nid(s, "AUD"); return { ...n, audit: [{ id, at: iso(now), ...e }, ...n.audit] }; }
function tell(s: State, now: number, to: string, text: Txt, requestId?: string): State { const [n, id] = nid(s, "NTC"); const m: Notice = { id, to, text, at: iso(now), read: false, requestId }; return { ...n, notices: [m, ...n.notices] }; }
export const me = (s: State) => s.users.find((u) => u.id === s.userId);
export const caseOf = (s: State, uid = s.userId) => s.cases.find((c) => c.userId === uid);
export const helperOf = (s: State, d: Desk) => s.users.find((u) => u.desk === d)!;
const patch = (s: State, id: string, p: Partial<HelpRequest>, now: number): State => ({ ...s, requests: s.requests.map((r) => (r.id === id ? { ...r, ...p, updatedAt: iso(now) } : r)) });
const setStep = (s: State, uid: string, key: string | undefined, p: { done?: boolean; bookedBy?: string | undefined }): State => key ? { ...s, cases: s.cases.map((c) => (c.userId === uid ? { ...c, steps: c.steps.map((t) => (t.key === key ? { ...t, ...p } : t)) } : c)) } : s;
export const canMove = (a: RequestStatus, b: RequestStatus) => TRANSITIONS[a].includes(b);
export const checkText = (t: string): Txt | null => !t.trim() ? x("Write a few words about what you need. For example: I need a job.", "কী দরকার তা কয়েক শব্দে লিখুন। যেমন: আমার চাকরি দরকার।") : t.trim().length < 4 ? x("Please add a little more, so we can understand.", "আরেকটু লিখুন, যাতে আমরা বুঝতে পারি।") : t.length > MAX_TEXT ? x(`This is ${t.length} letters long. Please keep it under ${MAX_TEXT}.`, `এটি ${t.length} অক্ষর। ${MAX_TEXT} অক্ষরের মধ্যে রাখুন।`) : null;

export function suggest(s: State, now: number, text: string, domain?: Domain, stepKey?: string, tweak?: Parameters<typeof orchestrate>[0]["tweak"]): Recommendation {
  return orchestrate({ text, domain, stepKey, tweak, userLang: me(s)?.lang ?? s.lang, prefs: s.prefs[s.userId], c: caseOf(s), open: s.requests.filter((r) => r.userId === s.userId), at: iso(now), id: `REC-${s.seq + 1}` });
}
export function submit(s0: State, now: number, rec: Recommendation, optionId: string | null): Result {
  const err = checkText(rec.intake.text);
  if (err) return { state: s0, ok: false, msg: err };
  const u = me(s0);
  if (!u) return fail(s0, "There is no profile here. Use Reset demo data to start again.", "এখানে কোনো প্রোফাইল নেই। আবার শুরু করতে ডেমো রিসেট করুন।");
  const domain = rec.intake.domain ?? (rec.intake.urgent ? "community" : null);
  if (!domain) return fail(s0, "Pick an area first, so the right person gets this.", "আগে একটি বিষয় বেছে নিন, যাতে ঠিক মানুষের কাছে যায়।");
  if (!rec.intake.urgent && !optionId) return fail(s0, "Choose one option first.", "আগে একটি বিকল্প বেছে নিন।");
  const dup = s0.requests.find((r) => r.userId === u.id && r.domain === domain && r.stepKey === rec.intake.stepKey && r.urgent === rec.intake.urgent && ["submitted", "needs_info", "approved"].includes(r.status));
  if (dup) return { ...fail(s0, `You already asked for this (${dup.id}). Open it in "My requests" or cancel it first.`, `আপনি এটি আগেই চেয়েছেন (${dup.id})। "আমার অনুরোধ" দেখুন বা আগে সেটি বাতিল করুন।`), id: dup.id };
  const [s1, id] = nid(s0, "REQ"); let s = s1;
  const desk = rec.intake.urgent ? "nonprofit" : DESK_OF[domain], h = helperOf(s, desk);
  const r: HelpRequest = { id, userId: u.id, text: rec.intake.text, domain, desk, stepKey: rec.intake.stepKey, optionId, rec, status: "submitted", urgent: rec.intake.urgent, createdAt: iso(now), updatedAt: iso(now) };
  s = { ...s, requests: [r, ...s.requests] };
  if (optionId) s = remember(s, u.id, optionId, "chosen", now);
  s = log(s, now, { who: u.name, role: "newcomer", action: "Asked for help", target: id, why: r.text, before: "none", after: "submitted" });
  s = tell(s, now, desk, x(`${u.name} asked for help: ${r.text}`, `${u.name} সাহায্য চেয়েছেন: ${r.text}`), id);
  s = tell(s, now, u.id, x(`Sent to ${h.name} (${DESKS[desk].en}). Nothing is booked yet.`, `${h.name} (${DESKS[desk].bn}) এর কাছে পাঠানো হয়েছে। এখনও কিছু বুক হয়নি।`), id);
  return { state: s, ok: true, id, msg: x(`Sent to ${h.name}. You will see the answer on your board. You can still cancel.`, `${h.name} এর কাছে পাঠানো হয়েছে। উত্তর আপনার বোর্ডে আসবে। এখনও বাতিল করা যায়।`) };
}
function remember(s: State, uid: string, optionId: string, result: "chosen" | "rejected", now: number): State {
  const p = s.prefs[uid]; if (!p?.on) return s;
  return { ...s, prefs: { ...s.prefs, [uid]: { ...p, past: [{ optionId, result, at: iso(now) }, ...p.past.filter((q) => q.optionId !== optionId)].slice(0, 12) } } };
}
export function decide(s0: State, now: number, id: string, d: "approve" | "reject" | "ask", note: string, optionId?: string | null): Result {
  const r = s0.requests.find((q) => q.id === id);
  if (!r) return fail(s0, "This request no longer exists.", "এই অনুরোধটি আর নেই।");
  const to: RequestStatus = d === "approve" ? "approved" : d === "reject" ? "rejected" : "needs_info";
  if (r.status === to) return fail(s0, "This was already decided. Nothing changed.", "এটির সিদ্ধান্ত আগেই হয়েছে। কিছু বদলায়নি।");
  if (!canMove(r.status, to)) return fail(s0, `This request is "${r.status}", so it cannot be changed this way.`, "এই অবস্থায় অনুরোধটি এভাবে বদলানো যায় না।");
  if (d !== "approve" && note.trim().length < 5) return fail(s0, "Write a short reason or question first. The person will read it.", "আগে ছোট করে কারণ বা প্রশ্ন লিখুন। ব্যক্তি এটি পড়বেন।");
  const opt = optionId === undefined ? r.optionId : optionId;
  if (d === "approve" && !opt && !r.urgent) return fail(s0, "Choose a service before you approve.", "অনুমোদনের আগে একটি সেবা বেছে নিন।");
  const clean = maskIds(note.trim()).text.slice(0, 300), changed = d === "approve" && opt !== r.optionId, h = helperOf(s0, r.desk);
  let s = patch(s0, id, { status: to, optionId: opt, changed: changed || r.changed, ...(d === "ask" ? { question: clean, answer: undefined } : { helperNote: clean }) }, now);
  const [n, aid] = nid(s, "APR");
  s = { ...n, approvals: [{ id: aid, requestId: id, helperId: h.id, decision: d === "ask" ? "asked" : d === "reject" ? "rejected" : changed ? "changed" : "approved", note: clean, at: iso(now) }, ...n.approvals] };
  if (d === "approve") s = setStep(s, r.userId, r.stepKey, { bookedBy: id });
  if (d === "reject" && opt) s = remember(s, r.userId, opt, "rejected", now);
  const t = kb(opt)?.title ?? x("a personal call", "সরাসরি ফোন");
  s = log(s, now, { who: h.name, role: "helper", action: d === "ask" ? "Asked a question" : d === "reject" ? "Did not approve" : changed ? "Approved with changes" : "Approved", target: id, why: clean || "Best match for the request", before: r.status + (changed ? ` (${r.optionId})` : ""), after: to + (changed ? ` (${opt})` : "") });
  s = tell(s, now, r.userId, d === "ask" ? x(`${h.name} asked: ${clean}`, `${h.name} জানতে চেয়েছেন: ${clean}`) : d === "reject" ? x(`Not approved. ${clean}`, `অনুমোদিত হয়নি। ${clean}`) : x(`${h.name} approved: ${t.en}${changed ? " (changed for you)" : ""}`, `${h.name} অনুমোদন করেছেন: ${t.bn}${changed ? " (আপনার জন্য বদলানো)" : ""}`), id);
  s = tell(s, now, r.desk, x(`You ${d === "ask" ? "asked about" : d === "reject" ? "did not approve" : "approved"} ${id}`, `${id}: সিদ্ধান্ত সংরক্ষিত`), id);
  return { state: s, ok: true, id, msg: d === "approve" ? x("Approved. The person was told and the step is booked.", "অনুমোদিত। ব্যক্তিকে জানানো হয়েছে ও ধাপটি বুক হয়েছে।") : d === "reject" ? x("Not approved. The person will see your reason.", "অনুমোদিত নয়। ব্যক্তি আপনার কারণ দেখবেন।") : x("Question sent. The request waits for the answer.", "প্রশ্ন পাঠানো হয়েছে। উত্তরের অপেক্ষা।") };
}
export function undoDecision(s0: State, now: number, id: string): Result {
  const r = s0.requests.find((q) => q.id === id);
  if (!r || !["approved", "rejected"].includes(r.status)) return fail(s0, "There is nothing to undo.", "ফেরানোর কিছু নেই।");
  const h = helperOf(s0, r.desk);
  let s = patch(s0, id, { status: "submitted", helperNote: undefined }, now);
  if (r.status === "approved") s = setStep(s, r.userId, r.stepKey, { bookedBy: undefined });
  const [n, aid] = nid(s, "APR");
  s = { ...n, approvals: [{ id: aid, requestId: id, helperId: h.id, decision: "undone", note: "", at: iso(now) }, ...n.approvals] };
  s = log(s, now, { who: h.name, role: "helper", action: "Took back a decision", target: id, why: "Undo", before: r.status, after: "submitted" });
  s = tell(s, now, r.userId, x(`${h.name} is looking at ${id} again.`, `${h.name} আবার ${id} দেখছেন।`), id);
  return { state: s, ok: true, msg: x("Undone. The request is back in the queue.", "ফেরানো হয়েছে। অনুরোধ আবার তালিকায়।") };
}
export function withdraw(s0: State, now: number, id: string): Result {
  const r = s0.requests.find((q) => q.id === id);
  if (!r || !canMove(r.status, "withdrawn")) return fail(s0, "This can no longer be cancelled.", "এটি আর বাতিল করা যায় না।");
  let s = patch(s0, id, { status: "withdrawn" }, now);
  s = setStep(s, r.userId, r.status === "approved" ? r.stepKey : undefined, { bookedBy: undefined });
  s = log(s, now, { who: me(s)?.name ?? "User", role: "newcomer", action: "Cancelled request", target: id, why: "Cancelled by the person", before: r.status, after: "withdrawn" });
  s = tell(s, now, r.desk, x(`${id} was cancelled.`, `${id} বাতিল হয়েছে।`), id);
  return { state: s, ok: true, msg: x("Cancelled. You can ask again any time.", "বাতিল হয়েছে। যেকোনো সময় আবার চাইতে পারেন।") };
}
export function answer(s0: State, now: number, id: string, text: string): Result {
  const r = s0.requests.find((q) => q.id === id);
  if (!r || r.status !== "needs_info") return fail(s0, "This question is already closed.", "এই প্রশ্নটি বন্ধ হয়ে গেছে।");
  if (!text.trim()) return fail(s0, "Write your answer first.", "আগে উত্তর লিখুন।");
  const clean = maskIds(text.trim().slice(0, 300)).text;
  let s = patch(s0, id, { status: "submitted", answer: clean }, now);
  s = log(s, now, { who: me(s)?.name ?? "User", role: "newcomer", action: "Answered a question", target: id, why: clean, before: "needs_info", after: "submitted" });
  s = tell(s, now, r.desk, x(`New answer on ${id}: ${clean}`, `${id} এর নতুন উত্তর: ${clean}`), id);
  return { state: s, ok: true, msg: x("Answer sent. The helper will look again.", "উত্তর পাঠানো হয়েছে। সহায়ক আবার দেখবেন।") };
}
export function finishStep(s0: State, now: number, key: string): Result {
  const c = caseOf(s0), st = c?.steps.find((t) => t.key === key);
  if (!c || !st) return fail(s0, "This step was not found.", "ধাপটি পাওয়া যায়নি।");
  const before = statusOf(st, c.steps);
  if (before === "done") return fail(s0, "This step is already done.", "ধাপটি আগেই সম্পন্ন।");
  if (before === "waiting") return fail(s0, "Finish the earlier step first.", "আগের ধাপটি আগে শেষ করুন।");
  const wasReady = new Set(c.steps.filter((t) => statusOf(t, c.steps) === "ready").map((t) => t.key));
  let s = setStep(s0, s0.userId, key, { done: true });
  if (st.bookedBy) s = patch(s, st.bookedBy, { status: "completed" }, now);
  const after = caseOf(s)!.steps, opened = after.filter((t) => statusOf(t, after) === "ready" && !wasReady.has(t.key));
  s = log(s, now, { who: me(s)?.name ?? "User", role: "newcomer", action: "Finished a step", target: st.title.en, why: opened.length ? `Unlocked: ${opened.map((o) => o.title.en).join(", ")}` : "Step finished", before, after: "done" });
  s = tell(s, now, s.userId, opened.length ? x(`Done. This opened: ${opened.map((o) => o.title.en).join(", ")}`, `সম্পন্ন। এতে খুলেছে: ${opened.map((o) => o.title.bn).join(", ")}`) : x(`Done: ${st.title.en}`, `সম্পন্ন: ${st.title.bn}`));
  if (st.bookedBy) s = tell(s, now, DESK_OF[st.domain], x(`${me(s)?.name} finished: ${st.title.en}`, `${me(s)?.name} শেষ করেছেন: ${st.title.bn}`), st.bookedBy);
  return { state: s, ok: true, msg: opened.length ? x(`Done. ${opened.length} new step(s) opened.`, `সম্পন্ন। ${opened.length}টি নতুন ধাপ খুলেছে।`) : x("Done. Well done.", "সম্পন্ন। দারুণ।") };
}
export function setPrefs(s0: State, now: number, p: Partial<Prefs>): Result {
  const old = s0.prefs[s0.userId] ?? defaultPrefs();
  const s = log({ ...s0, prefs: { ...s0.prefs, [s0.userId]: { ...old, ...p } } }, now, { who: me(s0)?.name ?? "User", role: "newcomer", action: "Changed what Onward remembers", target: Object.keys(p).join(", "), why: "Changed by the person", before: JSON.stringify(Object.fromEntries(Object.keys(p).map((k) => [k, k === "past" ? `${old.past.length} items` : old[k as keyof Prefs]]))), after: JSON.stringify(Object.fromEntries(Object.entries(p).map(([k, v]) => [k, Array.isArray(v) ? `${v.length} items` : v]))) });
  return { state: s, ok: true, msg: x("Saved. The next suggestions will use this.", "সংরক্ষিত। পরের পরামর্শে এটি ব্যবহার হবে।") };
}
export function setShare(s0: State, now: number, d: Desk, k: ShareKey, on: boolean): Result {
  const cur = s0.sharing[s0.userId];
  if (!cur) return fail(s0, "There is no profile here.", "এখানে কোনো প্রোফাইল নেই।");
  let s: State = { ...s0, sharing: { ...s0.sharing, [s0.userId]: { ...cur, [d]: { ...cur[d], [k]: on } } } };
  s = log(s, now, { who: me(s)?.name ?? "User", role: "newcomer", action: "Changed sharing", target: `${DESKS[d].en}: ${SHARE[k].en}`, why: "Changed by the person", before: cur[d][k] ? "shared" : "hidden", after: on ? "shared" : "hidden" });
  return { state: s, ok: true, msg: on ? x(`${DESKS[d].en} can now see: ${SHARE[k].en}.`, `${DESKS[d].bn} এখন দেখতে পারবেন: ${SHARE[k].bn}।`) : x(`Hidden from ${DESKS[d].en}: ${SHARE[k].en}.`, `${DESKS[d].bn} আর দেখতে পারবেন না: ${SHARE[k].bn}।`) };
}
export function addPaper(s0: State, now: number, title: string, original: Paper["original"], expires: string): Result {
  const t = maskIds(title.trim()).text;
  if (t.length < 3 || t.length > 60) return fail(s0, "Give the paper a name of 3 to 60 letters.", "কাগজের নাম ৩ থেকে ৬০ অক্ষরে লিখুন।");
  const e = expires ? Date.parse(expires) : 0;
  if (expires && (Number.isNaN(e) || e < Date.UTC(1990, 0) || e > Date.UTC(2100, 0))) return fail(s0, "That date does not look right. Check the year.", "তারিখটি ঠিক মনে হচ্ছে না। সাল দেখুন।");
  if (s0.papers.some((p) => p.userId === s0.userId && p.title.en.toLowerCase() === t.toLowerCase())) return fail(s0, "This paper is already in your list.", "এই কাগজ আগেই তালিকায় আছে।");
  const [s1, id] = nid(s0, "PAP"); let s = s1;
  s = { ...s, papers: [{ id, userId: s.userId, title: x(t, t), original, translation: original === "en" ? "not_needed" : "missing", expires: e ? iso(e) : undefined }, ...s.papers] };
  s = log(s, now, { who: me(s)?.name ?? "User", role: "newcomer", action: "Added a paper", target: t, why: "Added by the person", before: "none", after: "listed" });
  return { state: s, ok: true, msg: x("Added. Only the name and date are kept, not the paper.", "যোগ হয়েছে। শুধু নাম ও তারিখ রাখা হয়, কাগজ নয়।") };
}
export function removePaper(s0: State, now: number, id: string): Result {
  const p = s0.papers.find((q) => q.id === id); if (!p) return fail(s0, "Already removed.", "আগেই সরানো হয়েছে।");
  return { state: log({ ...s0, papers: s0.papers.filter((q) => q.id !== id) }, now, { who: me(s0)?.name ?? "User", role: "newcomer", action: "Removed a paper", target: p.title.en, why: "Removed by the person", before: "listed", after: "removed" }), ok: true, msg: x("Removed.", "সরানো হয়েছে।") };
}
export function saveDraft(s0: State, now: number, d: { to: string; topic: string; body: string }, send: boolean): Result {
  if (d.body.trim().length < 10) return fail(s0, "The message is too short to send.", "বার্তাটি খুব ছোট।");
  const [s1, id] = nid(s0, "MSG"); let s = s1;
  s = { ...s, drafts: [{ id, userId: s.userId, ...d, body: maskIds(d.body).text, status: send ? "sent" : "draft", at: iso(now) }, ...s.drafts] };
  s = log(s, now, { who: me(s)?.name ?? "User", role: "newcomer", action: send ? "Approved and sent a message (simulated)" : "Saved a draft", target: `${id} to ${d.to}`, why: d.topic, before: "draft", after: send ? "sent" : "draft" });
  if (send) { const desk = s.users.find((u) => u.name === d.to)?.desk; if (desk) s = tell(s, now, desk, x(`Message from ${me(s)?.name}: ${d.topic}`, `${me(s)?.name} এর বার্তা: ${d.topic}`)); }
  return { state: s, ok: true, msg: send ? x("Sent (simulated). The helper has a notice.", "পাঠানো হয়েছে (সিমুলেটেড)। সহায়ক জানতে পেরেছেন।") : x("Draft saved. Nothing was sent.", "খসড়া রাখা হয়েছে। কিছু পাঠানো হয়নি।") };
}
export const inbox = (s: State, role: Role = s.role) => s.notices.filter((n) => (role === "newcomer" ? n.to === s.userId : ["attorney", "nonprofit", "recruiter"].includes(n.to)));
export function markRead(s: State, role: Role): State { const ids = new Set(inbox(s, role).map((n) => n.id)); return { ...s, notices: s.notices.map((n) => (ids.has(n.id) ? { ...n, read: true } : n)) }; }
export function exportUser(s: State, uid = s.userId) {
  const ids = new Set(s.requests.filter((r) => r.userId === uid).map((r) => r.id));
  return { exportedFrom: "Onward demo (this browser only)", user: s.users.find((u) => u.id === uid) ?? null, case: caseOf(s, uid) ?? null, requests: s.requests.filter((r) => r.userId === uid), approvals: s.approvals.filter((a) => ids.has(a.requestId)), notices: s.notices.filter((n) => n.to === uid), preferences: s.prefs[uid] ?? null, sharing: s.sharing[uid] ?? null, papers: s.papers.filter((p) => p.userId === uid), messages: s.drafts.filter((d) => d.userId === uid) };
}
/** Removes the person and every record tied to them. The audit keeps one line with no name in it. */
export function deleteUser(s: State, now: number, uid = s.userId): Result {
  const u = s.users.find((q) => q.id === uid); if (!u) return fail(s, "This data was already deleted.", "তথ্য আগেই মুছে ফেলা হয়েছে।");
  const ids = new Set(s.requests.filter((r) => r.userId === uid).map((r) => r.id));
  const { [uid]: _p, ...prefs } = s.prefs; const { [uid]: _s, ...sharing } = s.sharing; void _p; void _s;
  const n: State = { ...s, users: s.users.filter((q) => q.id !== uid), cases: s.cases.filter((c) => c.userId !== uid), requests: s.requests.filter((r) => r.userId !== uid), approvals: s.approvals.filter((a) => !ids.has(a.requestId)), notices: s.notices.filter((m) => m.to !== uid && !(m.requestId && ids.has(m.requestId)) && !m.text.en.includes(u.name)), prefs, sharing, papers: s.papers.filter((p) => p.userId !== uid), drafts: s.drafts.filter((d) => d.userId !== uid), audit: s.audit.filter((a) => a.who !== u.name && !ids.has(a.target)) };
  return { state: log(n, now, { who: "Onward", role: "system", action: "Deleted a person's data", target: "one profile", why: "Asked by the person", before: "stored", after: "deleted" }), ok: true, msg: x("Your data is deleted from this browser.", "এই ব্রাউজার থেকে আপনার তথ্য মুছে ফেলা হয়েছে।") };
}
/** Accepts saved data only if its shape is right; otherwise starts from clean demo data. */
export function load(raw: string | null, now: number): { state: State; repaired: boolean } {
  if (!raw) return { state: buildSeed(now), repaired: false };
  try {
    const s = JSON.parse(raw) as State;
    const lists = ["users", "cases", "requests", "approvals", "notices", "audit", "papers", "drafts"] as const;
    if (s?.v !== 3 || lists.some((k) => !Array.isArray(s[k])) || !s.prefs || !s.sharing || typeof s.seq !== "number" || !["en", "bn"].includes(s.lang)) throw new Error("shape");
    if (s.requests.some((r) => !(r.status in TRANSITIONS) || !Array.isArray(r.rec?.ranked)) || s.cases.some((c) => !Array.isArray(c.steps))) throw new Error("records");
    return { state: s, repaired: false };
  } catch { return { state: buildSeed(now), repaired: true }; }
}
export { unlocks };
export interface Alert { id: string; level: "high" | "medium"; title: Txt; reason: Txt; userId: string; requestId?: string }
export function alerts(s: State, now: number): Alert[] {
  const out: Alert[] = [], D = 86400000;
  for (const r of s.requests) {
    const u = s.users.find((q) => q.id === r.userId)?.name ?? "";
    if (r.status !== "submitted") continue;
    const age = Math.floor((now - Date.parse(r.createdAt)) / D);
    if (r.urgent) out.push({ id: "a" + r.id, level: "high", userId: r.userId, requestId: r.id, title: x(`${u} may be in danger`, `${u} বিপদে থাকতে পারেন`), reason: x("The message has words about threats, being held or a taken passport.", "বার্তায় হুমকি, আটক বা পাসপোর্ট নিয়ে নেওয়ার কথা আছে।") });
    else if (age >= 3) out.push({ id: "a" + r.id, level: "medium", userId: r.userId, requestId: r.id, title: x(`${u} has waited ${age} days`, `${u} ${age} দিন ধরে অপেক্ষায়`), reason: x("Requests should get a first answer within 3 days.", "৩ দিনের মধ্যে প্রথম উত্তর দেওয়ার কথা।") });
  }
  for (const p of s.papers) if (p.expires) {
    const d = Math.ceil((Date.parse(p.expires) - now) / D), u = s.users.find((q) => q.id === p.userId)?.name ?? "";
    if (d <= 75) out.push({ id: "p" + p.id, level: d <= 30 ? "high" : "medium", userId: p.userId, title: x(`${p.title.en}: ${d < 0 ? "expired" : `${d} days left`}`, `${p.title.bn}: ${d < 0 ? "মেয়াদ শেষ" : `${d} দিন বাকি`}`), reason: x(`${u}'s paper expires soon and renewal takes time.`, `${u} এর কাগজের মেয়াদ শেষ হচ্ছে, নবায়নে সময় লাগে।`) });
  }
  return out.sort((a, b) => (a.level === b.level ? 0 : a.level === "high" ? -1 : 1));
}
/** A helper reaches out first. The person still has to ask before anything is booked. */
export function offer(s0: State, now: number, desk: Desk, uid: string, what: Txt, why: string, stepKey: string): Result {
  const u = s0.users.find((q) => q.id === uid), h = helperOf(s0, desk), target = `${uid}: ${what.en}`;
  if (!u) return fail(s0, "This person is no longer here.", "এই ব্যক্তি আর নেই।");
  if (s0.audit.some((a) => a.action === "Offered help" && a.target === target)) return fail(s0, "You already offered this. They have the notice.", "আগেই প্রস্তাব দিয়েছেন। খবর তাঁর কাছে আছে।");
  let s = log(s0, now, { who: h.name, role: "helper", action: "Offered help", target, why, before: "none", after: "offered" });
  s = tell(s, now, uid, x(`${h.name} offers help: ${what.en}. Open this to say yes.`, `${h.name} সাহায্যের প্রস্তাব দিয়েছেন: ${what.bn}। রাজি হলে খুলুন।`));
  s = { ...s, notices: s.notices.map((n, i) => (i === 0 ? { ...n, href: `/app/ask?step=${stepKey}` } : n)) };
  return { state: s, ok: true, msg: x("Offer sent. Nothing is booked until they say yes.", "প্রস্তাব পাঠানো হয়েছে। তিনি রাজি না হলে কিছু বুক হবে না।") };
}
