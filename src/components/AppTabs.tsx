"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/lib/store";
import type { Txt } from "@/lib/types";
const x = (en: string, bn: string): Txt => ({ en, bn });
const tabs: [string, Txt][] = [["/app", x("Board", "বোর্ড")], ["/app/ask", x("Ask", "সাহায্য চান")], ["/app/requests", x("My requests", "আমার অনুরোধ")], ["/app/papers", x("Papers", "কাগজপত্র")], ["/app/calendar", x("Calendar", "ক্যালেন্ডার")], ["/app/tools", x("Tools", "টুল")], ["/app/search", x("Search", "খুঁজুন")], ["/app/settings", x("Privacy and memory", "গোপনীয়তা ও মেমোরি")]];
const TOOLS = ["/app/scam-check", "/app/what-if", "/app/practice", "/app/messages", "/app/story", "/app/translate", "/app/benefits", "/app/people", "/app/english"];
export function AppTabs() {
  const p = usePathname(), { t } = useApp();
  return (<nav aria-label={t("My pages", "আমার পাতা")} className="no-print no-bar -mx-4 -mt-6 mb-6 flex overflow-x-auto border-b-2 border-line bg-paper px-2 sm:-mx-6 sm:-mt-10 sm:mb-8 sm:px-4">
    {tabs.map(([h, l]) => { const on = p === h || (h === "/app/tools" && TOOLS.includes(p)); return <Link key={h} href={h} aria-current={on ? "page" : undefined} className={`-mb-0.5 flex min-h-12 items-center whitespace-nowrap border-b-4 px-3 font-semibold ${on ? "border-terminal" : "border-transparent text-mute hover:text-ink"}`}>{t(l)}</Link>; })}
  </nav>);
}
