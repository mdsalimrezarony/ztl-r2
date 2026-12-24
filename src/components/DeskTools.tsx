"use client";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { DAY, statusOf, unlocks } from "@/lib/board";
import { caseOf, offer } from "@/lib/engine";
import { SHARE_OF } from "@/lib/labels";
import { JOBS, matchJob } from "@/lib/jobs";
import { Button, Icon, SimTag } from "./ui";
import type { Desk } from "@/lib/types";

export function DeskTools({ desk }: { desk: Desk | "all" }) {
  const show = (d: Desk) => desk === "all" || desk === d;
  return <div className="space-y-12">{show("attorney") && <Deadlines />}{show("nonprofit") && <Reach />}{show("recruiter") && <Match />}</div>;
}
function Deadlines() {
  const { s, t, now, date, run } = useApp();
  const rows = s.users.filter((u) => u.role === "newcomer").flatMap((u) => { const sh = s.sharing[u.id].attorney, c = caseOf(s, u.id)!; return [
    ...(sh.status ? c.steps.filter((q) => q.due && !q.done).map((q) => ({ u, what: q.title, at: q.due!, step: q.key, booked: statusOf(q, c.steps) === "booked" })) : []),
    ...(sh.papers ? s.papers.filter((p) => p.userId === u.id && p.expires).map((p) => ({ u, what: { en: `${p.title.en} expires`, bn: `${p.title.bn}: মেয়াদ শেষ` }, at: p.expires!, step: "law-check", booked: false })) : [])]; }).map((r) => ({ ...r, d: Math.ceil((Date.parse(r.at) - now) / DAY) })).filter((r) => r.d < 120).sort((a, b) => a.d - b.d);
  return (<section><h2>{t("Attorney: deadlines across all clients", "আইনজীবী: সব ক্লায়েন্টের শেষ তারিখ")}</h2><p className="mt-1">{t("The next 120 days, nearest first. Clients who hide legal steps are not listed.", "আগামী ১২০ দিন, কাছেরটি আগে। যাঁরা আইনি ধাপ লুকিয়েছেন তাঁরা তালিকায় নেই।")}</p>
    <ul className="mt-3 divide-y divide-line bg-paper">{rows.map((r) => <li key={r.u.id + r.what.en} className="grid items-center gap-x-5 gap-y-1 px-4 py-2.5 md:grid-cols-[10rem_1fr_14rem_auto]"><b>{t(r.u.name, r.u.name)}</b><span>{t(r.what)}{r.booked && <span className="font-medium text-go"> ({t("booked", "বুক করা")})</span>}</span><span className="flex items-center gap-2"><span className="relative h-3 flex-1 bg-day"><span className={`absolute inset-y-0 left-0 ${r.d <= 30 ? "bg-stop" : "bg-terminal"}`} style={{ width: `${Math.max(3, Math.min(100, (r.d / 120) * 100))}%` }} /></span><span className="w-32 text-[0.98rem]">{t(`${r.d} days`, `${r.d} দিন`)}, {date(r.at).replace(/ \S+$/, "")}</span></span><Button kind="plain" onClick={() => run((q, n) => offer(q, n, "attorney", r.u.id, r.what, `Due in ${r.d} days`, r.step))}>{t("Remind", "মনে করান")}</Button></li>)}</ul></section>);
}
function Reach() {
  const { s, t, run } = useApp();
  const rows = s.users.filter((u) => u.role === "newcomer").flatMap((u) => { const c = caseOf(s, u.id)!, open = c.steps.filter((q) => statusOf(q, c.steps) === "ready" && s.sharing[u.id].nonprofit[SHARE_OF[q.domain]]); return open.map((q) => ({ u, q, n: unlocks(q.key, c.steps).length })); }).sort((a, b) => b.n - a.n || a.u.id.localeCompare(b.u.id)).slice(0, 8);
  return (<section><h2>{t("Nonprofit: who to reach first", "সেবা সংস্থা: আগে কার কাছে যাবেন")}</h2><p className="mt-1">{t("Steps people could start today but have not, ordered by how many later steps they hold up.", "যে ধাপ আজই শুরু করা যায় কিন্তু হয়নি, কতটি ধাপ আটকে আছে সেই ক্রমে।")}</p>
    <ul className="mt-3 divide-y divide-line bg-paper">{rows.map(({ u, q, n }) => <li key={u.id + q.key} className="grid items-center gap-x-5 gap-y-1 px-4 py-2.5 md:grid-cols-[10rem_1fr_13rem_auto]"><b>{t(u.name, u.name)}</b><span className="flex gap-2"><Icon n={q.domain} />{t(q.title)}</span><span className="flex items-center gap-1" aria-label={t(`Holds up ${n} steps`, `${n}টি ধাপ আটকে`)} role="img">{[...Array(n)].map((_, i) => <span key={i} className="h-5 w-3 bg-sign" />)}<span className="ml-1 text-[0.98rem]">{t(`holds up ${n}`, `${n}টি আটকে`)}</span></span><Button kind="plain" onClick={() => run((z, k) => offer(z, k, "nonprofit", u.id, q.title, `Holds up ${n} later steps`, q.key))}>{t("Offer help", "সাহায্য দিন")}</Button></li>)}</ul></section>);
}
function Match() {
  const { s, t, run } = useApp(); const [id, setId] = useState(JOBS[0].id); const j = JOBS.find((q) => q.id === id)!, m = matchJob(s, id), hidden = s.users.filter((u) => u.role === "newcomer").length - m.length;
  return (<section><h2>{t("Recruiter: match people to a job", "নিয়োগকারী: চাকরির সাথে মানুষ মেলান")}</h2><p className="mt-1 max-w-prose">{t("Names, home country and immigration status are not shown and not used. You see a code until the person sends you a request.", "নাম, দেশ ও অভিবাসন অবস্থা দেখানো বা ব্যবহার করা হয় না। তিনি অনুরোধ না পাঠানো পর্যন্ত শুধু কোড দেখবেন।")} <SimTag /></p>
    <div role="group" aria-label={t("Job", "চাকরি")} className="mt-3 flex flex-wrap gap-2">{JOBS.map((q) => <button type="button" key={q.id} aria-pressed={q.id === id} onClick={() => setId(q.id)} className={`min-h-11 cursor-pointer rounded-md border-2 px-3 font-semibold ${q.id === id ? "border-terminal bg-terminal text-white" : "border-line bg-paper"}`}>{t(q.title)}</button>)}</div>
    <p className="mt-3"><b>{t(j.title)}</b>, {j.org}, {j.pay}</p>
    <ol className="mt-2 divide-y divide-line bg-paper">{m.filter((q) => q.score >= 20).slice(0, 4).map((q, i) => { const u = s.users.find((z) => z.id === q.userId)!; return (<li key={q.userId} className={`grid items-center gap-x-5 gap-y-1 px-4 py-3 md:grid-cols-[4rem_1fr_auto] ${i ? "" : "border-l-8 border-sign"}`}><span className="sign text-3xl font-extrabold">{q.score}</span><span><b>{q.code}, {t(u.job!)}</b>{q.field && <span> ({t("same field", "একই ক্ষেত্র")})</span>}<span className="block text-[0.98rem]">{t("Has:", "আছে:")} {q.have.map((h) => t(h)).join(", ") || t("nothing finished yet", "এখনও কিছু শেষ হয়নি")}</span>{q.lack.length > 0 && <span className="block text-[0.98rem] text-mute">{t("Still open:", "বাকি:")} {q.lack.map((h) => t(h)).join(", ")}</span>}</span><Button kind={i ? "plain" : "dark"} onClick={() => run((z, n) => offer(z, n, "recruiter", q.userId, { en: `interview for ${j.title.en}, ${j.pay}`, bn: `${j.title.bn} পদের ইন্টারভিউ, ${j.pay}` }, `Match score ${q.score}`, "bridge"))}>{t("Invite", "আমন্ত্রণ দিন")}</Button></li>); })}</ol>
    {hidden > 0 && <p className="mt-2 text-[0.98rem]">{t(`${hidden} people do not share work history with recruiters.`, `${hidden} জন নিয়োগকারীকে কাজের তথ্য দেখান না।`)}</p>}<p className="mt-2 text-[0.98rem] text-mute">{t("Score: same field 50, needed steps 30, helpful steps 20.", "স্কোর: একই ক্ষেত্র ৫০, দরকারি ধাপ ৩০, সহায়ক ধাপ ২০।")}</p></section>);
}
