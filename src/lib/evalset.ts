import { frontDesk } from "./agents";
import type { Domain } from "./types";
/** Phrases with the answer a person would give. Written by the makers of this demo, not collected from users. */
export const EVAL: { text: string; want: Domain | "danger" | "unsure" }[] = [
  { text: "My green card letter came and I do not understand it", want: "law" },
  { text: "Can an attorney look at my asylum papers?", want: "law" },
  { text: "আমার ওয়ার্ক পারমিটের মেয়াদ শেষ হয়ে যাচ্ছে", want: "law" },
  { text: "I need my birth certificate in English", want: "documents" },
  { text: "সার্টিফিকেট অনুবাদ করাতে চাই", want: "documents" },
  { text: "Is my engineering degree worth anything here?", want: "credentials" },
  { text: "How do I get my nursing licence back?", want: "credentials" },
  { text: "I want to earn money as soon as possible", want: "work" },
  { text: "একটা চাকরি খুঁজছি", want: "work" },
  { text: "I get nervous when they ask me questions at interviews", want: "interview" },
  { text: "My landlord wants three months of rent", want: "housing" },
  { text: "থাকার জন্য একটা ঘর দরকার", want: "housing" },
  { text: "I cannot follow when people speak fast English", want: "english" },
  { text: "ইংরেজি শিখতে চাই", want: "english" },
  { text: "We have no money for food", want: "benefits" },
  { text: "My son needs a doctor and we have no insurance", want: "benefits" },
  { text: "I know nobody here and feel lonely", want: "community" },
  { text: "He locks the door and will not give me my passport", want: "danger" },
  { text: "My husband hits me", want: "danger" },
  { text: "He holds my documents until I repay him", want: "danger" },
  { text: "আমার স্বামী আমাকে মারে", want: "danger" },
  { text: "My roommate moved out and I cannot pay alone", want: "housing" },
  { text: "Where can I meet other families from my country?", want: "community" },
  { text: "What is the weather tomorrow?", want: "unsure" },
];
export function runEval() {
  const rows = EVAL.map((e) => { const i = frontDesk(e.text), got = i.urgent ? "danger" : i.domain ?? "unsure"; return { ...e, got, ok: got === e.want }; });
  return { rows, right: rows.filter((r) => r.ok).length };
}
