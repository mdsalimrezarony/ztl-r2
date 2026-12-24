"use client";
import { useApp } from "@/lib/store";
import { Icon, LinkButton } from "./ui";
import { MyBoardPreview } from "./Board";
export function DemoUser() {
  const { t, s } = useApp(); const u = s.users.find((q) => q.id === s.userId);
  return (<div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]"><div><h1>{t("You are Nadia now", "আপনি এখন নাদিয়া")}</h1><p className="mt-3 max-w-prose text-lg">{t("Nadia Rahman is a fictional nurse from Bangladesh. She arrived about two months ago, speaks Bangla best and mostly uses her phone. Her worry: one wrong paper could cost her the right to work.", "নাদিয়া রহমান বাংলাদেশের একজন কাল্পনিক নার্স। প্রায় দুই মাস আগে এসেছেন, বাংলায় স্বচ্ছন্দ, বেশি ব্যবহার করেন ফোন। ভয়: একটি ভুল কাগজে কাজের অধিকার যেতে পারে।")}</p>{!u && <p className="mt-3">{t("Nadia's data was deleted. Use Reset demo data at the bottom of the page.", "নাদিয়ার তথ্য মুছে ফেলা হয়েছে। পাতার নিচে ডেমো রিসেট করুন।")}</p>}<div className="mt-6 flex flex-wrap gap-3"><LinkButton href="/app" className="text-lg">{t("Open her board", "তাঁর বোর্ড খুলুন")}<Icon n="arrow" /></LinkButton><LinkButton href="/app/ask?try=1" kind="plain">{t("Ask for help as Nadia", "নাদিয়া হয়ে সাহায্য চান")}</LinkButton></div><p className="mt-5 text-mute">{t("This is a demo role, not a login.", "এটি ডেমো ভূমিকা, লগইন নয়।")}</p></div><MyBoardPreview /></div>);
}
export function DemoAdmin() {
  const { t, s } = useApp(); const n = s.requests.filter((r) => r.status === "submitted").length;
  return (<div className="max-w-3xl"><h1>{t("You are a helper now", "আপনি এখন সহায়ক")}</h1><p className="mt-3 text-lg">{t(`${n} requests wait for a decision. The simulated AI has ranked services for each one. You say yes, change it, ask, or say no.`, `${n}টি অনুরোধ সিদ্ধান্তের অপেক্ষায়। সিমুলেটেড এআই সেবা সাজিয়েছে। আপনি হ্যাঁ বলবেন, বদলাবেন, প্রশ্ন করবেন বা না বলবেন।`)}</p><LinkButton href="/admin" className="mt-6 text-lg">{t("Open the helper desk", "সহায়ক ডেস্ক খুলুন")}<Icon n="arrow" /></LinkButton>
    <h2 className="mt-10">{t("Or go to one desk", "অথবা একটি ডেস্কে যান")}</h2><div className="mt-3 flex flex-wrap gap-3"><LinkButton kind="plain" href="/admin?desk=attorney">{t("Grace, attorney", "গ্রেস, আইনজীবী")}</LinkButton><LinkButton kind="plain" href="/admin?desk=nonprofit">{t("Samuel, nonprofit", "স্যামুয়েল, সেবা সংস্থা")}</LinkButton><LinkButton kind="plain" href="/admin?desk=recruiter">{t("Priya, recruiter", "প্রিয়া, নিয়োগকারী")}</LinkButton></div><p className="mt-5 text-mute">{t("This is a demo role, not a login.", "এটি ডেমো ভূমিকা, লগইন নয়।")}</p></div>);
}
