"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { load, type Result } from "./engine";
import { buildSeed, SSR_NOW } from "./seed";
import { SEED_BN } from "./seedBn";
import type { Lang, State, Txt } from "./types";

const NAMES: [string, string][] = [["Nadia Rahman", "নাদিয়া রহমান"], ["Rafiq Hasan", "রফিক হাসান"], ["Lucia Morales", "লুসিয়া মোরালেস"], ["Abel Tadesse", "আবেল তাদেসে"], ["Olena Koval", "ওলেনা কোভাল"], ["Karim Noori", "করিম নূরী"], ["Grace Whitfield", "গ্রেস হুইটফিল্ড"], ["Samuel Ortega", "স্যামুয়েল ওর্তেগা"], ["Priya Sen", "প্রিয়া সেন"], ["Nadia", "নাদিয়া"]];
/** Bangla screens show Bangla numerals and Bangla spellings of the demo names. IDs, prices and phone numbers stay as they are. */
const bangla = (v: string) => NAMES.reduce((a, [e, b]) => a.split(e).join(b), v).replace(/(?<![\w$.\-/])\d+(?=টি|%| দিন| শব্দ| অক্ষর| ঘণ্টা| সেকেন্ড|-তে|তে| জন|\/১০০)/g, (n) => n.replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]));
const KEY = "onward-demo-v3";
interface Toast { msg: Txt; ok: boolean; undo?: () => void; n: number }
interface Ctx {
  s: State; now: number; ready: boolean; lang: Lang; toast: Toast | null; closeToast: () => void;
  /** Bangla or English text for the current language. */
  t: (a: Txt | string, bn?: string) => string;
  run: (f: (s: State, now: number) => Result, undo?: (r: Result) => (s: State, now: number) => Result) => Result;
  set: (f: (s: State) => State) => void; reset: () => void; date: (iso: string) => string;
}
const C = createContext<Ctx | null>(null);
export const useApp = () => { const c = useContext(C); if (!c) throw new Error("useApp outside AppProvider"); return c; };

export function AppProvider({ children }: { children: React.ReactNode }) {
  // The server and the first browser render share one fixed date, so there is no hydration mismatch.
  const [s, setS] = useState<State>(() => buildSeed(SSR_NOW));
  const [now, setNow] = useState(SSR_NOW);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const ref = useRef(s);
  const commit = useCallback((n: State) => {
    ref.current = n; setS(n); setNow(Date.now());
    try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { setToast({ ok: false, n: Date.now(), msg: { en: "This browser is not letting us save. Your changes last until you close the page.", bn: "ব্রাউজার সংরক্ষণ করতে দিচ্ছে না। পাতা বন্ধ করলে পরিবর্তন থাকবে না।" } }); }
  }, []);
  useEffect(() => {
    let raw: string | null = null;
    try { raw = localStorage.getItem(KEY); } catch { /* storage blocked: demo data is used */ }
    const l = load(raw, Date.now());
    commit(l.state); setReady(true);
    if (l.repaired) setToast({ ok: false, n: 1, msg: { en: "Saved data was damaged, so we loaded fresh demo data.", bn: "সংরক্ষিত তথ্য নষ্ট ছিল, তাই নতুন ডেমো তথ্য আনা হয়েছে।" } });
    const sync = (e: StorageEvent) => { if (e.key === KEY && e.newValue) { const n = load(e.newValue, Date.now()).state; ref.current = n; setS(n); } };
    window.addEventListener("storage", sync); return () => window.removeEventListener("storage", sync);
  }, [commit]);
  useEffect(() => { document.documentElement.lang = s.lang; }, [s.lang]);
  useEffect(() => { if (!toast) return; const h = setTimeout(() => setToast(null), toast.undo ? 12000 : 7000); return () => clearTimeout(h); }, [toast]);

  const run = useCallback<Ctx["run"]>((f, undo) => {
    const r = f(ref.current, Date.now());
    if (r.state !== ref.current) commit(r.state);
    setToast({ msg: r.msg, ok: r.ok, n: Date.now(), undo: r.ok && undo ? () => { const u = undo(r)(ref.current, Date.now()); commit(u.state); setToast({ msg: u.msg, ok: u.ok, n: Date.now() }); } : undefined });
    return r;
  }, [commit]);
  const closeToast = useCallback(() => setToast(null), []);
  const v = useMemo<Ctx>(() => ({
    s, now, ready, lang: s.lang, toast, closeToast, run,
    t: (a, bn) => (typeof a === "string" ? (s.lang === "bn" ? bangla(bn ?? SEED_BN[a] ?? a) : a) : s.lang === "bn" ? bangla(a.bn) : a.en),
    set: (f) => commit(f(ref.current)),
    reset: () => { const l = ref.current.lang; commit({ ...buildSeed(Date.now()), lang: l }); setToast({ ok: true, n: Date.now(), msg: { en: "Demo data is back to the start.", bn: "ডেমো তথ্য শুরুর অবস্থায় ফিরেছে।" } }); },
    date: (i) => new Date(i).toLocaleDateString(s.lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }),
  }), [s, now, ready, toast, run, commit, closeToast]);
  return <C.Provider value={v}>{children}</C.Provider>;
}
