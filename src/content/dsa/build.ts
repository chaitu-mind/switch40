import type { Difficulty, JudgeSpec, Priority, Problem } from "../types";

const list = (s: string) => (s ? s.split(" | ") : []);
const DIFF = { E: "Easy", M: "Medium", H: "Hard" } as const satisfies Record<string, Difficulty>;

/** Builds a blank version of the solution that keeps only the signatures. */
export function starterFrom(solution: string, entry: string, design = false): string {
  let lines = solution.split("\n");
  if (design) {
    lines = lines.slice(lines.findIndex((l) => l.startsWith(`class ${entry} `)));
    const methods = lines
      .filter((l) => /^ {2}(?!if\b|for\b|while\b|switch\b)(constructor|[a-zA-Z]+)\(.*\{/.test(l) && !/^ {2}private/.test(l))
      .map((l) => `${l.slice(0, l.indexOf("{", l.lastIndexOf(")")) + 1).replace(/private |readonly /g, "")}\n    // your code\n  }`);
    return `class ${entry} {\n${methods.join("\n\n")}\n}`;
  }
  const signature = lines.find((l) => l.startsWith(`function ${entry}(`) || l.startsWith(`function ${entry}<`));
  if (!signature) throw new Error(`No signature for ${entry}`);
  return `${signature}\n  // your code\n}`;
}

export function P(
  id: string,
  title: string,
  d: keyof typeof DIFF,
  priority: 0 | 1 | 2,
  topic: string,
  pattern: string,
  summary: string,
  constraints: string,
  edgeCases: string,
  hints: [string, string, string],
  approach: string,
  complexity: [string, string],
  mistakes: string,
  related: string,
  solution: string,
  tests: [unknown[], unknown][],
  extra: { judge?: JudgeSpec; secondary?: string } = {},
): Problem {
  const judge = extra.judge ?? {};
  const code = solution.trim();
  // The last top-level declaration is the public one; earlier ones are helpers.
  const decls = [...code.matchAll(judge.design ? /^class (\w+)/gm : /^function (\w+)/gm)];
  const entry = decls[decls.length - 1][1];
  return {
    id,
    title,
    difficulty: DIFF[d],
    priority: `P${priority}` as Priority,
    topic,
    secondary: list(extra.secondary ?? ""),
    pattern,
    summary,
    constraints: list(constraints),
    edgeCases: list(edgeCases),
    approach,
    time: complexity[0],
    space: complexity[1],
    hints,
    mistakes: list(mistakes),
    related: related ? related.split(" ") : [],
    solution: code,
    starter: starterFrom(code, entry, judge.design),
    entry,
    judge,
    tests: tests.map(([args, expected]) => ({ args, expected })),
  };
}
