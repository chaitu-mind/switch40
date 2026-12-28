import { describe, expect, it } from "vitest";
import { PATTERNS } from "@/content/dsa/patterns";
import { PROBLEMS, PROBLEM_BY_ID, ROADMAP } from "@/content/dsa";
import { runTests } from "@/lib/judge/core";
import { stripTypes } from "@/lib/judge/transpile";

describe("problem bank", () => {
  it("has at least 100 unique problems with unique titles", () => {
    expect(PROBLEMS.length).toBeGreaterThanOrEqual(100);
    expect(PROBLEM_BY_ID.size).toBe(PROBLEMS.length);
    expect(new Set(PROBLEMS.map((p) => p.title)).size).toBe(PROBLEMS.length);
  });

  it("references only known problems, patterns and topics", () => {
    const patterns = new Set(PATTERNS.map((p) => p.id));
    for (const p of PROBLEMS) {
      expect(patterns.has(p.pattern), `${p.id} pattern ${p.pattern}`).toBe(true);
      expect(ROADMAP, p.id).toContain(p.topic);
      for (const r of p.related) expect(PROBLEM_BY_ID.has(r), `${p.id} -> ${r}`).toBe(true);
    }
  });

  it("gives every pattern at least one problem", () => {
    for (const pattern of PATTERNS) expect(PROBLEMS.some((p) => p.pattern === pattern.id), pattern.id).toBe(true);
  });

  it.each(PROBLEMS)("$id: TypeScript and derived JavaScript solutions pass", (p) => {
    const results = runTests(stripTypes(p.solution), p.entry, p.judge, p.tests);
    for (const r of results) {
      expect(r.error, JSON.stringify(r.args)).toBeUndefined();
      expect(r.pass, `args ${JSON.stringify(r.args)} got ${JSON.stringify(r.actual)}`).toBe(true);
    }
  });

  it.each(PROBLEMS)("$id: starter code compiles and reveals no solution", (p) => {
    expect(() => new Function(stripTypes(p.starter))).not.toThrow();
    expect(p.starter).toContain("// your code");
    expect(p.starter.length).toBeLessThan(p.solution.length + 80);
  });
});
