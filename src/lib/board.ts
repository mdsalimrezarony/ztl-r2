import type { Case, Step, StepStatus } from "./types";
export const DAY = 86400000;
export function statusOf(s: Step, all: Step[]): StepStatus {
  if (s.done) return "done";
  if (s.bookedBy) return "booked";
  return s.deps.every((d) => all.find((o) => o.key === d)?.done) ? "ready" : "waiting";
}
export const blockers = (s: Step, all: Step[]) => s.deps.map((d) => all.find((o) => o.key === d)).filter((o): o is Step => !!o && !o.done);
/** Every unfinished step that cannot start until this one is finished, directly or further down the line. */
export function unlocks(key: string, all: Step[]): Step[] {
  const seen = new Set<string>([key]);
  let grew = true;
  while (grew) { grew = false; for (const s of all) if (!seen.has(s.key) && !s.done && s.deps.some((d) => seen.has(d))) { seen.add(s.key); grew = true; } }
  return all.filter((s) => s.key !== key && seen.has(s.key));
}
/** The signature rule: of everything that can start today, pick what frees the most, then the nearest deadline. */
export function nextStep(c: Case | undefined): Step | undefined {
  if (!c) return undefined;
  return c.steps.filter((s) => statusOf(s, c.steps) === "ready").sort((a, b) =>
    unlocks(b.key, c.steps).length - unlocks(a.key, c.steps).length || (a.due ?? "9999").localeCompare(b.due ?? "9999") || a.days - b.days)[0];
}
/** Finish day for each step, counted from today. `slip` adds days to one step to show the knock-on effect. */
export function forecast(all: Step[], slip?: { key: string; days: number }): Record<string, number> {
  const memo: Record<string, number> = {};
  const f = (k: string, trail: string[]): number => {
    if (memo[k] !== undefined) return memo[k];
    const s = all.find((o) => o.key === k);
    if (!s || s.done || trail.includes(k)) return 0;
    const start = Math.max(0, ...s.deps.map((d) => f(d, [...trail, k])));
    return (memo[k] = start + s.days + (slip?.key === k ? slip.days : 0));
  };
  all.forEach((s) => f(s.key, []));
  return memo;
}
