"use client";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { AGENTS } from "@/lib/labels";
import { kb } from "@/lib/kb";
import { Icon, Note } from "./ui";
import type { Ranked, Recommendation } from "@/lib/types";

export function RuleLink({ id }: { id: string }) {
  const { t } = useApp(); const k = kb(id); if (!k) return null;
  return k.source ? <a href={k.source} target="_blank" rel="noreferrer" className="font-medium underline underline-offset-2">{id}: {t(k.title)}</a> : <span>{id}: {t(k.title)}</span>;
}
export function Facts({ id }: { id: string }) {
  const { t } = useApp(); const k = kb(id); if (!k) return null;
  return (<ul className="flex flex-wrap gap-x-4 gap-y-0.5 text-[0.98rem]">
    <li className="font-semibold">{k.cost ? `$${k.cost}` : t("Free", "বিনামূল্যে")}</li><li>{k.waitDays === 1 ? t("Starts tomorrow", "আগামীকাল শুরু") : t(`Starts in ${k.waitDays} days`, `${k.waitDays} দিনে শুরু`)}</li>
    <li>{k.langs.includes("bn") ? t("Bangla and English", "বাংলা ও ইংরেজি") : t("English only", "শুধু ইংরেজি")}</li>
    {k.online && <li>{t("Online", "অনলাইন")}</li>}{k.evening && <li>{t("Evenings", "সন্ধ্যায়")}</li>}
  </ul>);
}
export function Why({ r }: { r: Ranked }) {
  const { t } = useApp();
  return (<details className="group"><summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold underline underline-offset-4">{t("Why this?", "কেন এটি?")}</summary>
    <div className="pb-2">{r.factors.map((f) => <div key={f.label.en} className="grid grid-cols-[7.5rem_1fr] items-center gap-x-3 py-1 sm:grid-cols-[9rem_8rem_1fr]">
      <span className="font-medium">{t(f.label)}</span><span className="h-2.5 rounded-full bg-line" role="img" aria-label={`${f.points}/${f.max}`}><span className="block h-full rounded-full bg-terminal" style={{ width: `${(f.points / f.max) * 100}%` }} /></span><span className="col-span-2 text-[0.98rem] sm:col-span-1">{t(f.note)} ({f.points}/{f.max})</span>
    </div>)}
    <p className="mt-1 text-[0.98rem]">{t(`Total ${r.score} of 100. Record ${r.optionId}.`, `মোট ১০০-তে ${r.score}। রেকর্ড ${r.optionId}।`)}</p></div>
  </details>);
}
export function sure(c: number) { return c >= 75 ? { en: "Fairly sure", bn: "বেশ নিশ্চিত" } : c >= 50 ? { en: "Partly sure", bn: "কিছুটা নিশ্চিত" } : { en: "Not sure", bn: "নিশ্চিত নই" }; }
export function Flags({ rec, helper = false, onFirst }: { rec: Recommendation; helper?: boolean; onFirst?: (key: string) => void }) {
  const { t } = useApp();
  return <div className="space-y-2">{rec.flags.map((f) => <Note key={f.code} tone={f.level === "block" ? "stop" : f.level === "warn" ? "warn" : "info"}><p>{helper && f.level === "block" ? t("This person may be in danger. Read it now and call them. No service was suggested. If they are at risk right away, emergency services come first.", "এই ব্যক্তি বিপদে থাকতে পারেন। এখনই পড়ুন ও ফোন করুন। কোনো সেবা সাজেস্ট করা হয়নি। তাৎক্ষণিক ঝুঁকি থাকলে আগে জরুরি সেবা।") : t(f.text)}</p>{f.ruleId && f.level !== "block" && <p className="text-[0.95rem]"><RuleLink id={f.ruleId} /></p>}{f.firstStep && onFirst && <button type="button" onClick={() => onFirst(f.firstStep!)} className="min-h-11 cursor-pointer font-semibold underline underline-offset-4">{t("Start with the first step instead", "বরং প্রথম ধাপ দিয়ে শুরু করুন")}</button>}</Note>)}</div>;
}
export function Trace({ rec, shown = 4, dark = false }: { rec: Recommendation; shown?: number; dark?: boolean }) {
  const { t } = useApp();
  return (<ol className={dark ? "" : "border-l-2 border-line pl-4"}>{rec.trace.slice(0, shown).map((l) => <li key={l.agent} className="rise py-1.5"><span className="font-semibold">{t(AGENTS[l.agent].name)}</span> <span className={dark ? "text-[#c9d9dd]" : "text-mute"}>({t(AGENTS[l.agent].job)})</span><span className="block">{t(l.note)}{l.ids.length > 0 && <span className={`text-[0.95rem] ${dark ? "text-[#c9d9dd]" : "text-mute"}`}> {l.ids.join(", ")}</span>}</span></li>)}</ol>);
}
export function OptionPick({ r, on, best, pick, name }: { r: Ranked; on: boolean; best?: boolean; pick: () => void; name: string }) {
  const { t } = useApp(); const k = kb(r.optionId); const [id] = useState(() => `${name}-${r.optionId}`); if (!k) return null;
  return (<div className={`border-2 bg-paper ${on ? "border-terminal" : "border-line"} rounded-md`}>
    {best && <p className="sign flex items-center gap-2 bg-sign px-4 py-1.5 font-bold"><Icon n="arrow" />{t("Best match", "সেরা মিল")}</p>}
    <div className="px-4 py-3"><label htmlFor={id} className="flex min-h-11 cursor-pointer gap-3"><input id={id} type="radio" name={name} checked={on} onChange={pick} className="mt-1 size-5 shrink-0 accent-[#0e3440]" /><span><span className={`sign block font-bold ${best ? "text-xl" : "text-lg"}`}>{t(k.title)}</span><span className="block text-mute">{k.org}</span></span></label>
      <div className="mt-1 pl-8"><Facts id={k.id} />{(best || on) && <p className="mt-1.5">{t(k.summary)}</p>}{r.prefNote && <p className="mt-1 text-[0.98rem] font-medium text-go">{t(r.prefNote)}</p>}<Why r={r} /></div></div>
  </div>);
}
