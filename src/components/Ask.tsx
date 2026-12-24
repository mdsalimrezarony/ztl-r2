"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/lib/store";
import { caseOf, checkText, helperOf, me, submit, suggest, withdraw } from "@/lib/engine";
import { DESK_OF, DESKS, DOMAINS } from "@/lib/labels";
import { MAX_TEXT } from "@/lib/agents";
import { kb } from "@/lib/kb";
import { Button, Field, Icon, LinkButton, NoProfile, Note, Say, SimTag } from "./ui";
import { Flags, OptionPick, sure, Trace } from "./Rec";
import type { Domain, Flag, Recommendation, Txt } from "@/lib/types";

const EX: Txt[] = [
  { en: "Translate my nursing diploma from Bangla within 7 days. I can pay $40.", bn: "আমার নার্সিং ডিপ্লোমা বাংলা থেকে অনুবাদ করতে চাই, ৭ দিনের মধ্যে। ৪০ ডলার দিতে পারব।" },
  { en: "I need a room to rent and a first job this week.", bn: "এই সপ্তাহে একটি ঘর ভাড়া ও প্রথম চাকরি দরকার।" },
  { en: "Free help to check my work permit, online.", bn: "অনলাইনে বিনামূল্যে ওয়ার্ক পারমিট যাচাই করতে চাই।" },
  { en: "I want to practise for an interview in the evening.", bn: "সন্ধ্যায় ইন্টারভিউ অনুশীলন করতে চাই।" },
];
type Tweak = { budget?: number; withinDays?: number };
export function Ask() {
  const { s, t, now, run, ready, lang } = useApp();
  const [text, setText] = useState(""), [err, setErr] = useState<string | null>(null);
  const [rec, setRec] = useState<Recommendation | null>(null), [shown, setShown] = useState(0), [pick, setPick] = useState<string | null>(null);
  const [tweak, setTweak] = useState<Tweak>({}), [area, setArea] = useState<Domain>(), [step, setStep] = useState<string>(), [sent, setSent] = useState<string | null>(null);
  const head = useRef<HTMLHeadingElement>(null), boot = useRef(false);
  useEffect(() => {
    if (!ready || boot.current) return; boot.current = true;
    const q = new URLSearchParams(location.search), st = caseOf(s)?.steps.find((k) => k.key === q.get("step"));
    let saved = ""; try { saved = sessionStorage.getItem("onward-ask") ?? ""; } catch { /* no saved words */ }
    if (st) { setStep(st.key); setArea(st.domain); setText(lang === "bn" ? `${st.title.bn}, সাহায্য চাই` : `I need help with this step: ${st.title.en}`); }
    else setText(q.get("try") ? EX[0][lang] : saved);
  }, [ready, s, lang]);
  useEffect(() => { if (rec && shown < 4) { const h = setTimeout(() => setShown(shown + 1), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 420); return () => clearTimeout(h); } if (rec && shown === 4) { head.current?.focus({ preventScroll: true }); head.current?.scrollIntoView({ block: "start" }); } }, [rec, shown]);
  if (ready && !me(s)) return <NoProfile />;
  const type = (v: string) => { setText(v); setErr(null); try { sessionStorage.setItem("onward-ask", v); } catch { /* not saved */ } };
  const look = (d = area, tw = tweak, quick = false) => {
    const e = checkText(text); if (e) { setErr(t(e)); return; }
    const r = suggest(s, now, text, d, step, tw); setRec(r); setPick(r.ranked[0]?.optionId ?? null); setShown(quick ? 4 : 0);
  };
  const again = () => { setRec(null); setSent(null); setShown(0); setTweak({}); setArea(undefined); setStep(undefined); };
  const also = rec?.intake.urgent ? [] : rec?.intake.others ?? [];
  const nextNeed = (d: Domain) => { setSent(null); setStep(undefined); setArea(d); setTweak({}); const r = suggest(s, now, text, d); setRec(r); setPick(r.ranked[0]?.optionId ?? null); setShown(0); };
  const top = (f: Flag) => f.level === "block" || ["NOT-SURE", "TOO-EARLY", "DUPLICATE"].includes(f.code);
  const startWith = (key: string) => { const st = caseOf(s)?.steps.find((q) => q.key === key); if (!st) return; const w = t(`I need help with this step: ${st.title.en}`, `${st.title.bn}, সাহায্য চাই`); type(w); setStep(key); setArea(st.domain); setTweak({}); const r = suggest(s, now, w, st.domain, key); setRec(r); setPick(r.ranked[0]?.optionId ?? null); setShown(0); };
  const send = () => { if (!rec) return; const r = run((q, n) => submit(q, n, rec, pick), (r) => (q, n) => withdraw(q, n, r.id!)); if (r.ok) { setSent(r.id!); try { sessionStorage.removeItem("onward-ask"); } catch { /* ignore */ } window.scrollTo(0, 0); } };

  if (sent) {
    const r = s.requests.find((q) => q.id === sent); if (!r) return <NoProfile />;
    const h = helperOf(s, r.desk), gone = r.status === "withdrawn";
    return (<div className="max-w-2xl"><h1>{gone ? t("Cancelled", "বাতিল হয়েছে") : t(`Sent to ${h.name}`, `${h.name} এর কাছে পাঠানো হয়েছে`)}</h1>
      {!gone && <ol className="my-6 border-l-4 border-terminal pl-5 [&>li]:pb-4">
        <li><b>{t("Now", "এখন")}</b><br />{t("Nothing is booked and nothing is paid. You can still cancel.", "কিছু বুক হয়নি, টাকাও লাগেনি। এখনও বাতিল করা যায়।")}</li>
        <li><b>{t("Next", "এরপর")}</b><br />{t(`${h.name} (${DESKS[r.desk].en}) reads it and says yes, suggests a change, or asks you a question.`, `${h.name} (${DESKS[r.desk].bn}) পড়ে হ্যাঁ বলবেন, বদল প্রস্তাব করবেন, বা প্রশ্ন করবেন।`)}</li>
        <li><b>{t("Then", "তারপর")}</b><br />{t("The answer shows on your board and under the bell.", "উত্তর আপনার বোর্ডে ও ঘণ্টা চিহ্নে আসবে।")}</li></ol>}
      {!gone && also.length > 0 && <div className="mb-6"><Note tone="warn"><p className="font-semibold">{t("You mentioned something else too. Ask for it now?", "আপনি আরও কিছু বলেছিলেন। এখন চাইবেন?")}</p><div className="mt-2 flex flex-wrap gap-2">{also.map((d) => <Button key={d} kind="plain" onClick={() => nextNeed(d)}><Icon n={d} />{t(DOMAINS[d])}</Button>)}</div></Note></div>}
      <div className="flex flex-wrap gap-3">{!gone && <LinkButton href={`/admin?open=${sent}`}>{t("See it from the helper's side", "সহায়কের দিক থেকে দেখুন")}<Icon n="arrow" /></LinkButton>}<LinkButton href="/app" kind="plain">{t("Back to my board", "আমার বোর্ডে ফিরুন")}</LinkButton>{!gone && <Button kind="plain" onClick={() => run((q, n) => withdraw(q, n, sent))}>{t("Cancel request", "অনুরোধ বাতিল")}</Button>}<Button kind="plain" onClick={() => { again(); type(""); }}>{t("Ask for something else", "অন্য কিছু চান")}</Button></div></div>);
  }
  const best = rec?.ranked[0], others = rec?.ranked.slice(1) ?? [], done = rec && shown >= 4, urgent = rec?.intake.urgent;
  return (<div className="grid gap-8 lg:grid-cols-[1fr_19rem]"><div className="min-w-0">
    <h1>{t("What do you need help with?", "কী বিষয়ে সাহায্য দরকার?")}</h1>
    <p className="mt-2 mb-5 max-w-prose">{t("Write it the way you would say it. English or Bangla, short is fine.", "যেভাবে বলেন সেভাবেই লিখুন। বাংলা বা ইংরেজি, ছোট হলেও চলবে।")}</p>
    {done ? <div className="border-l-4 border-terminal bg-paper px-4 py-2.5"><p className="font-semibold">{text}</p><button type="button" className="min-h-11 cursor-pointer font-medium underline underline-offset-4" onClick={() => { setRec(null); setShown(0); }}>{t("Change my words", "কথা বদলান")}</button></div> : <>
    <Field label={t("In your own words", "নিজের ভাষায়")} error={err}>{(p) => <textarea {...p} rows={3} value={text} maxLength={2000} onChange={(e) => type(e.target.value)} placeholder={t("For example: I need a job", "যেমন: আমার চাকরি দরকার")} />}</Field>
    {text.length > MAX_TEXT * 0.8 && <p className="text-[0.95rem] text-mute">{text.length} / {MAX_TEXT}</p>}
    {!rec && <div className="mt-2 flex flex-wrap gap-2">{EX.map((e) => <button key={e.en} type="button" onClick={() => { type(e[lang]); setStep(undefined); setArea(undefined); }} className="min-h-11 cursor-pointer rounded-md border border-line bg-paper px-3 py-1.5 text-left text-[0.98rem] hover:border-terminal">{e[lang]}</button>)}</div>}
    <p className="mt-4 flex items-start gap-2 text-[0.98rem]"><Icon n="lock" className="mt-0.5 size-5" />{t("No person sees this until you press Send. You do not need to tell us your immigration status.", "পাঠানোর আগে কেউ এটি দেখবেন না। আপনার অভিবাসন অবস্থা জানাতে হবে না।")}</p>
    <div className="mt-4 flex flex-wrap items-center gap-3"><Button kind={rec ? "plain" : "main"} onClick={() => look()} className="min-w-44 text-lg">{rec ? t("Look again", "আবার খুঁজুন") : t("Find my options", "আমার বিকল্প খুঁজুন")}</Button>{!rec && <SimTag />}</div></>}

    {rec && <section aria-live="polite" className="on-dark mt-5 rounded-md bg-terminal px-5 py-3 text-white"><div className="flex flex-wrap items-center justify-between gap-2"><p className="sign text-lg font-bold">{done ? t("What we checked", "যা যাচাই করা হলো") : t("Checking", "যাচাই চলছে")}</p><SimTag /></div>
      {done ? <details><summary className="flex min-h-11 cursor-pointer items-center underline underline-offset-4">{t("See the four steps", "চারটি ধাপ দেখুন")}</summary><Trace rec={rec} dark /></details> : <Trace rec={rec} shown={shown} dark />}</section>}

    {done && <section className="mt-6 space-y-4">
      <h2 ref={head} tabIndex={-1} className="scroll-mt-20 outline-none!">{urgent ? t("A person should help you with this", "এতে একজন মানুষের সাহায্য দরকার") : best ? t("Here is what fits", "যা আপনার সাথে মেলে") : t("We are not sure yet", "আমরা এখনও নিশ্চিত নই")}</h2>
      {rec.flags.some(top) && <Flags rec={{ ...rec, flags: rec.flags.filter(top) }} onFirst={startWith} />}
      {!rec.intake.domain && !urgent && <div className="flex flex-wrap gap-2">{(Object.keys(DOMAINS) as Domain[]).map((d) => <Button key={d} kind="plain" onClick={() => { setArea(d); look(d); }}><Icon n={d} />{t(DOMAINS[d])}</Button>)}</div>}
      {best && !urgent && <>
        {also.length > 0 && <Note tone="go"><p>{rec.intake.insteadOf ? t(`You asked for two things. Start with ${DOMAINS[rec.intake.domain!].en}, because ${DOMAINS[rec.intake.insteadOf].en} has to wait for it.`, `আপনি দুটি জিনিস চেয়েছেন। আগে ${DOMAINS[rec.intake.domain!].bn}, কারণ ${DOMAINS[rec.intake.insteadOf].bn} এর জন্য সেটি আগে দরকার।`) : t(`We start with: ${DOMAINS[rec.intake.domain!].en}.`, `শুরু করছি: ${DOMAINS[rec.intake.domain!].bn}।`)} {t(`You also mentioned: ${also.map((d) => DOMAINS[d].en).join(", ")}. We come back to that after you send this.`, `আপনি আরও বলেছেন: ${also.map((d) => DOMAINS[d].bn).join(", ")}। এটি পাঠানোর পর সেটিও দেখব।`)}</p></Note>}
        <p>{t(sure(rec.confidence))} ({rec.confidence}%). {t("These are fixed rules, not a person. Your helper checks it.", "এটি নির্দিষ্ট নিয়মে করা, মানুষের নয়। আপনার সহায়ক যাচাই করবেন।")}</p>
        <OptionPick r={best} best on={pick === best.optionId} pick={() => setPick(best.optionId)} name="opt" />
        {rec.intake.missing.length > 0 && <div className="space-y-3 border-y-2 border-line py-4"><p className="font-semibold">{t("Tell us a little more for a better match (you can skip this)", "আরও ভালো মিলের জন্য একটু জানান (বাদ দেওয়া যায়)")}</p>
          {rec.intake.missing.includes("when") && <Chips label={t("How soon?", "কত দ্রুত?")} items={[[2, t("In 2 days", "২ দিনে")], [7, t("This week", "এই সপ্তাহে")], [30, t("This month", "এই মাসে")]]} on={(v) => { const w = { ...tweak, withinDays: v }; setTweak(w); look(area, w, true); }} />}
          {rec.intake.missing.includes("budget") && <Chips label={t("What can you pay?", "কত দিতে পারবেন?")} items={[[0, t("Nothing", "কিছুই না")], [50, t("Up to $50", "$৫০ পর্যন্ত")], [200, t("Up to $200", "$২০০ পর্যন্ত")]]} on={(v) => { const w = { ...tweak, budget: v }; setTweak(w); look(area, w, true); }} />}</div>}
        {others.length > 0 && <div className="space-y-3"><p className="sign pt-1 text-lg font-bold">{t("Other options", "অন্য বিকল্প")}</p>{others.map((o) => <OptionPick key={o.optionId} r={o} on={pick === o.optionId} pick={() => setPick(o.optionId)} name="opt" />)}</div>}
        {rec.flags.some((f) => !top(f)) && <Flags rec={{ ...rec, flags: rec.flags.filter((f) => !top(f)) }} />}
      </>}
      {(best || urgent) && <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-3 border-t-2 border-line bg-day px-4 py-3 sm:mx-0 sm:px-0"><Button onClick={send} className="text-lg"><Icon n="arrow" />{urgent ? t("Send to a person now", "এখনই একজনকে পাঠান") : t("Send to a helper", "সহায়ককে পাঠান")}</Button></div>}
      {best && pick && !urgent && <div className="flex flex-wrap items-center gap-x-5"><button type="button" className="min-h-11 cursor-pointer font-medium underline underline-offset-4" onClick={again}>{t("Start over", "নতুন করে শুরু")}</button><Say text={{ en: `${kb(pick)?.title.en}. ${kb(pick)?.summary.en}`, bn: `${kb(pick)?.title.bn}। ${kb(pick)?.summary.bn}` }} /></div>}
      {rec.intake.domain && !urgent && <p className="text-[0.98rem] text-mute">{t(`Goes to: ${helperOf(s, DESK_OF[rec.intake.domain]).name}, ${DESKS[DESK_OF[rec.intake.domain]].en}.`, `যাবে: ${helperOf(s, DESK_OF[rec.intake.domain]).name}, ${DESKS[DESK_OF[rec.intake.domain]].bn}।`)}</p>}
    </section>}
  </div>
  <aside className="space-y-4 self-start lg:sticky lg:top-20"><Note><p className="font-semibold">{t("How it works", "যেভাবে কাজ করে")}</p><ol className="mt-1 list-decimal pl-5"><li>{t("You say what you need.", "আপনি প্রয়োজন বলেন।")}</li><li>{t("Simulated AI finds and ranks options.", "সিমুলেটেড এআই বিকল্প সাজায়।")}</li><li>{t("You choose one.", "আপনি একটি বেছে নেন।")}</li><li>{t("A person approves it.", "একজন মানুষ অনুমোদন করেন।")}</li></ol></Note>
    <p className="text-[0.98rem]"><Link href="/app/settings" className="font-medium underline underline-offset-4">{t("Choose what each helper can see", "কোন সহায়ক কী দেখবেন ঠিক করুন")}</Link></p></aside>
    <p className="mt-10 border-t-2 border-line pt-3">{t("Not safe right now? In the US call", "এখন নিরাপদ নন? যুক্তরাষ্ট্রে ফোন করুন")} <a className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href="tel:911">911</a>. {t("Forced to work, or papers taken:", "জোর করে কাজ করানো বা কাগজ কেড়ে নেওয়া হলে:")} <a className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href="tel:18883737888">1-888-373-7888</a></p></div>);
}
function Chips({ label, items, on }: { label: string; items: [number, string][]; on: (v: number) => void }) {
  return <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2"><span className="mr-1 w-full font-medium sm:w-auto">{label}</span>{items.map(([v, l]) => <button type="button" key={v} onClick={() => on(v)} className="min-h-11 cursor-pointer rounded-md border-2 border-line bg-paper px-3 font-medium hover:border-terminal">{l}</button>)}</div>;
}
