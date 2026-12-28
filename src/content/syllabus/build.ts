import type { Difficulty, Priority, Topic, TrackId } from "../types";

const DIFF = { E: "Easy", M: "Medium", H: "Hard" } as const satisfies Record<string, Difficulty>;

export type Row = [
  title: string,
  priority: 0 | 1 | 2,
  difficulty: keyof typeof DIFF,
  minutes: number,
  explanation: string,
  relevance: string,
  objectives: string,
  questions: string,
  exercise: string,
];

const slug = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const track = (id: TrackId, rows: Row[]): Topic[] =>
  rows.map(([title, priority, difficulty, minutes, explanation, relevance, objectives, questions, exercise]) => ({
    id: `${id}-${slug(title)}`,
    track: id,
    title,
    priority: `P${priority}` as Priority,
    difficulty: DIFF[difficulty],
    minutes,
    explanation,
    relevance,
    objectives: objectives.split(" | "),
    questions: questions.split(" | "),
    exercise,
  }));
