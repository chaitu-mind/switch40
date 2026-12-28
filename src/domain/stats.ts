import { ROADMAP, PROBLEMS } from "@/content/dsa";
import { PATTERNS } from "@/content/dsa/patterns";
import type { Problem, Topic } from "@/content/types";
import { addDays, diffDays, type ISODate } from "./dates";
import type { AppData, ProblemProgress, ProblemStatus } from "./schema";

const SOLVED: ProblemStatus[] = ["Solved Independently", "Solved With Hints", "Interview Ready"];

export const isSolved = (p?: ProblemProgress): boolean =>
  !!p &&
  (SOLVED.includes(p.status) ||
    (p.status === "Needs Revision" && p.attempts.some((a) => SOLVED.includes(a.status))));

const usedHints = (p: ProblemProgress) =>
  p.status === "Solved With Hints" ||
  (p.status === "Needs Revision" && [...p.attempts].reverse().find((a) => SOLVED.includes(a.status))?.status === "Solved With Hints");

export interface Ratio {
  label: string;
  solved: number;
  total: number;
}

function ratio(data: AppData, label: string, problems: Problem[]): Ratio {
  return { label, total: problems.length, solved: problems.filter((p) => isSolved(data.problems[p.id])).length };
}

const average = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export function dsaStats(data: AppData, today: ISODate, problems: Problem[] = PROBLEMS) {
  const progress = problems.map((p) => data.problems[p.id]);
  const solved = progress.filter(isSolved) as ProblemProgress[];
  const attempts = progress.flatMap((p) => p?.attempts ?? []);
  const attempted = progress.filter((p) => p && !isSolved(p) && p.status !== "Not Started").length;

  const week = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i - 6);
    const onDay = attempts.filter((a) => a.date === date);
    return { date, attempts: onDay.length, minutes: onDay.reduce((s, a) => s + a.minutes, 0) };
  });

  const topics = ROADMAP.map((topic) => {
    const inTopic = problems.filter((p) => p.topic === topic);
    const confidences = inTopic.map((p) => data.problems[p.id]?.confidence ?? 0).filter((c) => c > 0);
    return { ...ratio(data, topic, inTopic), confidence: average(confidences) };
  });

  const patterns = PATTERNS.map((pattern) => {
    const inPattern = problems.filter((p) => p.pattern === pattern.id);
    // Mastery counts solved problems weighted by confidence.
    const mastery = inPattern.reduce((sum, p) => {
      const g = data.problems[p.id];
      return sum + (isSolved(g) ? (g!.confidence || 3) / 5 : 0);
    }, 0);
    return {
      ...ratio(data, pattern.name, inPattern),
      id: pattern.id,
      mastery: inPattern.length ? Math.round((mastery / inPattern.length) * 100) : 0,
    };
  }).filter((p) => p.total > 0);

  return {
    total: problems.length,
    solved: solved.length,
    attempted,
    unsolved: problems.length - solved.length,
    independent: solved.filter((p) => !usedHints(p)).length,
    withHints: solved.filter(usedHints).length,
    needsRevision: progress.filter((p) => p?.status === "Needs Revision").length,
    difficulty: (["Easy", "Medium", "Hard"] as const).map((d) => ratio(data, d, problems.filter((p) => p.difficulty === d))),
    priority: (["P0", "P1", "P2"] as const).map((x) => ratio(data, x, problems.filter((p) => p.priority === x))),
    topics,
    patterns,
    week,
    activeDays: week.filter((d) => d.attempts > 0).length,
    averageMinutes: average(attempts.map((a) => a.minutes).filter((m) => m > 0)),
    averageConfidence: average(progress.map((p) => p?.confidence ?? 0).filter((c) => c > 0)),
    weakest: topics
      .filter((t) => t.confidence !== null)
      .sort((a, b) => a.confidence! - b.confidence! || a.solved / a.total - b.solved / b.total)
      .slice(0, 3),
  };
}

export function problemRevisionQueue(data: AppData, today: ISODate, problems: Problem[] = PROBLEMS) {
  return problems
    .flatMap((problem) => {
      const g = data.problems[problem.id];
      if (!g || g.status === "Not Started") return [];
      const due = g.revisionDate !== "" && g.revisionDate <= today;
      const weak = g.confidence > 0 && g.confidence <= 2;
      const flagged = g.status === "Needs Revision";
      if (!due && !weak && !flagged) return [];
      const last = g.attempts.at(-1);
      const reasons = [
        due && (g.revisionDate === today ? "due today" : `overdue ${diffDays(g.revisionDate, today)}d`),
        weak && `confidence ${g.confidence}/5`,
        flagged && "marked for revision",
        last?.mistakes && "had mistakes",
      ].filter(Boolean) as string[];
      const score = (due ? 100 + diffDays(g.revisionDate, today) : 0) + (5 - g.confidence) * 10 + (last?.mistakes ? 5 : 0);
      return [{ problem, reasons, score }];
    })
    .sort((a, b) => b.score - a.score);
}

export function topicReadiness(data: AppData, topics: Topic[]) {
  const count = (s: string) => topics.filter((t) => (data.topics[t.id]?.status ?? "Not Started") === s).length;
  const ready = count("Interview Ready");
  return {
    total: topics.length,
    ready,
    inProgress: count("In Progress"),
    needsRevision: count("Needs Revision"),
    percent: topics.length ? Math.round((ready / topics.length) * 100) : 0,
  };
}
