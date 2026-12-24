import { statusOf } from "./board";
import type { Case, State, Txt } from "./types";
const x = (en: string, bn: string): Txt => ({ en, bn });
/** Fictional openings at fictional employers. `needs` are board steps, so a match never uses home country or immigration status. */
export const JOBS: { id: string; title: Txt; org: string; pay: string; fields: string[]; needs: string[]; helps: string[] }[] = [
  { id: "JOB-1", title: x("Care assistant", "কেয়ার সহকারী"), org: "Lantern Care Homes (fictional)", pay: "$19/h", fields: ["Nurse", "Pharmacist"], needs: ["interview"], helps: ["diploma", "english"] },
  { id: "JOB-2", title: x("Electrician's helper", "ইলেকট্রিশিয়ানের সহকারী"), org: "Brightline Electric (fictional)", pay: "$24/h", fields: ["Electrician", "Civil engineer"], needs: ["diploma"], helps: ["interview", "english"] },
  { id: "JOB-3", title: x("Classroom assistant, two languages", "দ্বিভাষিক শ্রেণি সহকারী"), org: "Bay Street School (fictional)", pay: "$21/h", fields: ["Teacher"], needs: ["english"], helps: ["interview", "eval"] },
  { id: "JOB-4", title: x("Junior site engineer", "জুনিয়র সাইট ইঞ্জিনিয়ার"), org: "Harborworks (fictional)", pay: "$33/h", fields: ["Civil engineer"], needs: ["eval", "english"], helps: ["diploma", "interview"] },
  { id: "JOB-5", title: x("Accounts clerk", "হিসাব সহকারী"), org: "Quay Books (fictional)", pay: "$23/h", fields: ["Accountant"], needs: ["diploma"], helps: ["english", "interview"] },
];
export interface Match { userId: string; code: string; score: number; have: Txt[]; lack: Txt[]; field: boolean }
export function matchJob(s: State, jobId: string): Match[] {
  const j = JOBS.find((q) => q.id === jobId); if (!j) return [];
  return s.users.filter((u) => u.role === "newcomer" && s.sharing[u.id]?.recruiter.work).map((u): Match => {
    const c = s.cases.find((q) => q.userId === u.id) as Case, st = (k: string) => c.steps.find((q) => q.key === k)!, field = j.fields.includes(u.job!.en), all = [...j.needs, ...j.helps];
    const val = (k: string) => { const v = statusOf(st(k), c.steps); return v === "done" ? 1 : v === "booked" ? 0.5 : 0; };
    const score = Math.round((field ? 50 : 0) + 30 * (j.needs.reduce((a, k) => a + val(k), 0) / j.needs.length) + 20 * (j.helps.reduce((a, k) => a + val(k), 0) / j.helps.length));
    return { userId: u.id, code: "C-" + u.id.slice(2), score, field, have: all.filter((k) => val(k) === 1).map((k) => st(k).title), lack: all.filter((k) => val(k) < 1).map((k) => st(k).title) };
  }).sort((a, b) => b.score - a.score || a.code.localeCompare(b.code));
}
