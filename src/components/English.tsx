"use client";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { nextStep } from "@/lib/board";
import { caseOf } from "@/lib/engine";
import { DOMAINS } from "@/lib/labels";
import { PHRASES } from "@/lib/phrases";
import { Button, Field, Icon, LinkButton } from "./ui";
import type { Domain } from "@/lib/types";

export function English() {
  const { s, t } = useApp(); const n = nextStep(caseOf(s)); const [pick, setPick] = useState<Domain | null>(null), d = pick ?? n?.domain ?? "work", list = PHRASES[d];
  const [q, setQ] = useState(-1), [ans, setAns] = useState<number | null>(null), [right, setRight] = useState(0);
  const say = (v: string) => { if ("speechSynthesis" in window) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(v); u.lang = "en-US"; u.rate = 0.85; speechSynthesis.speak(u); } };
  const over = q >= list.length, order = [0, 1, 2].map((k) => (q + [1, 0, 2][(k + q) % 3]) % list.length);
  return (<div className="max-w-3xl"><h1>{t("English for your next step", "আপনার পরের ধাপের ইংরেজি")}</h1><p className="mt-2 mb-5">{n && !pick ? t(`Chosen for: ${n.title.en}.`, `এই ধাপের জন্য: ${n.title.bn}।`) : ""} {t("Four sentences you can use at the desk. Listen, say them, then test yourself.", "ডেস্কে কাজে লাগার চারটি বাক্য। শুনুন, বলুন, তারপর নিজেকে যাচাই করুন।")}</p>
    <div className="max-w-xs"><Field label={t("Where will you use it?", "কোথায় ব্যবহার করবেন?")}>{(p) => <select {...p} value={d} onChange={(e) => { setPick(e.target.value as Domain); setQ(-1); setRight(0); setAns(null); }}>{(Object.keys(PHRASES) as Domain[]).map((k) => <option key={k} value={k}>{t(DOMAINS[k])}</option>)}</select>}</Field></div>
    {q < 0 && <><ul className="my-6 divide-y divide-line bg-paper">{list.map((p) => <li key={p.en} className="flex items-center gap-4 px-4 py-3"><button type="button" onClick={() => say(p.en)} aria-label={`${t("Listen:", "শুনুন:")} ${p.en}`} className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-md bg-terminal text-white hover:bg-terminal-2"><Icon n="sound" className="size-6" /></button><span><span lang="en" className="sign block text-xl font-bold">{p.en}</span><span lang="bn">{p.bn}</span></span></li>)}</ul><Button onClick={() => { setQ(0); setRight(0); setAns(null); }}>{t("Test me", "আমাকে যাচাই করুন")}</Button></>}
    {q >= 0 && !over && <section className="my-6 bg-paper p-5" aria-live="polite"><p className="text-mute">{t(`${q + 1} of ${list.length}`, `${q + 1} / ${list.length}`)}</p><h2 className="mb-4" lang="bn">{list[q].bn}</h2><div className="space-y-2">{order.map((k) => <button key={k} type="button" lang="en" disabled={ans !== null} onClick={() => { setAns(k); if (k === q) { setRight(right + 1); say(list[q].en); } }} className={`flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-md border-2 px-4 text-left font-medium ${ans === null ? "border-line hover:border-terminal" : k === q ? "border-go bg-go-soft" : k === ans ? "border-stop bg-stop-soft" : "border-line"}`}>{ans !== null && (k === q || k === ans) && <Icon n={k === q ? "check" : "x"} />}{list[k].en}</button>)}</div>{ans !== null && <div className="mt-4 flex items-center gap-4"><Button onClick={() => { setQ(q + 1); setAns(null); }}>{t("Next", "পরের")}</Button><p className="font-medium">{ans === q ? t("Yes, that is it.", "হ্যাঁ, ঠিক।") : t("Not this one. The green one is right.", "এটি নয়। সবুজটি ঠিক।")}</p></div>}</section>}
    {over && <section className="my-6"><h2>{t(`${right} of ${list.length} right`, `${list.length}টির মধ্যে ${right}টি ঠিক`)}</h2><p className="mt-1 mb-4">{right === list.length ? t("You are ready to use these today.", "আজই এগুলো ব্যবহার করতে পারেন।") : t("Listen once more and try again.", "আরেকবার শুনে আবার চেষ্টা করুন।")}</p><div className="flex flex-wrap gap-3"><Button onClick={() => { setQ(-1); setAns(null); }}>{t("Back to the sentences", "বাক্যে ফিরুন")}</Button><LinkButton kind="plain" href="/app/ask?step=english">{t("Find an English class", "ইংরেজি ক্লাস খুঁজুন")}</LinkButton></div></section>}</div>);
}
