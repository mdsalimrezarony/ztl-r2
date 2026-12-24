"use client";
import Link from "next/link";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { DAY, forecast, nextStep, statusOf, unlocks } from "@/lib/board";
import { addPaper, alerts, answer, caseOf, helperOf, me, removePaper, setPrefs, setShare, suggest, withdraw } from "@/lib/engine";
import { DESKS, DOMAINS, REQ, SHARE, SHARE_OF } from "@/lib/labels";
import { defaultPrefs } from "@/lib/seed";
import { KB, kb } from "@/lib/kb";
import { Board } from "./Board";
import { Button, Field, Icon, LinkButton, NoProfile, Note, ReqBadge, StepWord, save } from "./ui";
import { ics } from "@/lib/ics";
import { Flags, Facts, Trace, Why } from "./Rec";
import type { Desk, Domain, HelpRequest, Paper, Prefs, ShareKey } from "@/lib/types";

export function MyBoard() {
  const { s, t, now } = useApp(); const u = me(s), c = caseOf(s);
  if (!u || !c) return <NoProfile />;
  const n = nextStep(c), k = n ? unlocks(n.key, c.steps).length : 0, done = c.steps.filter((q) => q.done).length;
  const waiting = s.requests.filter((r) => r.userId === u.id && ["submitted", "needs_info"].includes(r.status)), al = alerts(s, now).filter((a) => a.userId === u.id && !a.requestId);
  const news = s.requests.filter((r) => r.userId === u.id && r.status === "approved" && now - Date.parse(r.updatedAt) < DAY).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  return (<div className="grid gap-8 lg:grid-cols-[1fr_18rem]"><div className="min-w-0">
    {news && <div className="rise mb-6"><Note tone="go"><p className="font-semibold">{t(`${helperOf(s, news.desk).name} said yes`, `${helperOf(s, news.desk).name} হ্যাঁ বলেছেন`)}</p><p>{t(kb(news.optionId)?.title ?? "")}. {t(`Starts in about ${kb(news.optionId)?.waitDays ?? 1} days.`, `প্রায় ${kb(news.optionId)?.waitDays ?? 1} দিনে শুরু।`)} {t("Bring:", "সঙ্গে আনুন:")} {t(kb(news.optionId)?.bring ?? "")}.</p><p>{t("The step now says Booked on your board. Press \"I finished this\" when it is done.", "বোর্ডে ধাপটি এখন বুক করা। শেষ হলে \"আমি শেষ করেছি\" চাপুন।")}</p></Note></div>}
    <h1>{t(`Hello ${u.name.split(" ")[0]}`, `স্বাগতম, ${u.name.split(" ")[0]}`)}</h1>
    {n ? <div className="mt-3 mb-6"><p className="max-w-prose text-lg">{t(`Your most useful step today: `, `আজ আপনার সবচেয়ে কাজের ধাপ: `)}<b>{t(n.title)}</b>. {k > 0 && t(`It opens ${k} more steps.`, `এটি আরও ${k}টি ধাপ খুলে দেয়।`)}</p>
      <LinkButton href={`/app/ask?step=${n.key}`} className="mt-4 text-lg">{t("Get help with this step", "এই ধাপে সাহায্য নিন")}<Icon n="arrow" /></LinkButton></div>
      : <p className="my-4 text-lg">{done === c.steps.length ? t("Every step is done. You have arrived.", "সব ধাপ শেষ। আপনি পৌঁছে গেছেন।") : t("Everything that can start is already booked. Mark steps as finished when they are done.", "যা শুরু করা যায় সব বুক করা আছে। শেষ হলে জানান।")}</p>}
    <Board c={c} actions />
  </div>
  <aside className="space-y-6">
    <div><p className="sign text-lg font-bold">{t(`${done} of ${c.steps.length} steps done`, `${c.steps.length}টির মধ্যে ${done}টি ধাপ শেষ`)}</p><div className="mt-2 flex gap-1" role="img" aria-label={`${done}/${c.steps.length}`}>{c.steps.map((_, i) => <span key={i} className={`h-3 flex-1 ${i < done ? "bg-go" : "bg-line"}`} />)}</div></div>
    {al.map((a) => <Note key={a.id} tone="warn"><p className="font-semibold">{t(a.title)}</p><p className="text-[0.98rem]">{t("Renewal takes time, so start early.", "নবায়নে সময় লাগে, তাই আগে শুরু করুন।")}</p></Note>)}
    <div><p className="sign text-lg font-bold">{t("With a helper now", "এখন সহায়কের কাছে")}</p>{waiting.length ? <ul className="mt-1">{waiting.map((r) => <li key={r.id} className="border-b border-line py-2"><ReqBadge s={r.status} /><span className="mt-1 block">{t(r.text)}</span></li>)}</ul> : <p>{t("Nothing is waiting.", "কিছু অপেক্ষায় নেই।")}</p>}<Link href="/app/requests" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{t("See all my requests", "আমার সব অনুরোধ")}</Link></div>
    <Link href="/app/scam-check" className="flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4"><Icon n="alert" />{t("Got a strange offer? Check it", "সন্দেহজনক প্রস্তাব? যাচাই করুন")}</Link>
  </aside></div>);
}

export function Requests() {
  const { s, t } = useApp(); if (!me(s)) return <NoProfile />;
  const mine = s.requests.filter((r) => r.userId === s.userId).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return (<div className="max-w-3xl"><h1>{t("My requests", "আমার অনুরোধ")}</h1><p className="mt-2 mb-6">{t("Newest first. Every answer comes from a person.", "নতুনগুলো আগে। প্রতিটি উত্তর একজন মানুষ দেন।")}</p>
    {!mine.length && <p>{t("You have not asked for anything yet.", "আপনি এখনও কিছু চাননি।")}</p>}
    <ul className="divide-y-2 divide-line border-y-2 border-line">{mine.map((r) => <MyReq key={r.id} r={r} />)}</ul>
    <LinkButton href="/app/ask" className="mt-6">{t("Ask for help", "সাহায্য চান")}</LinkButton></div>);
}
function MyReq({ r }: { r: HelpRequest }) {
  const { s, t, run, date } = useApp(); const [a, setA] = useState(""), [err, setErr] = useState(""); const k = kb(r.optionId), h = helperOf(s, r.desk);
  return (<li className="py-4"><div className="flex flex-wrap items-center gap-x-3 gap-y-1"><ReqBadge s={r.status} />{r.changed && <span className="font-medium">{t("Helper changed the service", "সহায়ক সেবা বদলেছেন")}</span>}<span className="text-[0.95rem] text-mute">{r.id}, {date(r.updatedAt)}</span></div>
    <p className="mt-1.5 text-lg font-semibold">{t(r.text)}</p>{k && <p>{t(k.title)}, {k.org}</p>}
    {r.helperNote && <p className="mt-1"><b>{t(h.name, h.name)}:</b> {t(r.helperNote)}</p>}
    {r.status === "approved" && k && <p className="mt-1">{t("Bring:", "সঙ্গে আনুন:")} {t(k.bring)}</p>}
    {r.status === "needs_info" && <div className="mt-3 border-l-4 border-sign pl-4"><p className="mb-2"><b>{t(h.name, h.name)}:</b> {t(r.question ?? "")}</p><Field label={t("Your answer", "আপনার উত্তর")} error={err}>{(p) => <input {...p} value={a} maxLength={300} onChange={(e) => { setA(e.target.value); setErr(""); }} />}</Field><Button className="mt-2" onClick={() => { if (!a.trim()) return setErr(t("Write your answer first.", "আগে উত্তর লিখুন।")); run((q, n) => answer(q, n, r.id, a)); }}>{t("Send answer", "উত্তর পাঠান")}</Button></div>}
    <div className="flex flex-wrap gap-x-5">{r.rec.ranked.length > 0 && <details><summary className="inline-flex min-h-11 cursor-pointer items-center font-medium underline underline-offset-4">{t("How this was suggested", "কীভাবে সাজেস্ট হলো")}</summary><Trace rec={r.rec} /></details>}
      {["submitted", "needs_info", "approved"].includes(r.status) && <button type="button" className="min-h-11 cursor-pointer font-medium text-stop underline underline-offset-4" onClick={() => { if (r.status !== "approved" || confirm(t("This is already booked. Cancel it?", "এটি বুক করা আছে। বাতিল করবেন?"))) run((q, n) => withdraw(q, n, r.id)); }}>{t("Cancel request", "অনুরোধ বাতিল")}</button>}</div></li>);
}

export function Papers() {
  const { s, t, now, run, date } = useApp(); const [title, setTitle] = useState(""), [o, setO] = useState<Paper["original"]>("bn"), [exp, setExp] = useState(""), [err, setErr] = useState("");
  if (!me(s)) return <NoProfile />;
  const mine = s.papers.filter((p) => p.userId === s.userId);
  const tr = { not_needed: t("In English already", "আগে থেকেই ইংরেজিতে"), missing: t("Needs translation", "অনুবাদ দরকার"), draft: t("Translated, but no signed certificate", "অনুবাদ আছে, স্বাক্ষরিত সনদ নেই"), certified: t("Certified translation ready", "সার্টিফাইড অনুবাদ আছে") };
  return (<div className="grid gap-8 lg:grid-cols-[1fr_20rem]"><div><h1>{t("My papers", "আমার কাগজপত্র")}</h1><p className="mt-2 mb-5 max-w-prose">{t("Track what expires and what still needs a translation. We keep the name and date only, never a copy.", "কোনটির মেয়াদ শেষ হচ্ছে আর কোনটির অনুবাদ বাকি তা দেখুন। শুধু নাম ও তারিখ রাখি, কপি নয়।")}</p>
    <ul className="space-y-3">{mine.map((p) => { const d = p.expires ? Math.ceil((Date.parse(p.expires) - now) / DAY) : null; const bad = p.translation === "missing" || p.translation === "draft"; return (<li key={p.id} className="flex bg-paper"><span className={`w-2 shrink-0 ${d !== null && d <= 30 ? "bg-stop" : bad || (d !== null && d <= 75) ? "bg-sign" : "bg-go"}`} /><div className="flex flex-1 flex-wrap items-center gap-x-6 gap-y-1 px-4 py-3"><div className="min-w-48 flex-1"><p className="text-lg font-semibold">{t(p.title)}</p><p>{tr[p.translation]}</p></div>
      <p className="font-medium">{d === null ? t("No expiry date", "মেয়াদের তারিখ নেই") : d < 0 ? t("Expired", "মেয়াদ শেষ") : <>{t(`${d} days left`, `${d} দিন বাকি`)}<span className="block text-[0.95rem] text-mute">{date(p.expires!)}</span></>}</p>
      <div className="flex gap-3">{bad ? <Link className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href="/app/translate">{t("Fix this", "ঠিক করুন")}</Link> : d !== null && d <= 75 ? <Link className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href="/app/ask?step=law-check">{t("Renew", "নবায়ন")}</Link> : null}<button type="button" onClick={() => { const keep = p; run((q, n) => removePaper(q, n, p.id), () => (q) => ({ state: { ...q, papers: [keep, ...q.papers] }, ok: true, msg: { en: "The paper is back.", bn: "কাগজ ফিরে এসেছে।" } })); }} className="min-h-11 cursor-pointer underline underline-offset-4">{t("Remove", "সরান")}</button></div></div></li>); })}</ul>
    {!mine.length && <p>{t("No papers yet. Add your work permit first, because it expires.", "এখনও কাগজ নেই। আগে ওয়ার্ক পারমিট যোগ করুন, কারণ মেয়াদ শেষ হয়।")}</p>}</div>
  <form className="space-y-4 self-start border-t-4 border-terminal bg-paper p-5" onSubmit={(e) => { e.preventDefault(); const r = run((q, n) => addPaper(q, n, title, o, exp)); if (r.ok) { setTitle(""); setExp(""); setErr(""); } else setErr(t(r.msg)); }}>
    <h2>{t("Add a paper", "কাগজ যোগ করুন")}</h2>
    <Field label={t("What is it?", "এটি কী?")} error={err}>{(p) => <input {...p} value={title} onChange={(e) => { setTitle(e.target.value); setErr(""); }} placeholder={t("Marriage certificate", "বিয়ের সনদ")} />}</Field>
    <Field label={t("Language on the paper", "কাগজের ভাষা")}>{(p) => <select {...p} value={o} onChange={(e) => setO(e.target.value as Paper["original"])}><option value="bn">{t("Bangla", "বাংলা")}</option><option value="en">{t("English", "ইংরেজি")}</option><option value="other">{t("Another language", "অন্য ভাষা")}</option></select>}</Field>
    <Field label={t("Expiry date, if it has one", "মেয়াদ শেষের তারিখ, থাকলে")}>{(p) => <input type="date" {...p} value={exp} onChange={(e) => setExp(e.target.value)} />}</Field>
    <Button type="submit" className="w-full">{t("Add paper", "কাগজ যোগ করুন")}</Button></form></div>);
}

export function Calendar() {
  const { s, t, now, lang } = useApp(); const c = caseOf(s); const [m, setM] = useState(0), [day, setDay] = useState<string | null>(null), [saved, setSaved] = useState(false);
  if (!c) return <NoProfile />;
  const f = forecast(c.steps), ev: { at: number; text: string; kind: "due" | "plan" | "paper" }[] = [];
  c.steps.forEach((q) => { if (q.done) return; if (q.due) ev.push({ at: Date.parse(q.due), kind: "due", text: t(`Deadline: ${q.title.en}`, `শেষ তারিখ: ${q.title.bn}`) }); ev.push({ at: now + f[q.key] * DAY, kind: "plan", text: t(`Could be done: ${q.title.en}`, `শেষ হতে পারে: ${q.title.bn}`) }); });
  s.papers.filter((p) => p.userId === s.userId && p.expires).forEach((p) => ev.push({ at: Date.parse(p.expires!), kind: "paper", text: t(`Expires: ${p.title.en}`, `মেয়াদ শেষ: ${p.title.bn}`) }));
  s.requests.filter((r) => r.userId === s.userId && r.status === "approved").forEach((r) => ev.push({ at: Date.parse(r.updatedAt) + (kb(r.optionId)?.waitDays ?? 3) * DAY, kind: "due", text: t(`Starts: ${kb(r.optionId)?.title.en}`, `শুরু: ${kb(r.optionId)?.title.bn}`) }));
  const real = ev.filter((e) => e.kind !== "plan" && e.at > now - DAY).sort((p, q) => p.at - q.at).map((e, i) => ({ id: `${s.userId}-${i}-${e.at}`, at: e.at, text: `Onward: ${e.text}` }));
  const b = new Date(now), first = new Date(Date.UTC(b.getUTCFullYear(), b.getUTCMonth() + m, 1)), len = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const key = (n: number) => new Date(n).toISOString().slice(0, 10), loc = lang === "bn" ? "bn-BD" : "en-GB";
  const col = { due: "bg-stop", plan: "bg-terminal", paper: "bg-sign" }, inMonth = ev.filter((e) => key(e.at).slice(0, 7) === key(+first).slice(0, 7)).sort((p, q) => p.at - q.at), list = day ? inMonth.filter((e) => key(e.at) === day) : inMonth;
  return (<div><h1>{t("My calendar", "আমার ক্যালেন্ডার")}</h1><p className="mt-2 mb-5">{t("Deadlines, bookings and the earliest day each step could be done.", "শেষ তারিখ, বুকিং ও প্রতিটি ধাপ সবচেয়ে আগে কবে শেষ হতে পারে।")}</p>
    {real.length > 0 && <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2"><Button onClick={() => { save("onward-dates.ics", ics(real, now), "text/calendar;charset=utf-8"); setSaved(true); }}>{t("Save dates to my phone calendar", "ফোনের ক্যালেন্ডারে তারিখ রাখুন")}</Button><p role="status" className="max-w-md">{saved ? t(`Downloaded ${real.length} dates. Open the file to add them. You get a reminder 7 days before each.`, `${real.length}টি তারিখ ডাউনলোড হয়েছে। যোগ করতে ফাইলটি খুলুন। প্রতিটির ৭ দিন আগে মনে করানো হবে।`) : t("Deadlines, bookings and paper dates. Estimates are left out.", "শেষ তারিখ, বুকিং ও কাগজের তারিখ। অনুমান বাদ থাকে।")}</p></div>}
    <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]"><div className="bg-paper p-3 sm:p-5"><div className="mb-3 flex items-center justify-between"><Button kind="plain" disabled={m <= 0} onClick={() => { setM(m - 1); setDay(null); }}>{t("Earlier", "আগের")}</Button><h2 aria-live="polite">{first.toLocaleDateString(loc, { month: "long", year: "numeric", timeZone: "UTC" })}</h2><Button kind="plain" disabled={m >= 8} onClick={() => { setM(m + 1); setDay(null); }}>{t("Later", "পরের")}</Button></div>
      <div className="grid grid-cols-7 gap-1 text-center">{[...Array(7)].map((_, i) => <span key={i} className="text-[0.95rem] text-mute">{new Date(Date.UTC(2024, 0, 1 + i)).toLocaleDateString(loc, { weekday: "short", timeZone: "UTC" })}</span>)}{[...Array((first.getUTCDay() + 6) % 7)].map((_, i) => <span key={"e" + i} />)}
        {[...Array(len)].map((_, i) => { const d = key(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), i + 1)), es = inMonth.filter((e) => key(e.at) === d); return <button key={d} type="button" disabled={!es.length} aria-pressed={day === d} aria-label={`${i + 1}, ${es.length} ${t("events", "ঘটনা")}`} onClick={() => setDay(day === d ? null : d)} className={`flex min-h-12 flex-col items-center rounded-sm pt-1.5 ${es.length ? "cursor-pointer bg-day font-bold hover:bg-line" : ""} ${day === d ? "ring-2 ring-terminal" : ""} ${d === key(now) ? "underline decoration-sign decoration-4 underline-offset-4" : ""}`}>{(i + 1).toLocaleString(loc)}<span className="mt-1 flex gap-0.5">{es.slice(0, 3).map((e, j) => <span key={j} className={`size-2 rounded-full ${col[e.kind]}`} />)}</span></button>; })}</div>
      <p className="mt-4 flex flex-wrap gap-x-5 text-[0.98rem]">{([["due", t("Deadline or booking", "শেষ তারিখ বা বুকিং")], ["plan", t("Estimate", "অনুমান")], ["paper", t("Paper expires", "কাগজের মেয়াদ")]] as const).map(([k, l]) => <span key={k} className="flex items-center gap-1.5"><span className={`size-3 rounded-full ${col[k]}`} />{l}</span>)}</p></div>
    <ul className="divide-y divide-line">{list.map((e, i) => <li key={i} className="flex gap-4 py-3"><span className={`mt-1.5 size-3 shrink-0 rounded-full ${col[e.kind]}`} /><span><b>{new Date(e.at).toLocaleDateString(loc, { day: "numeric", month: "short", timeZone: "UTC" })}</b><br />{e.text}</span></li>)}{!list.length && <li className="py-3">{t("Nothing this month.", "এই মাসে কিছু নেই।")}</li>}</ul></div></div>);
}

type Hit = { id: string; type: "service" | "rule" | "request" | "step" | "paper"; title: string; sub: string; domain: Domain; free?: boolean; bn?: boolean; href: string };
export function SearchPage() {
  const { s, t } = useApp(); const [q, setQ] = useState(""), [d, setD] = useState<Domain | "">(""), [ty, setTy] = useState<Hit["type"] | "">(""), [free, setFree] = useState(false), [bn, setBn] = useState(false);
  const c = caseOf(s);
  const all: Hit[] = [
    ...KB.map((k): Hit => ({ id: k.id, type: k.kind, title: `${k.title.en} ${k.title.bn}`, sub: `${k.org} ${k.summary.en} ${k.summary.bn}`, domain: k.domain, free: k.cost === 0, bn: k.langs.includes("bn"), href: "" })),
    ...(c?.steps ?? []).map((k): Hit => ({ id: k.key, type: "step", title: `${k.title.en} ${k.title.bn}`, sub: `${k.why.en} ${k.why.bn}`, domain: k.domain, href: "/app" })),
    ...s.requests.filter((r) => r.userId === s.userId).map((r): Hit => ({ id: r.id, type: "request", title: r.text, sub: `${REQ[r.status].en} ${REQ[r.status].bn}`, domain: r.domain, href: "/app/requests" })),
    ...s.papers.filter((p) => p.userId === s.userId).map((p): Hit => ({ id: p.id, type: "paper", title: `${p.title.en} ${p.title.bn}`, sub: p.translation, domain: "documents", href: "/app/papers" })),
  ];
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const res = all.map((h) => ({ h, n: words.reduce((a, w) => { const T = h.title.toLowerCase(), S = (h.sub + " " + DOMAINS[h.domain].en + " " + DOMAINS[h.domain].bn + " " + h.id).toLowerCase(); return a + (T.includes(w) ? 3 : S.includes(w) ? 1 : -50); }, 0) })).filter(({ h, n }) => n >= 0 && (!d || h.domain === d) && (!ty || h.type === ty) && (!free || h.free) && (!bn || h.bn)).sort((a, b) => b.n - a.n).map((r) => r.h);
  const TY = { service: t("Service", "সেবা"), rule: t("Rule", "নিয়ম"), step: t("My step", "আমার ধাপ"), request: t("My request", "আমার অনুরোধ"), paper: t("My paper", "আমার কাগজ") };
  return (<div><h1>{t("Search everything", "সবকিছু খুঁজুন")}</h1><div className="mt-5 grid gap-4 sm:grid-cols-[2fr_1fr_1fr]"><Field label={t("Search", "খুঁজুন")}>{(p) => <input {...p} type="search" value={q} maxLength={80} onChange={(e) => setQ(e.target.value)} placeholder={t("lawyer, rent, diploma", "আইনজীবী, ভাড়া, ডিপ্লোমা")} />}</Field>
    <Field label={t("Area", "বিষয়")}>{(p) => <select {...p} value={d} onChange={(e) => setD(e.target.value as Domain)}><option value="">{t("All areas", "সব বিষয়")}</option>{(Object.keys(DOMAINS) as Domain[]).map((k) => <option key={k} value={k}>{t(DOMAINS[k])}</option>)}</select>}</Field>
    <Field label={t("Kind", "ধরন")}>{(p) => <select {...p} value={ty} onChange={(e) => setTy(e.target.value as Hit["type"])}><option value="">{t("Everything", "সব")}</option>{Object.entries(TY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>}</Field></div>
    <div className="mt-3 flex flex-wrap gap-x-6">{([[free, setFree, t("Free only", "শুধু বিনামূল্যে")], [bn, setBn, t("Bangla spoken", "বাংলায় কথা বলা যায়")]] as const).map(([v, f, l]) => <label key={l} className="flex min-h-11 cursor-pointer items-center gap-2 font-medium"><input type="checkbox" className="size-5 accent-[#0e3440]" checked={v} onChange={(e) => f(e.target.checked)} />{l}</label>)}</div>
    <p aria-live="polite" className="my-3 text-mute">{t(`${res.length} found`, `${res.length}টি পাওয়া গেছে`)}</p>
    <ul className="divide-y divide-line border-y border-line">{res.slice(0, 40).map((h) => { const k = kb(h.id); return (<li key={h.type + h.id} className="flex gap-4 py-3"><Icon n={h.domain} className="mt-0.5 size-6" /><div className="min-w-0 flex-1"><p className="text-[0.95rem] text-mute">{TY[h.type]}, {t(DOMAINS[h.domain])}, {h.id}</p><p className="font-semibold">{k ? t(k.title) : h.type === "step" ? t(c!.steps.find((z) => z.key === h.id)!.title) : h.type === "paper" ? t(s.papers.find((z) => z.id === h.id)!.title) : h.title}</p>{k && <p>{t(k.summary)}</p>}{k?.kind === "service" && <Facts id={k.id} />}</div>
      {h.href ? <Link href={h.href} className="inline-flex min-h-11 items-center self-center font-semibold underline underline-offset-4">{t("Open", "খুলুন")}</Link> : k?.source ? <a href={k.source} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center self-center font-semibold underline underline-offset-4">{t("Source", "সূত্র")}</a> : <Link href={`/app/ask?step=${c?.steps.find((z) => k?.steps.includes(z.key) && !z.done)?.key ?? ""}`} className="inline-flex min-h-11 items-center self-center font-semibold underline underline-offset-4">{t("Ask", "চান")}</Link>}</li>); })}</ul>
    {!res.length && <Note tone="warn"><p>{t("Nothing matches. Try one shorter word, or clear the filters.", "কিছু মেলেনি। ছোট একটি শব্দ দিন বা ফিল্টার সরান।")}</p><Button kind="plain" className="mt-2" onClick={() => { setQ(""); setD(""); setTy(""); setFree(false); setBn(false); }}>{t("Clear filters", "ফিল্টার সরান")}</Button></Note>}</div>);
}

export function Settings() {
  const { s, t, run } = useApp(); const u = me(s); if (!u) return <NoProfile />;
  const p = s.prefs[u.id] ?? defaultPrefs(), sh = s.sharing[u.id];
  const opts: [keyof Prefs, string][] = [["evening", t("I prefer evenings", "আমার সন্ধ্যায় সুবিধা")], ["online", t("I prefer online meetings", "অনলাইনে হলে ভালো")], ["free", t("Show free services higher", "বিনামূল্যের সেবা উপরে দেখান")], ["ownLang", t("I prefer Bangla speakers", "বাংলাভাষী সহায়ক চাই")]];
  return (<div className="max-w-4xl"><h1>{t("Privacy and memory", "গোপনীয়তা ও মেমোরি")}</h1>
    <section className="mt-6"><h2>{t("Who can see what", "কে কী দেখতে পারেন")}</h2><p className="mt-1 mb-4 max-w-prose">{t("You decide. Recruiters cannot see your immigration status unless you turn it on here. Changes work at once.", "সিদ্ধান্ত আপনার। আপনি চালু না করলে নিয়োগকারী আপনার অভিবাসন অবস্থা দেখতে পারেন না। বদল সাথে সাথে কার্যকর।")}</p>
      <div className="space-y-px">{(Object.keys(SHARE) as ShareKey[]).map((k) => <fieldset key={k} className="grid items-center gap-x-6 gap-y-1 bg-paper px-4 py-3 sm:grid-cols-[1fr_auto]"><legend className="sr-only">{t(SHARE[k])}</legend><p className="font-semibold">{t(SHARE[k])}</p><div className="flex flex-wrap gap-2">{(Object.keys(DESKS) as Desk[]).map((d) => <label key={d} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-md border-2 px-3 ${sh[d][k] ? "border-go bg-go-soft font-semibold" : "border-line"}`}><input type="checkbox" className="size-5 accent-[#14694a]" checked={sh[d][k]} onChange={(e) => { const v = e.target.checked; run((q, n) => setShare(q, n, d, k, v), () => (q, n) => setShare(q, n, d, k, !v)); }} />{t(DESKS[d])}</label>)}</div></fieldset>)}</div></section>
    <section className="mt-10"><h2>{t("What Onward remembers", "Onward যা মনে রাখে")}</h2><p className="mt-1 mb-3 max-w-prose">{t("This moves options up or down. It never hides any.", "এতে বিকল্প উপরে বা নিচে যায়। কিছুই লুকানো হয় না।")}</p>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-lg font-semibold"><input type="checkbox" className="size-6 accent-[#0e3440]" checked={p.on} onChange={(e) => { const v = e.target.checked; run((q, n) => setPrefs(q, n, { on: v })); }} />{t("Use my preferences", "আমার পছন্দ ব্যবহার করুন")}</label>
      <div className={`mt-1 grid gap-x-6 pl-9 sm:grid-cols-2 ${p.on ? "" : "opacity-60"}`}>{opts.map(([k, l]) => <label key={k} className="flex min-h-11 cursor-pointer items-center gap-3"><input type="checkbox" disabled={!p.on} className="size-5 accent-[#0e3440]" checked={p[k] as boolean} onChange={(e) => { const v = e.target.checked; run((q, n) => setPrefs(q, n, { [k]: v })); }} />{l}</label>)}</div>
      <h3 className="mt-5">{t("Past choices", "আগের পছন্দ")}</h3>{p.past.length ? <ul className="mt-1 divide-y divide-line">{p.past.map((q) => <li key={q.optionId} className="flex flex-wrap items-center justify-between gap-2 py-1"><span>{t(kb(q.optionId)?.title ?? "")} ({q.result === "chosen" ? t("you chose this", "আপনি বেছেছেন") : t("not approved", "অনুমোদিত হয়নি")})</span><button type="button" className="min-h-11 cursor-pointer underline underline-offset-4" onClick={() => run((z, n) => setPrefs(z, n, { past: p.past.filter((y) => y.optionId !== q.optionId) }))}>{t("Forget", "ভুলে যান")}</button></li>)}</ul> : <p>{t("Nothing remembered.", "কিছু মনে রাখা নেই।")}</p>}
      <Button kind="stop" className="mt-4" onClick={() => run((q, n) => setPrefs(q, n, defaultPrefs()), () => (q, n) => setPrefs(q, n, p))}>{t("Delete all memory", "সব মেমোরি মুছুন")}</Button></section>
    <p className="mt-8"><Link href="/data" className="font-semibold underline underline-offset-4">{t("Download or delete all my data", "আমার সব তথ্য ডাউনলোড বা মুছুন")}</Link></p></div>);
}

export function WhatIf() {
  const { s, t, now } = useApp(); const c = caseOf(s); const [key, setKey] = useState("diploma"), [slip, setSlip] = useState(14), [bud, setBud] = useState(40), [fast, setFast] = useState(7), [eve, setEve] = useState(false);
  if (!c) return <NoProfile />;
  const open = c.steps.filter((q) => !q.done), k = open.some((q) => q.key === key) ? key : open[0]?.key, a = forecast(c.steps), b = forecast(c.steps, { key: k, days: slip }), max = Math.max(1, ...Object.values(b)), st = c.steps.find((q) => q.key === k);
  const rec = st ? suggest(s, now, st.title.en, st.domain, st.key, { budget: bud, withinDays: fast, evening: eve }) : null;
  const last = Math.max(0, ...Object.values(a)), late = max - last, moved = open.filter((q) => q.key !== k && b[q.key] > a[q.key]).length;
  return (<div><h1>{t("What if?", "যদি এমন হয়?")}</h1><p className="mt-2 mb-6 max-w-prose">{t("Move a slider and watch your plan change. Nothing here is saved.", "স্লাইডার সরিয়ে দেখুন পরিকল্পনা কীভাবে বদলায়। কিছু সংরক্ষণ হয় না।")}</p>
    <div className="grid gap-8 lg:grid-cols-[18rem_1fr]"><div className="space-y-5"><Field label={t("Which step?", "কোন ধাপ?")}>{(p) => <select {...p} value={k} onChange={(e) => setKey(e.target.value)}>{open.map((q) => <option key={q.key} value={q.key}>{t(q.title)}</option>)}</select>}</Field>
      <Range label={t(`It is late by ${slip} days`, `${slip} দিন দেরি হয়`)} v={slip} set={setSlip} max={90} /><hr className="border-line" /><Range label={t(`I can pay $${bud}`, `আমি $${bud} দিতে পারি`)} v={bud} set={setBud} max={250} step={10} /><Range label={t(`I need it in ${fast} days`, `${fast} দিনে দরকার`)} v={fast} set={setFast} max={45} min={1} /><label className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold"><input type="checkbox" className="size-5 accent-[#0e3440]" checked={eve} onChange={(e) => setEve(e.target.checked)} />{t("Evenings only", "শুধু সন্ধ্যায়")}</label></div>
      <div className="min-w-0 space-y-8"><section><h2 aria-live="polite">{moved ? t(`${moved} other steps move later too`, `আরও ${moved}টি ধাপ পিছিয়ে যায়`) : slip ? t("No other step has to wait", "অন্য কোনো ধাপ আটকায় না") : t("This is your plan today", "এটি আজকের পরিকল্পনা")}</h2><p>{late > 0 ? t(`The very last step moves by ${late} days.`, `একেবারে শেষ ধাপ ${late} দিন পিছায়।`) : t("The very last step keeps its date, because something else takes longer.", "শেষ ধাপের তারিখ ঠিক থাকে, কারণ অন্য কিছুতে বেশি সময় লাগে।")}</p><div className="mt-3 space-y-1.5">{open.map((q) => { const from = a[q.key], to = b[q.key]; return (<div key={q.key} className="grid items-center gap-x-3 sm:grid-cols-[15rem_1fr_6rem]"><span className={`truncate text-[0.98rem] ${to > from ? "font-semibold" : ""}`}>{t(q.title)}</span><span className="relative block h-5 bg-paper"><span className="absolute inset-y-0 bg-terminal" style={{ left: `${((from - q.days) / max) * 100}%`, width: `${(q.days / max) * 100}%` }} />{to > from && <span className="absolute inset-y-0 bg-sign transition-[width] duration-300" style={{ left: `${(from / max) * 100}%`, width: `${((to - from) / max) * 100}%` }} />}</span><span className="text-[0.95rem]">{t(`day ${to}`, `দিন ${to}`)}{to > from && ` (+${to - from})`}</span></div>); })}</div><p className="mt-2 text-[0.95rem] text-mute">{t("Dark is the plan. Yellow is the delay. Days are estimates from this demo's records.", "গাঢ় মানে পরিকল্পনা, হলুদ মানে দেরি। দিনগুলো ডেমো রেকর্ডের অনুমান।")}</p></section>
        {rec && <section><h2>{t("Best option with these choices", "এই পছন্দে সেরা বিকল্প")}</h2><ol className="mt-2 space-y-2">{rec.ranked.map((r, i) => <li key={r.optionId} className={`px-4 py-3 ${i ? "bg-paper" : "bg-sign"}`}><p className="flex justify-between gap-4 font-semibold"><span>{i + 1}. {t(kb(r.optionId)!.title)}</span><span>{r.score}/100</span></p><Facts id={r.optionId} /><Why r={r} /></li>)}</ol><div className="mt-3"><Flags rec={rec} /></div></section>}</div></div></div>);
}
function Range({ label, v, set, max, min = 0, step = 1 }: { label: string; v: number; set: (n: number) => void; max: number; min?: number; step?: number }) { return <label className="block font-semibold">{label}<input type="range" className="block h-11 w-full cursor-pointer accent-[#0e3440]" min={min} max={max} step={step} value={v} onChange={(e) => set(+e.target.value)} /></label>; }
export { SHARE_OF, StepWord, statusOf };
