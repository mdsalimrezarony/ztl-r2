"use client";
import Link from "next/link";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { blockers, nextStep, statusOf, unlocks } from "@/lib/board";
import { caseOf, finishStep } from "@/lib/engine";
import { DOMAINS } from "@/lib/labels";
import { Button, Icon, LinkButton, StepWord, stepTone } from "./ui";
import type { Case } from "@/lib/types";

/** The arrivals board. Pick any row to light up everything it is holding back. */
export function Board({ c, preview = false, actions = false, limit }: { c: Case; preview?: boolean; actions?: boolean; limit?: number }) {
  const { t, run, date } = useApp();
  const next = nextStep(c);
  const [sel, setSel] = useState<string | null>(null);
  const active = sel ?? next?.key ?? null;
  const lit = new Set(active ? unlocks(active, c.steps).map((s) => s.key) : []);
  const order = { ready: 0, booked: 1, waiting: 2, done: 3 };
  const rows = [...c.steps].sort((a, b) => (a.key === next?.key ? -1 : b.key === next?.key ? 1 : 0) || order[statusOf(a, c.steps)] - order[statusOf(b, c.steps)]).slice(0, limit);
  return (<div className="on-dark overflow-hidden rounded-lg bg-terminal text-white">
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-terminal-2 px-4 py-3 sm:px-5">
      <p className="sign text-xl font-bold">{t("Your arrivals board", "আপনার আগমন বোর্ড")}</p>
      <p className="text-[#c9d9dd]">{t("Pick a row to see what it opens", "একটি সারি বেছে দেখুন কী খোলে")}</p>
    </div>
    <ul>{rows.map((s) => {
      const st = statusOf(s, c.steps), n = unlocks(s.key, c.steps).length, isNext = s.key === next?.key, open = active === s.key, bl = blockers(s, c.steps);
      return (<li key={s.key} className={`border-b border-terminal-2 last:border-0 ${isNext ? "bg-sign text-ink" : lit.has(s.key) ? "bg-terminal-2" : ""}`}>
        <button type="button" aria-expanded={open} onClick={() => setSel(open && sel ? null : s.key)} className="grid w-full cursor-pointer grid-cols-[1.75rem_1fr] items-center gap-x-3 px-4 py-2.5 text-left sm:grid-cols-[1.75rem_1fr_13rem_6.5rem] sm:px-5">
          <Icon n={st === "done" ? "check" : s.domain} className="size-6" />
          <span className="min-w-0"><span className={`sign block text-lg ${isNext ? "font-bold" : "font-semibold"} ${st === "done" ? "line-through decoration-1 opacity-80" : ""}`}>{t(s.title)}</span><span className={`text-[0.95rem] ${isNext ? "" : "text-[#c9d9dd]"}`}>{t(DOMAINS[s.domain])}{s.due && st !== "done" ? ` · ${t("due", "শেষ তারিখ")} ${date(s.due)}` : ""}</span></span>
          <span key={st} className={`flap col-start-2 text-[0.98rem] font-semibold sm:col-start-auto ${isNext ? "" : stepTone[st]}`}>{isNext ? t("Do this next", "এখন এটি করুন") : <StepWord s={st} />}{st === "waiting" && <span className="font-normal">{lang2(t, bl)}</span>}</span>
          <span className={`col-start-2 text-[0.95rem] sm:col-start-auto sm:text-right ${n ? "" : "hidden sm:block"}`}>{n > 0 && st !== "done" ? t(`opens ${n} more`, `আরও ${n}টি খোলে`) : lit.has(s.key) ? "" : ""}</span>
        </button>
        {open && !preview && <div className="rise px-4 pb-4 pl-[3.75rem] sm:px-5 sm:pl-16">
          <p>{t(s.why)}</p>
          {n > 0 && <p className="mt-1">{t("Opens later:", "পরে খুলবে:")} {unlocks(s.key, c.steps).map((u) => t(u.title)).join(", ")}.</p>}
          {actions && <div className="mt-3 flex flex-wrap gap-2">
            {(st === "ready" || st === "waiting") && <LinkButton href={`/app/ask?step=${s.key}`} kind={isNext ? "dark" : "plain"}>{t("Get help with this", "এতে সাহায্য নিন")}<Icon n="arrow" /></LinkButton>}
            {st === "booked" && <Link href="/app/requests" className="inline-flex min-h-11 items-center px-2 font-semibold underline underline-offset-4">{t("See the booking", "বুকিং দেখুন")}</Link>}
            {(st === "ready" || st === "booked") && <Button kind="plain" onClick={() => { const before = c.steps; run((q, now) => finishStep(q, now, s.key), () => (q) => ({ state: { ...q, cases: q.cases.map((k) => (k.id === c.id ? { ...k, steps: before } : k)), requests: q.requests.map((r) => (r.id === s.bookedBy ? { ...r, status: "approved" as const } : r)), audit: [{ id: "AUD-U" + Date.now(), at: new Date().toISOString(), who: q.users.find((u) => u.id === c.userId)?.name ?? "User", role: "newcomer" as const, action: "Took back a finished step", target: s.title.en, why: "Undo", before: "done", after: st }, ...q.audit] }, ok: true, msg: { en: "Undone. The step is open again.", bn: "ফেরানো হয়েছে। ধাপটি আবার খোলা।" } })); setSel(null); }}><Icon n="check" />{t("I finished this", "আমি শেষ করেছি")}</Button>}
          </div>}
        </div>}
      </li>);
    })}</ul>
  </div>);
}
const lang2 = (t: ReturnType<typeof useApp>["t"], b: { title: { en: string; bn: string } }[]) => <> {t("for", "কারণ আগে দরকার")}: {b.map((s) => t(s.title)).join(", ")}</>;
export function MyBoardPreview({ rows = 7 }: { rows?: number }) { const { s } = useApp(); const c = caseOf(s) ?? s.cases[0]; return c ? <Board c={c} preview limit={rows} /> : null; }
