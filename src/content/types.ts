export type Priority = "P0" | "P1" | "P2";
export type Difficulty = "Easy" | "Medium" | "Hard";

export const TRACKS = [
  { id: "javascript", name: "JavaScript", area: "Core revision" },
  { id: "typescript", name: "TypeScript", area: "Core revision" },
  { id: "react", name: "React", area: "Core revision" },
  { id: "nextjs", name: "Next.js", area: "Core revision" },
  { id: "html-css", name: "HTML and CSS", area: "Core revision" },
  { id: "node", name: "Node.js and Express", area: "Backend" },
  { id: "data", name: "PostgreSQL and Redis", area: "Backend" },
  { id: "aws", name: "AWS and DevOps", area: "Cloud" },
  { id: "hld", name: "HLD Concepts", area: "System design" },
  { id: "lld", name: "LLD Concepts", area: "System design" },
  { id: "leadership", name: "Tech Lead and Behavioural", area: "Leadership" },
] as const;

export type TrackId = (typeof TRACKS)[number]["id"];

export interface Topic {
  id: string;
  track: TrackId;
  title: string;
  priority: Priority;
  difficulty: Difficulty;
  minutes: number;
  explanation: string;
  relevance: string;
  objectives: string[];
  questions: string[];
  exercise: string;
}

export interface Pattern {
  id: string;
  name: string;
  concept: string;
  whenToUse: string;
  signals: string[];
  recognition: string;
  template: string;
  mistakes: string[];
  complexity: string;
}

export interface TestCase {
  args: unknown[];
  expected: unknown;
}

export interface Problem {
  id: string;
  title: string;
  difficulty: Difficulty;
  priority: Priority;
  topic: string;
  secondary: string[];
  pattern: string;
  summary: string;
  constraints: string[];
  edgeCases: string[];
  approach: string;
  time: string;
  space: string;
  hints: [concept: string, structure: string, algorithm: string];
  mistakes: string[];
  related: string[];
  /** TypeScript reference solution; JavaScript is derived by stripping types. */
  solution: string;
  starter: string;
  entry: string;
  /** How test values are converted to and from the function's types. */
  judge: JudgeSpec;
  tests: TestCase[];
  url?: string;
  premium?: boolean;
}

export type Codec = "json" | "list" | "tree" | "lists" | "cycle" | "randomList" | "graph" | "treeNode";

export interface JudgeSpec {
  /** Codec per argument; missing entries are plain JSON. */
  args?: Codec[];
  output?: Codec | "nodeValue" | "cycleIndex";
  /** Compare the (mutated) argument at this index instead of the return value. */
  inPlace?: number;
  /** "set": outer order ignored. "deepSet": inner order ignored too. "prefix": first k items of arg 0. "float": tolerance. */
  compare?: "set" | "deepSet" | "prefix" | "float";
  /** The entry is a class and tests are [methodNames, argsList]. */
  design?: boolean;
  /** Special-case checks that accept several valid answers. */
  check?: "topoOrder" | "palindrome";
}

export interface DesignExercise {
  id: string;
  kind: "hld" | "lld";
  title: string;
  problem: string;
  experienceLink: string;
  sections: { title: string; points: string[]; code?: string }[];
  followUps: string[];
}
