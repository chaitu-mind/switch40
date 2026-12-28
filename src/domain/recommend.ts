import { PROBLEMS, ROADMAP } from "@/content/dsa";
import type { Problem } from "@/content/types";
import { diffDays, type ISODate } from "./dates";
import type { AppData } from "./schema";
import { isSolved } from "./stats";

export interface Recommendation {
  problem: Problem;
  score: number;
  reasons: string[];
}

/** Rule-based and local: no network, no AI service. */
export function recommend(data: AppData, today: ISODate, limit = 8, problems: Problem[] = PROBLEMS): Recommendation[] {
  const byPattern = new Map<string, { solved: number; confidences: number[] }>();
  const struggling = new Set<string>();
  for (const p of problems) {
    const entry = byPattern.get(p.pattern) ?? { solved: 0, confidences: [] };
    byPattern.set(p.pattern, entry);
    const g = data.problems[p.id];
    if (!g) continue;
    if (isSolved(g)) entry.solved++;
    if (g.confidence > 0) {
      entry.confidences.push(g.confidence);
      if (g.confidence <= 2) p.related.forEach((r) => struggling.add(r));
    }
  }

  const out: Recommendation[] = [];
  for (const problem of problems) {
    const g = data.problems[problem.id];
    const reasons: string[] = [];
    let score = 0;
    const due = !!g?.revisionDate && g.revisionDate <= today;
    const unfinished = g && ["Attempted", "In Progress", "Needs Revision"].includes(g.status);

    if (due) {
      score += 100 + Math.min(30, diffDays(g!.revisionDate, today));
      reasons.push("Revision due");
    }
    if (unfinished) {
      score += 60;
      reasons.push(g.status === "Needs Revision" ? "Needs revision" : "Unfinished attempt");
    }
    if (!due && !unfinished && isSolved(g)) continue;

    score += { P0: 40, P1: 25, P2: 10 }[problem.priority];
    if (problem.priority === "P0") reasons.push("Core (P0)");

    const pattern = byPattern.get(problem.pattern)!;
    const avg = pattern.confidences.length
      ? pattern.confidences.reduce((a, b) => a + b, 0) / pattern.confidences.length
      : null;
    if (avg !== null && avg < 3) {
      score += 20;
      reasons.push("Weak pattern");
    }
    if (struggling.has(problem.id)) {
      score += 15;
      reasons.push("Related to a problem you found hard");
    }
    // Difficulty progression: build up within a pattern before Hard problems.
    if (problem.difficulty === "Hard" && pattern.solved < 2) score -= 25;
    else if (problem.difficulty === "Medium" && pattern.solved === 0) score -= 4;
    else if (problem.difficulty === "Easy" && pattern.solved === 0) score += 4;

    score -= ROADMAP.indexOf(problem.topic as (typeof ROADMAP)[number]) * 0.5;
    out.push({ problem, score, reasons });
  }
  return out.sort((a, b) => b.score - a.score || a.problem.title.localeCompare(b.problem.title)).slice(0, limit);
}

/** Deterministic shuffle so a "daily" set stays the same all day. */
export function seededShuffle<T>(items: T[], seed: string): T[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const next = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const PRACTICE_MODES = [
  { id: "daily", name: "Daily Challenge", minutes: 30, description: "One recommended problem, fixed for today." },
  { id: "topic", name: "Topic Practice", minutes: 0, description: "Work through one topic." },
  { id: "pattern", name: "Pattern Practice", minutes: 0, description: "Drill a single pattern." },
  { id: "weakness", name: "Weakness-Based", minutes: 0, description: "Your weakest and overdue areas." },
  { id: "random", name: "Random Mixed", minutes: 0, description: "Five problems across topics." },
  { id: "timed", name: "Timed Interview", minutes: 35, description: "One unseen Medium, pattern and hints hidden." },
  { id: "mock", name: "Mock Coding Round", minutes: 60, description: "Two problems against one clock." },
] as const;

export type PracticeMode = (typeof PRACTICE_MODES)[number]["id"];

export function buildSession(
  mode: PracticeMode,
  data: AppData,
  today: ISODate,
  seed: string,
  choice = "",
  problems: Problem[] = PROBLEMS,
): Problem[] {
  const unsolved = problems.filter((p) => !isSolved(data.problems[p.id]));
  const pool = unsolved.length ? unsolved : problems;
  const rank = { Easy: 0, Medium: 1, Hard: 2 };
  const ordered = (list: Problem[]) =>
    [...list].sort((a, b) => a.priority.localeCompare(b.priority) || rank[a.difficulty] - rank[b.difficulty]);

  switch (mode) {
    case "daily": {
      const top = recommend(data, today, 5, problems).map((r) => r.problem);
      return seededShuffle(top.length ? top : problems, today).slice(0, 1);
    }
    case "topic":
      return ordered(problems.filter((p) => p.topic === choice));
    case "pattern":
      return ordered(problems.filter((p) => p.pattern === choice));
    case "weakness": {
      const weak = recommend(data, today, problems.length, problems).filter((r) =>
        r.reasons.some((x) => x !== "Core (P0)"),
      );
      return weak.slice(0, 6).map((r) => r.problem);
    }
    case "random":
      return seededShuffle(pool, seed).slice(0, 5);
    case "timed":
      return seededShuffle(pool.filter((p) => p.difficulty === "Medium"), seed).slice(0, 1);
    case "mock": {
      const first = seededShuffle(pool.filter((p) => p.difficulty !== "Hard" && p.priority === "P0"), seed)[0];
      const second = seededShuffle(
        pool.filter((p) => p.difficulty !== "Easy" && p.topic !== first?.topic && p.id !== first?.id),
        seed + "2",
      )[0];
      return [first, second].filter(Boolean);
    }
  }
}
