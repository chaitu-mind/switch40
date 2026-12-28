import { describe, expect, it } from "vitest";
import { TOPICS } from "@/content/syllabus";
import { EXERCISES } from "@/content/design";
import { toCsv } from "@/domain/csv";
import { addDays, diffDays } from "@/domain/dates";
import { incomeTax, summariseOffer } from "@/domain/offers";
import { ALLOCATION, generatePlan, phaseOf, scheduledTasks } from "@/domain/planner";
import { buildSession, recommend } from "@/domain/recommend";
import { nextRevisionDate } from "@/domain/revision";
import { emptyData, emptyProblemProgress, offerSchema } from "@/domain/schema";
import { dsaStats, problemRevisionQueue } from "@/domain/stats";

const TODAY = "2030-03-01";
const solved = (over = {}) => ({ ...emptyProblemProgress(), status: "Solved Independently" as const, confidence: 4, ...over });

describe("content", () => {
  it("has unique topic ids with complete fields", () => {
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(TOPICS.length);
    for (const t of TOPICS) {
      for (const field of [t.explanation, t.relevance, t.exercise]) expect(field.length, t.id).toBeGreaterThan(5);
      expect(t.objectives.length * t.questions.length * t.minutes, t.id).toBeGreaterThan(0);
    }
  });

  it("has ten HLD and eight LLD exercises with every section filled", () => {
    expect(EXERCISES.filter((e) => e.kind === "hld")).toHaveLength(10);
    expect(EXERCISES.filter((e) => e.kind === "lld")).toHaveLength(8);
    for (const e of EXERCISES)
      for (const s of e.sections) expect(s.points.length > 0 || !!s.code, `${e.id} ${s.title}`).toBe(true);
  });
});

describe("dates and revision", () => {
  it("adds and compares days", () => {
    expect(addDays("2030-03-01", 7)).toBe("2030-03-08");
    expect(diffDays("2030-03-01", "2030-03-19")).toBe(18);
  });

  it("brings weak or hinted work back sooner", () => {
    expect(nextRevisionDate(TODAY, 1)).toBe("2030-03-02");
    expect(nextRevisionDate(TODAY, 5)).toBe(addDays(TODAY, 30));
    expect(nextRevisionDate(TODAY, 5, { hintsUsed: 3 })).toBe(addDays(TODAY, 15));
    expect(nextRevisionDate(TODAY, 5, { status: "Attempted" })).toBe(addDays(TODAY, 2));
  });
});

describe("stats and recommendations", () => {
  it("reports zero progress for a new user", () => {
    const s = dsaStats(emptyData(), TODAY);
    expect([s.solved, s.attempted, s.averageMinutes, s.averageConfidence, s.weakest.length]).toEqual([0, 0, null, null, 0]);
    expect(problemRevisionQueue(emptyData(), TODAY)).toEqual([]);
  });

  it("separates independent and hinted solves", () => {
    const d = emptyData();
    d.problems["two-sum"] = solved();
    d.problems["binary-search"] = solved({ status: "Solved With Hints" });
    const s = dsaStats(d, TODAY);
    expect([s.solved, s.independent, s.withHints]).toEqual([2, 1, 1]);
  });

  it("puts an overdue problem first and skips solved ones", () => {
    const d = emptyData();
    d.problems["two-sum"] = solved({ revisionDate: "2030-03-03" });
    d.problems["coin-change"] = solved({ status: "Needs Revision", confidence: 1, revisionDate: "2030-02-20" });
    const recs = recommend(d, TODAY, 200);
    expect(recs[0].problem.id).toBe("coin-change");
    expect(recs.some((r) => r.problem.id === "two-sum")).toBe(false);
  });

  it("keeps the daily challenge stable within a day", () => {
    const pick = () => buildSession("daily", emptyData(), TODAY, "anything")[0].id;
    expect(pick()).toBe(pick());
  });

  it("builds a two-problem mock round", () => {
    expect(buildSession("mock", emptyData(), TODAY, "seed")).toHaveLength(2);
  });
});

describe("planner", () => {
  const settings = { ...emptyData().settings, prepStart: "2030-03-01", applyStart: "2030-03-19" };
  const plan = generatePlan(settings);

  it("assigns phases to the agreed dates", () => {
    expect(phaseOf("2030-03-08", settings)).toBe("Intensive");
    expect(phaseOf("2030-03-09", settings)).toBe("Consolidation");
    expect(phaseOf("2030-03-15", settings)).toBe("Mocks and readiness");
    expect(phaseOf("2030-03-19", settings)).toBe("Applications");
  });

  it("follows the preparation allocation", () => {
    expect(ALLOCATION.reduce((s, a) => s + a.percent, 0)).toBe(100);
    const prep = plan.filter((t) => ALLOCATION.some((a) => a.id === t.category));
    const total = prep.reduce((s, t) => s + t.minutes, 0);
    for (const a of ALLOCATION) {
      const share = (prep.filter((t) => t.category === a.id).reduce((s, t) => s + t.minutes, 0) / total) * 100;
      expect(Math.abs(share - a.percent), a.id).toBeLessThan(2);
    }
  });

  it("has unique ids and linked items", () => {
    expect(new Set(plan.map((t) => t.id)).size).toBe(plan.length);
    expect(plan.filter((t) => t.date === TODAY).every((t) => t.items.length > 0)).toBe(true);
  });

  it("applies rescheduling without changing the task id", () => {
    const d = { ...emptyData(), settings };
    d.tasks[`${TODAY}:dsa`] = { done: false, completedOn: "", date: "2030-03-03", note: "moved" };
    const t = scheduledTasks(d, plan).find((x) => x.id === `${TODAY}:dsa`)!;
    expect([t.date, t.originalDate, t.note]).toEqual(["2030-03-03", TODAY, "moved"]);
  });
});

describe("offers", () => {
  it("applies the rebate and marginal relief", () => {
    expect(incomeTax(12.75)).toBe(0);
    expect(incomeTax(12.85)).toBeCloseTo(0.1 * 1.04, 5);
    expect(incomeTax(25.75)).toBeCloseTo((3.0 + 0.3) * 1.04, 5);
  });

  it("separates headline, expected and first-year pay", () => {
    const o = offerSchema.parse({ id: "1", company: "A", fixed: 40, variable: 5, variablePayoutPct: 80, equity: 3, joiningBonus: 2 });
    const s = summariseOffer(o, 25);
    expect([s.headlineCtc, s.annual, s.firstYear]).toEqual([48, 47, 49]);
    expect(s.monthlyTakeHome).toBeLessThan(s.monthlyGross);
    expect(s.hikePct).toBeCloseTo(88);
  });
});

describe("csv", () => {
  it("quotes and neutralises formulas", () => {
    expect(toCsv([{ a: 'x,"y"', b: "=1+1", c: -2 }])).toBe('a,b,c\r\n"x,""y""",\'=1+1,-2');
  });
});
