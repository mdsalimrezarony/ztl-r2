export type Lang = "en" | "bn";
export type Txt = { en: string; bn: string };
export type Domain = "law" | "work" | "credentials" | "english" | "housing" | "benefits" | "documents" | "interview" | "community";
export type Desk = "attorney" | "nonprofit" | "recruiter";
export type Role = "newcomer" | "helper";
export type ShareKey = "status" | "papers" | "work" | "money";

export interface User { id: string; name: string; role: Role; desk?: Desk; from?: Txt; job?: Txt; lang: Lang; arrived?: string }
export type StepStatus = "done" | "booked" | "ready" | "waiting";
export interface Step { key: string; domain: Domain; title: Txt; why: Txt; days: number; deps: string[]; done: boolean; bookedBy?: string; due?: string }
export interface Case { id: string; userId: string; steps: Step[]; createdAt: string }

export interface KBRecord {
  id: string; kind: "service" | "rule"; domain: Domain; title: Txt; org: string; summary: Txt;
  cost: number; waitDays: number; langs: Lang[]; evening: boolean; online: boolean; steps: string[]; bring: Txt;
  source?: string; needsLicence?: boolean;
}
export type RequestStatus = "submitted" | "needs_info" | "approved" | "rejected" | "completed" | "withdrawn";
export interface Factor { label: Txt; points: number; max: number; note: Txt }
export interface Ranked { optionId: string; score: number; factors: Factor[]; prefNote?: Txt }
export type FlagLevel = "block" | "warn" | "info";
export interface Flag { level: FlagLevel; code: string; text: Txt; ruleId?: string; firstStep?: string }
export type Missing = "area" | "budget" | "when";
export interface Intake {
  text: string; domain: Domain | null; others: Domain[]; hits: number; stepKey?: string; budget: number | null; withinDays: number | null;
  evening: boolean; online: boolean; lang: Lang | null; missing: Missing[]; masked: number; urgent: boolean;
  /** Set when the order was changed because another need has to come first. */
  insteadOf?: Domain;
}
export interface TraceLine { agent: "front" | "records" | "route" | "safeguard"; note: Txt; ids: string[] }
export interface Recommendation { id: string; intake: Intake; ranked: Ranked[]; flags: Flag[]; trace: TraceLine[]; cites: string[]; confidence: number; at: string }
export interface HelpRequest {
  id: string; userId: string; text: string; domain: Domain; desk: Desk; stepKey?: string; optionId: string | null;
  rec: Recommendation; status: RequestStatus; urgent: boolean; createdAt: string; updatedAt: string; helperNote?: string; changed?: boolean; question?: string; answer?: string;
}
export interface Approval { id: string; requestId: string; helperId: string; decision: "approved" | "changed" | "rejected" | "asked" | "undone"; note: string; at: string }
export interface Notice { id: string; to: string; text: Txt; at: string; read: boolean; requestId?: string; href?: string }
export interface Prefs { on: boolean; evening: boolean; online: boolean; free: boolean; ownLang: boolean; past: { optionId: string; result: "chosen" | "rejected"; at: string }[] }
export interface AuditEvent { id: string; at: string; who: string; role: Role | "system"; action: string; target: string; why: string; before: string; after: string }
export interface Paper { id: string; userId: string; title: Txt; original: Lang | "other"; expires?: string; translation: "not_needed" | "missing" | "draft" | "certified" }
export interface Draft { id: string; userId: string; to: string; topic: string; body: string; status: "draft" | "sent"; at: string }
export interface CommunityPost { id: string; userId: string; area: Domain; text: Txt; replies: Txt[]; }
export type Sharing = Record<Desk, Record<ShareKey, boolean>>;
export interface State {
  v: 3; role: Role; desk: Desk; lang: Lang; userId: string; users: User[]; cases: Case[]; requests: HelpRequest[]; approvals: Approval[]; notices: Notice[];
  prefs: Record<string, Prefs>; audit: AuditEvent[]; papers: Paper[]; drafts: Draft[]; sharing: Record<string, Sharing>; seq: number;
}

/** The only status changes the store accepts. */
export const TRANSITIONS: Record<RequestStatus, RequestStatus[]> = {
  submitted: ["approved", "rejected", "needs_info", "withdrawn"],
  needs_info: ["submitted", "withdrawn"],
  approved: ["completed", "withdrawn", "submitted"],
  rejected: ["submitted"],
  completed: [],
  withdrawn: [],
};
