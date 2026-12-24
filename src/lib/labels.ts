import type { Desk, Domain, RequestStatus, ShareKey, StepStatus, Txt } from "./types";
const x = (en: string, bn: string): Txt => ({ en, bn });
export const DOMAINS: Record<Domain, Txt> = {
  law: x("Immigration law", "অভিবাসন আইন"), work: x("Jobs", "চাকরি"), credentials: x("Diplomas and licences", "ডিগ্রি ও লাইসেন্স"),
  english: x("English", "ইংরেজি শেখা"), housing: x("Housing", "বাসা"), benefits: x("Benefits", "সরকারি সুবিধা"),
  documents: x("Papers and translation", "কাগজপত্র ও অনুবাদ"), interview: x("Interview practice", "ইন্টারভিউ অনুশীলন"), community: x("People who help", "সহায়ক মানুষ"),
};
export const DESKS: Record<Desk, Txt> = { attorney: x("Attorney", "আইনজীবী"), nonprofit: x("Nonprofit", "সেবা সংস্থা"), recruiter: x("Recruiter", "নিয়োগকারী") };
export const DESK_OF: Record<Domain, Desk> = { law: "attorney", documents: "attorney", work: "recruiter", interview: "recruiter", credentials: "recruiter", english: "nonprofit", housing: "nonprofit", benefits: "nonprofit", community: "nonprofit" };
export const REQ: Record<RequestStatus, Txt> = {
  submitted: x("Waiting for a helper", "সহায়কের অপেক্ষায়"), needs_info: x("Helper has a question", "সহায়কের প্রশ্ন আছে"), approved: x("Approved and booked", "অনুমোদিত ও বুক করা"),
  rejected: x("Not approved", "অনুমোদিত নয়"), completed: x("Done", "সম্পন্ন"), withdrawn: x("You cancelled this", "আপনি বাতিল করেছেন"),
};
export const STEP: Record<StepStatus, Txt> = { done: x("Done", "সম্পন্ন"), booked: x("Booked", "বুক করা"), ready: x("Ready now", "এখনই করা যায়"), waiting: x("Waiting for", "অপেক্ষা করছে") };
export const SHARE: Record<ShareKey, Txt> = {
  status: x("Immigration status and legal steps", "অভিবাসন অবস্থা ও আইনি ধাপ"), papers: x("Papers and expiry dates", "কাগজপত্র ও মেয়াদ"),
  work: x("Job history and skills", "কাজের অভিজ্ঞতা ও দক্ষতা"), money: x("Housing and benefits", "বাসা ও সরকারি সুবিধা"),
};
export const SHARE_OF: Record<Domain, ShareKey> = { law: "status", documents: "papers", work: "work", credentials: "work", interview: "work", english: "work", community: "work", housing: "money", benefits: "money" };
export const AGENTS = {
  front: { name: x("Front Desk", "ফ্রন্ট ডেস্ক"), job: x("Reads your words", "আপনার কথা পড়ে") },
  records: { name: x("Records Room", "রেকর্ড রুম"), job: x("Finds matching services and rules", "মিলে যাওয়া সেবা ও নিয়ম খোঁজে") },
  route: { name: x("Route Planner", "রুট প্ল্যানার"), job: x("Ranks the options", "বিকল্পগুলো সাজায়") },
  safeguard: { name: x("Safeguard", "সেফগার্ড"), job: x("Checks for risk and missing facts", "ঝুঁকি ও বাদ পড়া তথ্য দেখে") },
} as const;
