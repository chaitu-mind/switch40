import { PROBLEMS, ROADMAP } from "@/content/dsa";
import { EXERCISES } from "@/content/design";
import { TOPICS } from "@/content/syllabus";
import type { TrackId } from "@/content/types";
import { addDays, diffDays, type ISODate } from "./dates";
import type { AppData, Settings } from "./schema";

export const ALLOCATION = [
  { id: "dsa", name: "DSA", percent: 35 },
  { id: "hld", name: "HLD", percent: 20 },
  { id: "lld", name: "LLD", percent: 10 },
  { id: "backend", name: "Backend and database", percent: 15 },
  { id: "aws", name: "AWS and DevOps", percent: 10 },
  { id: "leadership", name: "Leadership and behavioural", percent: 10 },
] as const;

/** Share of each intensive day reserved for quick JS/TS/React/Node recall. */
export const CORE_REVISION_SHARE = 0.1;

export type Phase = "Intensive" | "Consolidation" | "Mocks and readiness" | "Applications";

export interface PlanItem {
  label: string;
  href: string;
}

export interface PlanTask {
  id: string;
  date: ISODate;
  phase: Phase | "Custom";
  category: string;
  title: string;
  minutes: number;
  items: PlanItem[];
}

export function phaseOf(date: ISODate, s: Settings): Phase {
  if (date >= s.applyStart) return "Applications";
  if (date >= addDays(s.applyStart, -4)) return "Mocks and readiness";
  if (date <= addDays(s.prepStart, 7)) return "Intensive";
  return "Consolidation";
}

const byPriority = <T extends { priority: string }>(a: T, b: T) => a.priority.localeCompare(b.priority);

/** Hands out items in order, wrapping round for a second revision pass. */
function cursor<T>(items: T[]) {
  let i = 0;
  return (n: number) => Array.from({ length: Math.min(n, items.length) }, () => items[i++ % items.length]);
}

const topicItems = (tracks: TrackId[]) =>
  tracks
    .flatMap((t) => TOPICS.filter((x) => x.track === t))
    .sort(byPriority)
    .map((t) => ({ label: t.title, href: `/syllabus/${t.track}?topic=${t.id}`, minutes: t.minutes }));

const exerciseItems = (kind: "hld" | "lld") =>
  EXERCISES.filter((e) => e.kind === kind).map((e) => ({
    label: `${e.title} exercise`,
    href: `/system-design/${kind}/${e.id}`,
    minutes: 60,
  }));

/** Takes items until the block's time budget is used (always at least one). */
function fill(next: () => (PlanItem & { minutes: number }) | undefined, budget: number): PlanItem[] {
  const out: PlanItem[] = [];
  let used = 0;
  while (out.length < 8) {
    const item = next();
    if (!item) break;
    out.push({ label: item.label, href: item.href });
    used += item.minutes;
    if (used >= budget * 0.85) break;
  }
  return out;
}

export function generatePlan(s: Settings): PlanTask[] {
  const problems = [...PROBLEMS]
    .sort((a, b) => byPriority(a, b) || ROADMAP.indexOf(a.topic as never) - ROADMAP.indexOf(b.topic as never))
    .map((p) => ({
      label: p.title,
      href: `/dsa/${p.id}`,
      minutes: { Easy: 20, Medium: 30, Hard: 45 }[p.difficulty],
    }));

  const one = <T>(items: T[]) => {
    const c = cursor(items);
    return () => c(1)[0];
  };
  const queues = {
    dsa: one(problems),
    hld: one([...topicItems(["hld"]).slice(0, 8), ...exerciseItems("hld"), ...topicItems(["hld"]).slice(8)]),
    lld: one([...topicItems(["lld"]).slice(0, 6), ...exerciseItems("lld"), ...topicItems(["lld"]).slice(6)]),
    backend: one(topicItems(["node", "data"])),
    aws: one(topicItems(["aws"])),
    leadership: one(topicItems(["leadership"])),
    core: one(topicItems(["javascript", "react", "typescript", "nextjs", "html-css"])),
  };

  const tasks: PlanTask[] = [];
  const add = (date: ISODate, phase: Phase, category: string, title: string, minutes: number, items: PlanItem[] = []) =>
    tasks.push({ id: `${date}:${category}`, date, phase, category, title, minutes, items });

  const end = addDays(s.applyStart, 30);
  for (let date = s.prepStart; date <= end; date = addDays(date, 1)) {
    const phase = phaseOf(date, s);
    if (phase === "Applications") {
      const n = diffDays(s.applyStart, date);
      add(date, phase, "applications", "Send or follow up on job applications", 45, [
        { label: "Application tracker", href: "/applications" },
      ]);
      add(date, phase, "revision", "Targeted revision of weak areas", 60, [
        { label: "DSA revision queue", href: "/dsa/practice" },
        { label: "Notes due for revision", href: "/notes" },
      ]);
      if (n % 3 === 0)
        add(date, phase, "mock", "Mock interview and review", 60, [{ label: "Mock tracker", href: "/mocks" }]);
      continue;
    }

    const hours = phase === "Intensive" ? s.hoursIntensive : phase === "Consolidation" ? s.hoursConsolidation : s.hoursMocks;
    let minutes = hours * 60;
    if (phase === "Intensive") {
      const core = Math.round((minutes * CORE_REVISION_SHARE) / 5) * 5;
      minutes -= core;
      add(date, phase, "core", "Concise JS, TS, React and Next.js revision", core, fill(queues.core, core));
    }
    for (const { id, name, percent } of ALLOCATION) {
      const budget = Math.round((minutes * percent) / 100 / 5) * 5;
      const title =
        phase === "Intensive" ? name
        : phase === "Consolidation" ? `${name}: consolidate and practise`
        : id === "leadership" ? "Tech Lead mock, resume and project stories"
        : `${name} mock`;
      add(date, phase, id, title, budget, fill(queues[id], budget));
    }
    if (phase === "Consolidation" && diffDays(s.prepStart, date) % 2 === 0)
      add(date, phase, "mock", "Mock interview (extra)", 45, [{ label: "Mock tracker", href: "/mocks" }]);
    if (phase === "Mocks and readiness")
      add(date, phase, "readiness", "Application readiness: resume, profile, target list", 45, [
        { label: "Application tracker", href: "/applications" },
        { label: "Project stories", href: "/leadership" },
      ]);
  }
  return tasks;
}

export interface ScheduledTask extends PlanTask {
  done: boolean;
  completedOn: string;
  note: string;
  originalDate: ISODate;
}

/** Applies the user's completion, rescheduling and notes to the generated plan. */
export function scheduledTasks(data: AppData, plan = generatePlan(data.settings)): ScheduledTask[] {
  const custom: PlanTask[] = data.customTasks.map((t) => ({ ...t, phase: "Custom", items: [] }));
  return [...plan, ...custom]
    .map((t) => {
      const o = data.tasks[t.id];
      return {
        ...t,
        originalDate: t.date,
        date: o?.date || t.date,
        done: o?.done ?? false,
        completedOn: o?.completedOn ?? "",
        note: o?.note ?? "",
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}
