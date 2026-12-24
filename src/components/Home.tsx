"use client";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { caseOf } from "@/lib/engine";
import { nextStep, statusOf, unlocks } from "@/lib/board";
import { MyBoardPreview } from "./Board";
import { Icon, LinkButton } from "./ui";
import type { Step, Txt } from "@/lib/types";
const x = (en: string, bn: string): Txt => ({ en, bn });
const W = "mx-auto w-full max-w-6xl px-4 sm:px-6";

/** The board drawn as a terminal map: every line is a real dependency in the example data. */
const POS: Record<string, [number, number]> = { diploma: [30, 60], interview: [30, 150], "law-check": [30, 330], english: [30, 240], eval: [300, 60], bridge: [300, 150], permit: [300, 330], licence: [570, 105], lease: [570, 195], "goal-job": [840, 240], address: [840, 330] };
export function RouteMap() {
  const { s, t } = useApp(); const c = caseOf(s) ?? s.cases[0]; if (!c) return null;
  const n = nextStep(c)?.key, lit = new Set([n, ...(n ? unlocks(n, c.steps).map((q) => q.key) : [])]), st = c.steps.filter((q) => POS[q.key]);
  const sorted = st.flatMap((q) => q.deps.map((d) => ({ d, q, on: lit.has(d) && lit.has(q.key) }))).sort((a, b) => +a.on - +b.on);
  const cut = (a: string) => { const w = a.split(" "); let l1 = "", l2 = ""; for (const k of w) if (!l2 && (l1 + " " + k).trim().length <= 23) l1 = (l1 + " " + k).trim(); else l2 = (l2 + " " + k).trim(); return [l1, l2]; };
  return (<svg viewBox="0 0 1100 400" className="h-auto w-full" role="img" aria-label={t("Map of steps. The yellow line shows everything the next step opens.", "ধাপের মানচিত্র। হলুদ রেখা দেখায় পরের ধাপ কী কী খোলে।")}>
    {sorted.map(({ d, q, on }) => { const [x1, y1] = POS[d], [x2, y2] = POS[q.key], a = x1 + 225, m = (a + x2) / 2; return <path key={d + q.key} d={`M${a} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`} fill="none" stroke={on ? "#ffc72c" : "#4d7482"} strokeWidth={on ? 7 : 4} />; })}
    {st.map((q: Step) => { const [X, Y] = POS[q.key], on = lit.has(q.key), nx = q.key === n, [a, b] = cut(t(q.title)), done = statusOf(q, c.steps) === "done"; return <g key={q.key}><rect x={X} y={Y - 32} width="225" height="64" rx="6" fill={nx ? "#ffc72c" : "#17495a"} stroke={on ? "#ffc72c" : "#4d7482"} strokeWidth="3" /><text x={X + 14} y={b ? Y - 5 : Y + 6} fill={nx ? "#10252c" : "#fff"} fontSize="18" fontWeight="600" textDecoration={done ? "line-through" : undefined}>{a}{b && <tspan x={X + 14} dy="21">{b}</tspan>}</text></g>; })}
  </svg>);
}

export function Home() {
  const { t } = useApp();
  const dir: [Txt, [string, Txt][]][] = [
    [x("Use it", "ব্যবহার করুন"), [["/app", x("My board", "আমার বোর্ড")], ["/app/ask", x("Ask for help", "সাহায্য চান")], ["/app/scam-check", x("Scam check", "প্রতারণা যাচাই")], ["/app/tools", x("All tools", "সব টুল")], ["/admin", x("Helper desk", "সহায়ক ডেস্ক")], ["/audit", x("Activity log", "কার্যক্রমের লগ")]]],
    [x("Trust it", "আস্থা রাখুন"), [["/data", x("Your data", "আপনার তথ্য")], ["/security", x("Security and responsible AI", "নিরাপত্তা ও দায়িত্বশীল এআই")], ["/architecture", x("How it is built", "কীভাবে তৈরি")], ["/docs", x("Documentation and research", "ডকুমেন্টেশন ও গবেষণা")]]],
    [x("Judge it", "মূল্যায়ন করুন"), [["/demo-user", x("Enter as a newcomer", "নবাগত হিসেবে ঢুকুন")], ["/demo-admin", x("Enter as a helper", "সহায়ক হিসেবে ঢুকুন")], ["/presentation", x("Presentation", "উপস্থাপনা")], ["/pitchdeck", x("Pitch deck", "পিচ ডেক")], ["/prompt", x("The prompt", "প্রম্পট")]]],
  ];
  const desks: [string, Txt, Txt][] = [
    ["/app", x("Newcomers", "নবাগত"), x("One board, one next step, in English or Bangla.", "এক বোর্ড, পরের এক ধাপ, বাংলা বা ইংরেজিতে।")],
    ["/admin?desk=attorney", x("Attorneys", "আইনজীবী"), x("Legal and paper requests, with deadlines and papers the person agreed to share.", "আইনি ও কাগজের অনুরোধ, ব্যক্তির অনুমতি দেওয়া তথ্যসহ।")],
    ["/admin?desk=nonprofit", x("Nonprofits", "সেবা সংস্থা"), x("Housing, English, benefits and people in danger first.", "বাসা, ইংরেজি, সুবিধা; বিপদে থাকা মানুষ সবার আগে।")],
    ["/admin?desk=recruiter", x("Recruiters", "নিয়োগকারী"), x("Skills and job requests. Immigration status stays hidden.", "দক্ষতা ও চাকরির অনুরোধ। অভিবাসন অবস্থা লুকানো থাকে।")],
  ];
  return (<>
    <section className="bg-sign"><div className={`${W} grid items-center gap-8 py-8 sm:py-14 lg:grid-cols-[1fr_1.12fr]`}>
      <div><h1 className="text-[clamp(2.3rem,6.2vw,4.1rem)]! font-extrabold!">{t("New country. A hundred things to do. Start with this one.", "নতুন দেশ। কত কাজ। শুরু করুন এটি দিয়ে।")}</h1>
        <p className="mt-4 max-w-lg text-lg sm:text-xl">{t("Onward puts law, work, housing, English and papers on one board, and shows the step that opens the most doors. A real person approves every booking.", "Onward আইন, চাকরি, বাসা, ইংরেজি ও কাগজপত্র এক বোর্ডে আনে, আর দেখায় কোন ধাপে সবচেয়ে বেশি দরজা খোলে। প্রতিটি বুকিং একজন মানুষ অনুমোদন করেন।")}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3"><LinkButton href="/app/ask?try=1" kind="dark" className="px-6! text-lg">{t("Try it in 60 seconds", "৬০ সেকেন্ডে দেখুন")}<Icon n="arrow" /></LinkButton><Link href="/demo-admin" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{t("I help newcomers", "আমি নবাগতদের সাহায্য করি")}</Link></div>
        <p className="mt-4">{t("No sign-up. Example data only.", "সাইন-আপ নেই। শুধু উদাহরণ তথ্য।")}</p></div>
      <div className="min-w-0"><MyBoardPreview /></div></div></section>

    <section className={`${W} py-12`}><h2>{t("Try it in 60 seconds", "৬০ সেকেন্ডে দেখুন")}</h2>
      <ol className="mt-5 grid gap-x-10 gap-y-5 md:grid-cols-3">{([[x("Press Find my options", "\"আমার বিকল্প খুঁজুন\" চাপুন"), x("An example request is already typed in for Nadia, a fictional nurse from Bangladesh.", "বাংলাদেশের কাল্পনিক নার্স নাদিয়ার অনুরোধ আগেই লেখা আছে।")], [x("Send the best match", "সেরা মিলটি পাঠান"), x("Open \"Why this?\" to see the reasons and the records used.", "\"কেন এটি?\" খুলে কারণ ও রেকর্ড দেখুন।")], [x("Approve it as the helper", "সহায়ক হয়ে অনুমোদন করুন"), x("Then look at Nadia's board and the activity log. Both have changed.", "এরপর নাদিয়ার বোর্ড ও লগ দেখুন। দুটিই বদলেছে।")]] as const).map(([a, b], i) => <li key={a.en} className="flex gap-4"><span className="sign text-5xl font-extrabold leading-none! text-terminal">{i + 1}</span><span><b className="text-lg">{t(a)}</b><br />{t(b)}</span></li>)}</ol>
      <LinkButton href="/app/ask?try=1" className="mt-6">{t("Start with the example", "উদাহরণ দিয়ে শুরু")}</LinkButton></section>

    <section className="bg-paper"><div className={`${W} grid gap-10 py-14 lg:grid-cols-[1.1fr_1fr]`}><div><h2 className="text-[clamp(1.7rem,4vw,2.6rem)]!">{t("The help exists. The order is missing.", "সাহায্য আছে। ক্রমটা নেই।")}</h2><p className="mt-4 max-w-prose text-lg">{t("A lawyer knows the permit. A landlord wants pay slips. An employer wants a diploma in English. Nobody tells you that the translation comes first, because it holds up the other three.", "আইনজীবী পারমিট বোঝেন। বাড়িওয়ালা বেতনের কাগজ চান। নিয়োগদাতা ইংরেজি ডিপ্লোমা চান। কেউ বলে না যে অনুবাদটাই আগে, কারণ বাকি তিনটি তাতেই আটকে।")}</p></div>
      <dl className="space-y-5">{([["58%", x("of immigrants in a US survey were not sure if using health, food or housing help hurts a green card.", "মার্কিন জরিপে এত অভিবাসী নিশ্চিত নন স্বাস্থ্য, খাদ্য বা বাসা সহায়তা নিলে গ্রিন কার্ডে ক্ষতি হয় কি না।"), "KFF / LA Times, 2023", "https://www.kff.org/racial-equity-and-health-policy/poll-finding/five-key-facts-about-immigrants-understanding-of-u-s-immigration-laws-including-public-charge/"], ["2.1 million", x("college-educated immigrants in the US had no job, or one that needs only a high school diploma.", "যুক্তরাষ্ট্রে এত উচ্চশিক্ষিত অভিবাসী বেকার, বা এমন কাজে যেখানে শুধু হাইস্কুল পাস লাগে।"), "Migration Policy Institute, 2022 figure", "https://www.migrationpolicy.org/article/credential-recognition-trends"], ["Tk 4.63 lakh", x("is the average a Bangladeshi migrant worker pays to be recruited.", "একজন বাংলাদেশি অভিবাসী কর্মী নিয়োগে গড়ে এত টাকা দেন।"), "BBS Labour Force Survey 2024, via Dhaka Tribune", "https://www.dhakatribune.com/bangladesh/427955/the-debt-trap-behind-bangladesh%E2%80%99s-migration-dream"]] as const).map(([n, d, src, u]) => <div key={n} className="grid gap-x-5 border-t-2 border-ink pt-3 sm:grid-cols-[11rem_1fr]"><dt className="sign text-4xl font-extrabold">{n}</dt><dd>{t(d)} <a className="block text-[0.95rem] underline underline-offset-2" href={u} target="_blank" rel="noreferrer">{src}</a></dd></div>)}</dl></div></section>

    <section className="on-dark bg-terminal text-white"><div className={`${W} py-14`}><h2>{t("One paper can open six doors", "এক কাগজে ছয় দরজা")}</h2><p className="mt-2 mb-6 max-w-prose text-[#dbe6e9]">{t("This map is drawn from the example board. The yellow line shows everything the next step opens. Finish a step and it moves.", "মানচিত্রটি উদাহরণ বোর্ড থেকে আঁকা। হলুদ রেখা দেখায় পরের ধাপ কী কী খোলে। ধাপ শেষ করলে রেখা সরে।")}</p><div className="hidden md:block"><RouteMap /></div><LinkButton href="/app" className="mt-6">{t("Open the board", "বোর্ড খুলুন")}<Icon n="arrow" /></LinkButton></div></section>

    <section className={`${W} py-14`}><h2>{t("Four people, one shared board", "চার পক্ষ, এক বোর্ড")}</h2><ul className="mt-4 divide-y-2 divide-line border-y-2 border-line">{desks.map(([h, a, b]) => <li key={h}><Link href={h} className="group grid items-center gap-x-6 py-4 sm:grid-cols-[14rem_1fr_2rem]"><span className="sign text-2xl font-bold group-hover:underline">{t(a)}</span><span>{t(b)}</span><Icon n="arrow" className="hidden size-6 sm:block" /></Link></li>)}</ul></section>

    <section className="bg-paper"><nav aria-label={t("All pages", "সব পাতা")} className={`${W} grid gap-8 py-12 sm:grid-cols-3`}>{dir.map(([g, l]) => <div key={g.en}><h2 className="border-b-4 border-sign pb-2">{t(g)}</h2>{l.map(([h, n]) => <Link key={h} href={h} className="flex min-h-12 items-center justify-between gap-2 border-b border-line font-medium hover:underline">{t(n)}<Icon n="arrow" /></Link>)}</div>)}</nav></section>
  </>);
}
