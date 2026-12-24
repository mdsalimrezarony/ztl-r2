"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AppProvider, useApp } from "@/lib/store";
import { inbox, markRead } from "@/lib/engine";
import { Icon } from "./ui";
import type { Txt } from "@/lib/types";
const x = (en: string, bn: string): Txt => ({ en, bn });
const main: [string, Txt][] = [["/", x("Home", "হোম")], ["/app", x("My board", "আমার বোর্ড")], ["/app/ask", x("Ask for help", "সাহায্য চান")], ["/admin", x("Helper desk", "সহায়ক ডেস্ক")], ["/audit", x("Activity log", "কার্যক্রমের লগ")]];
const more: [Txt, [string, Txt][]][] = [
  [x("Try it", "চেষ্টা করুন"), [["/demo-user", x("Try as a newcomer", "নবাগত হিসেবে দেখুন")], ["/demo-admin", x("Try as a helper", "সহায়ক হিসেবে দেখুন")]]],
  [x("Trust", "আস্থা"), [["/data", x("Your data", "আপনার তথ্য")], ["/security", x("Security", "নিরাপত্তা")], ["/architecture", x("How it is built", "কীভাবে তৈরি")]]],
  [x("About the project", "প্রকল্প সম্পর্কে"), [["/docs", x("Documentation", "ডকুমেন্টেশন")], ["/presentation", x("Presentation", "উপস্থাপনা")], ["/pitchdeck", x("Pitch deck", "পিচ ডেক")], ["/prompt", x("The prompt", "প্রম্পট")]]],
];
function Logo() { return <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true"><rect width="32" height="32" rx="5" fill="#ffc72c" /><path d="M7 25 23 9M12 8h12v12" fill="none" stroke="#10252c" strokeWidth="4.500" /></svg>; }

function Frame({ children }: { children: React.ReactNode }) {
  const path = usePathname(), router = useRouter();
  const { s, t, set, lang, toast, closeToast, reset, date, ready } = useApp();
  const [open, setOpen] = useState<"" | "more" | "bell">("");
  const box = useRef<HTMLDivElement>(null);
  const role = path.startsWith("/admin") || path === "/demo-admin" ? "helper" : path.startsWith("/app") || path === "/demo-user" ? "newcomer" : s.role;
  const list = inbox(s, role), fresh = list.filter((n) => !n.read).length;
  useEffect(() => { if (ready && role !== s.role) set((q) => ({ ...q, role })); }, [ready, role, s.role, set]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(""); box.current?.querySelector<HTMLElement>(`[data-t=${open}]`)?.focus(); } };
    const c = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(""); };
    window.addEventListener("keydown", k); window.addEventListener("pointerdown", c);
    return () => { window.removeEventListener("keydown", k); window.removeEventListener("pointerdown", c); };
  }, [open]);
  const last = useRef(path);
  useEffect(() => { if (last.current !== path) { last.current = path; closeToast(); } }, [path, closeToast]);
  const on = (h: string) => (h === "/app" ? path.startsWith("/app") && path !== "/app/ask" : h === "/" ? path === "/" : path === h);
  const deck = path === "/presentation" || path === "/pitchdeck";
  const go = () => setOpen("");
  return (<>
    <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-sign focus:p-3">{t("Skip to content", "মূল অংশে যান")}</a>
    <header ref={box} className="on-dark no-print sticky top-0 z-40 bg-terminal text-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-1 px-3 sm:px-6">
        <Link href="/" onClick={go} className="sign mr-auto flex min-h-11 items-center gap-2 text-2xl font-bold lg:mr-5"><Logo />Onward</Link>
        <nav aria-label={t("Main", "প্রধান")} className="mr-auto hidden lg:flex">{main.map(([h, l]) => <Link key={h} href={h} onClick={go} aria-current={on(h) ? "page" : undefined} className={`flex h-14 items-center border-b-4 px-3 font-semibold ${on(h) ? "border-sign" : "border-transparent hover:border-terminal-2"}`}>{t(l)}</Link>)}</nav>
        <button type="button" onClick={() => set((q) => ({ ...q, lang: q.lang === "en" ? "bn" : "en" }))} lang={lang === "en" ? "bn" : "en"} className="min-h-11 cursor-pointer px-3 font-semibold hover:underline">{lang === "en" ? "বাংলা" : "English"}</button>
        <button type="button" data-t="bell" aria-expanded={open === "bell"} onClick={() => setOpen(open === "bell" ? "" : "bell")} aria-label={t(`Notices, ${fresh} new`, `খবর, ${fresh}টি নতুন`)} className="relative flex size-11 cursor-pointer items-center justify-center"><Icon n="bell" className="size-6" />{fresh > 0 && <span className="absolute right-0.5 top-0.5 min-w-5 rounded-full bg-sign px-1 text-center text-sm font-bold leading-5 text-ink">{fresh > 9 ? "9+" : fresh}</span>}</button>
        <button type="button" data-t="more" aria-label={t("Menu", "মেনু")} aria-expanded={open === "more"} onClick={() => setOpen(open === "more" ? "" : "more")} className="flex min-h-11 cursor-pointer items-center gap-1.5 px-2 font-semibold"><Icon n={open === "more" ? "x" : "menu"} className="size-6" /><span className="hidden sm:inline">{t("Menu", "মেনু")}</span></button>
      </div>
      {open === "more" && <div className="absolute inset-x-0 max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-terminal-2 bg-terminal shadow-xl"><div className="mx-auto grid max-w-6xl gap-x-8 gap-y-4 px-4 py-5 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <nav aria-label={t("Main pages", "প্রধান পাতা")}>{main.map(([h, l]) => <Link key={h} href={h} onClick={go} className="flex min-h-11 items-center text-lg font-semibold hover:underline">{t(l)}</Link>)}</nav>
        {more.map(([g, ls]) => <nav key={g.en} aria-label={t(g)}><p className="text-[#a9c0c7]">{t(g)}</p>{ls.map(([h, l]) => <Link key={h} href={h} onClick={go} className="flex min-h-11 items-center font-medium hover:underline">{t(l)}</Link>)}</nav>)}
      </div></div>}
      {open === "bell" && <div className="absolute right-0 top-14 w-full max-w-md border border-line bg-paper text-ink shadow-xl sm:right-4">
        <div className="flex items-center justify-between border-b border-line px-4 py-2"><p className="sign text-lg font-bold">{role === "helper" ? t("Notices for helpers", "সহায়কদের খবর") : t("Your notices", "আপনার খবর")}</p>{fresh > 0 && <button type="button" onClick={() => set((q) => markRead(q, role))} className="min-h-11 cursor-pointer font-medium underline underline-offset-4">{t("Mark all as read", "সব পড়া হয়েছে")}</button>}</div>
        <ul className="max-h-[60dvh] overflow-y-auto">{list.slice(0, 25).map((n) => <li key={n.id} className="border-b border-line"><button type="button" onClick={() => { go(); if (n.requestId) window.dispatchEvent(new CustomEvent("onward-open", { detail: n.requestId })); router.push(role === "helper" ? (n.requestId ? `/admin?open=${n.requestId}` : "/admin") : n.href ?? "/app/requests"); }} className="block w-full cursor-pointer px-4 py-3 text-left hover:bg-day">{!n.read && <span className="mr-2 inline-block size-2.5 rounded-full bg-stop" aria-label={t("New", "নতুন")} role="img" />}{t(n.text)}<span className="block text-[0.95rem] text-mute">{date(n.at)}</span></button></li>)}{!list.length && <li className="p-4">{t("No notices yet. You will see answers here.", "এখনও কোনো খবর নেই। উত্তর এখানে আসবে।")}</li>}</ul>
      </div>}
    </header>
    <main id="main" className={deck ? "flex flex-1 flex-col" : path === "/" ? "flex-1" : "mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10"}>{children}</main>
    <div aria-live="polite" className="no-print fixed inset-x-0 bottom-0 z-50 flex justify-center p-3 pointer-events-none">{toast && <div key={toast.n} className={`rise pointer-events-auto flex w-full max-w-xl items-center gap-3 rounded-md px-4 py-2 text-white shadow-lg ${toast.ok ? "bg-go" : "bg-stop"}`}><Icon n={toast.ok ? "check" : "alert"} /><p className="flex-1 py-1 font-medium">{t(toast.msg)}</p>{toast.undo && <button type="button" onClick={toast.undo} className="min-h-11 cursor-pointer px-2 font-bold underline underline-offset-4">{t("Undo", "ফেরান")}</button>}<button type="button" onClick={closeToast} aria-label={t("Close", "বন্ধ")} className="flex size-11 cursor-pointer items-center justify-center"><Icon n="x" /></button></div>}</div>
    {!deck && <footer className="no-print border-t-4 border-sign bg-terminal text-white on-dark"><div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap gap-x-5">{[...main, ...more.flatMap((g) => g[1])].map(([h, l]) => <Link key={h} href={h} className="flex min-h-11 items-center hover:underline">{t(l)}</Link>)}</div>
      <p className="mt-4 max-w-3xl text-[#c9d9dd]">{t("Onward is a competition demo. People and services are fictional, the AI is a set of fixed rules, and everything stays in this browser. It is not legal advice.", "Onward একটি প্রতিযোগিতার ডেমো। মানুষ ও সেবা কাল্পনিক, এআই মানে কিছু নির্দিষ্ট নিয়ম, আর সব তথ্য এই ব্রাউজারেই থাকে। এটি আইনি পরামর্শ নয়।")}</p>
      <button type="button" onClick={() => { if (confirm(t("Put all demo data back to the start? Your changes in this browser will be lost.", "সব ডেমো তথ্য শুরুর অবস্থায় ফেরাবেন? এই ব্রাউজারের পরিবর্তন মুছে যাবে।"))) reset(); }} className="mt-3 min-h-11 cursor-pointer font-semibold text-sign underline underline-offset-4">{t("Reset demo data", "ডেমো তথ্য রিসেট")}</button>
    </div></footer>}
  </>);
}
export function Shell({ children }: { children: React.ReactNode }) { return <AppProvider><Frame>{children}</Frame></AppProvider>; }
