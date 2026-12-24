"use client";
import Link from "next/link";
import { useId } from "react";
import { useApp } from "@/lib/store";
import { REQ, STEP } from "@/lib/labels";
import type { Domain, RequestStatus, StepStatus, Txt } from "@/lib/types";

const btn = {
  main: "bg-sign text-ink hover:bg-[#ffd75f] border-2 border-sign",
  dark: "bg-terminal text-white hover:bg-terminal-2 border-2 border-terminal",
  plain: "bg-paper text-ink border-2 border-line hover:border-terminal",
  stop: "bg-paper text-stop border-2 border-stop hover:bg-stop-soft",
};
export const btnClass = (k: keyof typeof btn = "main", extra = "") => `inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 font-semibold leading-tight cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 ${btn[k]} ${extra}`;
export function Button({ kind = "main", className = "", ...p }: { kind?: keyof typeof btn } & React.ButtonHTMLAttributes<HTMLButtonElement>) { return <button type="button" {...p} className={btnClass(kind, className)} />; }
export function LinkButton({ href, kind = "main", children, className = "" }: { href: string; kind?: keyof typeof btn; children: React.ReactNode; className?: string }) { return <Link href={href} className={btnClass(kind, className)}>{children}</Link>; }

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string | null; children: (p: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean; className: string }) => React.ReactNode }) {
  const id = useId();
  return (<div>
    <label htmlFor={id} className="block font-semibold">{label}</label>
    {hint && <p id={id + "h"} className="text-[0.95rem] text-mute">{hint}</p>}
    <div className="mt-1.5">{children({ id, "aria-describedby": [hint && id + "h", error && id + "e"].filter(Boolean).join(" ") || undefined, "aria-invalid": !!error, className: `w-full min-h-11 rounded-md border-2 bg-paper px-3 py-2 ${error ? "border-stop" : "border-[#7d949b]"}` })}</div>
    {error && <p id={id + "e"} role="alert" className="mt-1.5 font-medium text-stop">{error}</p>}
  </div>);
}
export function SimTag() { const { t } = useApp(); return <span className="inline-block rounded-sm border border-current px-1.5 text-sm leading-6 opacity-85">{t("Simulated AI (demo)", "সিমুলেটেড এআই (ডেমো)")}</span>; }

const G: Record<Domain | "check" | "lock" | "clock" | "arrow" | "bell" | "alert" | "eye" | "x" | "menu" | "sound", string> = {
  law: "M12 3v18M5 21h14M12 6 5 8m7-2 7 2M5 8l-3 7h6zM19 8l-3 7h6z", work: "M3 8h18v12H3zM8 8V5h8v3M3 13h18", credentials: "M12 4 2 9l10 5 10-5zM6 11v5c3 3 9 3 12 0v-5", english: "M4 4h16v12H9l-5 4zM8 9h8M8 12h5",
  housing: "M3 11 12 4l9 7M6 9v11h12V9M10 20v-6h4v6", benefits: "M12 21C5 16 3 12 3 9a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1c0 3-2 7-9 12z", documents: "M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7", interview: "M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-5 3-7 6-7s6 2 6 7M16 5h6M16 9h4",
  community: "M8 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM17 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-4 3-6 6-6s6 2 6 6M16 15c3 0 6 1 6 5", check: "m4 12 6 6L20 6", lock: "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4", clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l4 2", arrow: "M4 12h15M13 6l6 6-6 6",
  bell: "M6 17V10a6 6 0 0 1 12 0v7l2 2H4zM10 22h4", alert: "M12 3 2 20h20zM12 10v5M12 17v.500", eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", x: "M5 5l14 14M19 5 5 19", menu: "M3 6h18M3 12h18M3 18h18", sound: "M4 9v6h4l5 4V5L8 9zM16 9c2 2 2 4 0 6M19 6c4 4 4 8 0 12",
};
export function Icon({ n, className = "size-5" }: { n: keyof typeof G; className?: string }) { return <svg viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={G[n]} /></svg>; }

const reqTone: Record<RequestStatus, string> = { submitted: "bg-wait-soft text-ink", needs_info: "bg-sign text-ink", approved: "bg-go-soft text-go", rejected: "bg-stop-soft text-stop", completed: "bg-go text-white", withdrawn: "bg-day text-mute" };
export function ReqBadge({ s }: { s: RequestStatus }) { const { t } = useApp(); return <span className={`inline-flex items-center rounded-sm px-2 py-0.5 text-[0.95rem] font-semibold ${reqTone[s]}`}>{t(REQ[s])}</span>; }
export const stepTone: Record<StepStatus, string> = { done: "text-[#8fd6b8]", booked: "text-white", ready: "text-sign", waiting: "text-[#a9c0c7]" };
export function StepWord({ s }: { s: StepStatus }) { const { t } = useApp(); return <>{t(STEP[s])}</>; }

export function Note({ tone = "info", children }: { tone?: "info" | "warn" | "stop" | "go"; children: React.ReactNode }) {
  const c = { info: "border-terminal bg-paper", warn: "border-sign bg-wait-soft", stop: "border-stop bg-stop-soft", go: "border-go bg-go-soft" }[tone];
  return <div className={`flex gap-3 border-l-4 px-4 py-3 ${c}`}><Icon n={tone === "go" ? "check" : tone === "info" ? "eye" : "alert"} className="mt-1 size-5" /><div className="min-w-0">{children}</div></div>;
}
export function Tabs<T extends string>({ items, value, onChange, label }: { items: [T, string][]; value: T; onChange: (v: T) => void; label: string }) {
  return (<div role="tablist" aria-label={label} className="no-bar -mx-4 flex gap-1 overflow-x-auto border-b-2 border-line px-4 sm:mx-0 sm:px-0" onKeyDown={(e) => {
    const i = items.findIndex(([k]) => k === value), d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d) { const n = items[(i + d + items.length) % items.length][0]; onChange(n); (e.currentTarget.children[(i + d + items.length) % items.length] as HTMLElement).focus(); }
  }}>{items.map(([k, l]) => <button key={k} role="tab" aria-selected={k === value} tabIndex={k === value ? 0 : -1} onClick={() => onChange(k)} className={`-mb-0.5 min-h-11 cursor-pointer whitespace-nowrap border-b-4 px-3 font-semibold ${k === value ? "border-terminal text-ink" : "border-transparent text-mute hover:text-ink"}`}>{l}</button>)}</div>);
}
export function save(name: string, data: string, type = "application/json") { const u = URL.createObjectURL(new Blob([type.includes("csv") ? "\ufeff" + data : data], { type })); const a = document.createElement("a"); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); }
/** Quotes every cell and neutralises text a spreadsheet would run as a formula. */
export const csv = (rows: (string | number)[][]) => rows.map((r) => r.map((c) => { let v = String(c ?? ""); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; }).join(",")).join("\r\n");
export function Say({ text }: { text: Txt }) {
  const { t, lang } = useApp();
  return <button type="button" className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 px-1 font-medium underline underline-offset-4" onClick={() => { if (!("speechSynthesis" in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t(text)); u.lang = lang === "bn" ? "bn-BD" : "en-US"; speechSynthesis.speak(u); }}><Icon n="sound" />{t("Read aloud", "পড়ে শোনান")}</button>;
}
export function NoProfile() {
  const { t, reset } = useApp();
  return <div className="max-w-xl"><h1>{t("Your data is gone", "আপনার তথ্য মুছে গেছে")}</h1><p className="my-4">{t("Nothing about you is stored in this browser any more. You can load the example person again.", "এই ব্রাউজারে আপনার আর কোনো তথ্য নেই। চাইলে উদাহরণ ব্যক্তিকে আবার আনতে পারেন।")}</p><Button onClick={reset}>{t("Reset demo data", "ডেমো তথ্য রিসেট")}</Button></div>;
}
