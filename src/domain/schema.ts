import { z } from "zod";
import { addDays, today } from "./dates";

export const DATA_VERSION = 1;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD");
const optDate = z.union([isoDate, z.literal("")]).default("");
const text = z.string().default("");
const money = z.number().min(0).max(100_000).default(0);
const httpUrl = z
  .string()
  .default("")
  .refine((v) => v === "" || /^https?:\/\//i.test(v), "Only http(s) links are allowed");

export const TOPIC_STATUSES = ["Not Started", "In Progress", "Needs Revision", "Interview Ready"] as const;
export const PROBLEM_STATUSES = [
  "Not Started",
  "Attempted",
  "In Progress",
  "Solved Independently",
  "Solved With Hints",
  "Needs Revision",
  "Interview Ready",
] as const;
export const APPLICATION_STATUSES = [
  "Wishlist",
  "Applied",
  "Recruiter Screening",
  "Assessment",
  "Technical R1",
  "Technical R2",
  "System Design",
  "Managerial",
  "HR",
  "Offer",
  "Rejected",
  "Withdrawn",
] as const;
export const MOCK_TYPES = ["DSA", "HLD", "LLD", "Full Stack", "Tech Lead", "Behavioural", "Other"] as const;
export const NOTE_KINDS = ["Topic", "DSA", "System Design", "Interview Question", "Mistake", "General"] as const;
export const WORK_MODES = ["Remote", "Hybrid", "Onsite"] as const;
export const LANGUAGES = ["javascript", "typescript"] as const;

export type TopicStatus = (typeof TOPIC_STATUSES)[number];
export type ProblemStatus = (typeof PROBLEM_STATUSES)[number];
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];
export type Language = (typeof LANGUAGES)[number];

const historyEntry = z.object({ date: isoDate, action: z.string() });

export const topicProgressSchema = z.object({
  status: z.enum(TOPIC_STATUSES).default("Not Started"),
  notes: text,
  revisionDate: optDate,
  bookmarked: z.boolean().default(false),
  history: z.array(historyEntry).default([]),
});

export const attemptSchema = z.object({
  id: z.string(),
  date: isoDate,
  minutes: z.number().min(0).max(1000),
  hintsUsed: z.number().int().min(0).max(5).default(0),
  status: z.enum(PROBLEM_STATUSES),
  confidence: z.number().int().min(1).max(5),
  mistakes: text,
  approach: text,
  complexity: text,
  nextRevision: optDate,
  language: z.enum(LANGUAGES).default("typescript"),
  testsPassed: z.number().int().min(0).optional(),
  testsTotal: z.number().int().min(0).optional(),
  mode: text,
});

export const problemProgressSchema = z.object({
  status: z.enum(PROBLEM_STATUSES).default("Not Started"),
  confidence: z.number().int().min(0).max(5).default(0),
  revisionDate: optDate,
  notes: text,
  bookmarked: z.boolean().default(false),
  code: z.object({ javascript: z.string().optional(), typescript: z.string().optional() }).default({}),
  customInput: text,
  attempts: z.array(attemptSchema).default([]),
});

export const diagramSchema = z.object({
  nodes: z
    .array(z.object({ id: z.string(), label: z.string(), kind: z.string(), x: z.number(), y: z.number() }))
    .default([]),
  edges: z.array(z.object({ id: z.string(), from: z.string(), to: z.string(), label: text })).default([]),
});

export const designProgressSchema = z.object({
  status: z.enum(TOPIC_STATUSES).default("Not Started"),
  notes: text,
  answers: z.record(z.string(), z.string()).default({}),
  diagram: diagramSchema.default({ nodes: [], edges: [] }),
  history: z.array(historyEntry).default([]),
  revisionDate: optDate,
});

export const taskOverrideSchema = z.object({
  done: z.boolean().default(false),
  completedOn: optDate,
  date: optDate,
  note: text,
});

export const customTaskSchema = z.object({
  id: z.string(),
  date: isoDate,
  title: z.string().min(1),
  minutes: z.number().min(0).max(1440),
  category: z.string(),
});

export const mockSchema = z.object({
  id: z.string(),
  date: isoDate,
  type: z.enum(MOCK_TYPES),
  company: text,
  questions: text,
  topics: text,
  score: z.number().min(0).max(10),
  strengths: text,
  weaknesses: text,
  feedback: text,
  actions: text,
  nextRevision: optDate,
});

export const applicationSchema = z.object({
  id: z.string(),
  company: z.string().min(1, "Company is required"),
  position: z.string().min(1, "Position is required"),
  status: z.enum(APPLICATION_STATUSES),
  jobDescription: text,
  jobUrl: httpUrl,
  recruiter: text,
  applicationDate: optDate,
  currentCtc: money,
  expectedCtc: money,
  offeredCtc: money,
  fixed: money,
  variable: money,
  equity: money,
  joiningBonus: money,
  interviewStage: text,
  feedback: text,
  followUpDate: optDate,
  notes: text,
  updatedOn: optDate,
});

export const offerSchema = z.object({
  id: z.string(),
  company: z.string().min(1, "Company is required"),
  role: text,
  location: text,
  workMode: z.enum(WORK_MODES).default("Hybrid"),
  fixed: money,
  variable: money,
  variablePayoutPct: z.number().min(0).max(200).default(100),
  equity: money,
  joiningBonus: money,
  basicPct: z.number().min(0).max(100).default(40),
  growth: z.number().int().min(1).max(5).default(3),
  growthNotes: text,
});

export const noteSchema = z.object({
  id: z.string(),
  kind: z.enum(NOTE_KINDS),
  title: z.string().min(1, "Title is required"),
  body: text,
  tags: z.array(z.string()).default([]),
  bookmarked: z.boolean().default(false),
  /** e.g. "topic:js-closures", "problem:two-sum", "design:hld-url-shortener" */
  ref: text,
  revisionDate: optDate,
  createdOn: isoDate,
  updatedOn: isoDate,
});

export const storySchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Title is required"),
  category: z.string(),
  situation: text,
  task: text,
  action: text,
  result: text,
  metrics: text,
});

export const settingsSchema = z.object({
  company: text,
  designation: text,
  responsibilities: text,
  previousCtc: money,
  currentCtc: money,
  targetMin: money,
  targetPreferred: money,
  targetStretch: money,
  prepStart: isoDate.default(() => today()),
  applyStart: isoDate.default(() => addDays(today(), 18)),
  hoursIntensive: z.number().min(1).max(14).default(6),
  hoursConsolidation: z.number().min(1).max(14).default(4),
  hoursMocks: z.number().min(1).max(14).default(3),
  language: z.enum(LANGUAGES).default("typescript"),
});

export const appDataSchema = z.object({
  version: z.literal(DATA_VERSION),
  updatedAt: z.string().default(""),
  settings: settingsSchema.default(() => settingsSchema.parse({})),
  topics: z.record(z.string(), topicProgressSchema).default({}),
  problems: z.record(z.string(), problemProgressSchema).default({}),
  designs: z.record(z.string(), designProgressSchema).default({}),
  tasks: z.record(z.string(), taskOverrideSchema).default({}),
  customTasks: z.array(customTaskSchema).default([]),
  mocks: z.array(mockSchema).default([]),
  applications: z.array(applicationSchema).default([]),
  offers: z.array(offerSchema).default([]),
  notes: z.array(noteSchema).default([]),
  stories: z.array(storySchema).default([]),
});

export const profileFileSchema = z.object({
  kind: z.literal("switch40-profile"),
  version: z.literal(1),
  profile: z.object({
    company: z.string(),
    designation: z.string(),
    responsibilities: z.string(),
    previousCtc: z.number().min(0),
    currentCtc: z.number().min(0),
    targetMin: z.number().min(0).optional(),
    targetPreferred: z.number().min(0).optional(),
    targetStretch: z.number().min(0).optional(),
    prepStart: isoDate.optional(),
    applyStart: isoDate.optional(),
  }),
});

export type AppData = z.infer<typeof appDataSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type TopicProgress = z.infer<typeof topicProgressSchema>;
export type ProblemProgress = z.infer<typeof problemProgressSchema>;
export type DesignProgress = z.infer<typeof designProgressSchema>;
export type Diagram = z.infer<typeof diagramSchema>;
export type Attempt = z.infer<typeof attemptSchema>;
export type Mock = z.infer<typeof mockSchema>;
export type Application = z.infer<typeof applicationSchema>;
export type Offer = z.infer<typeof offerSchema>;
export type Note = z.infer<typeof noteSchema>;
export type Story = z.infer<typeof storySchema>;
export type CustomTask = z.infer<typeof customTaskSchema>;

export const emptyData = (): AppData => appDataSchema.parse({ version: DATA_VERSION });
export const emptyTopicProgress = (): TopicProgress => topicProgressSchema.parse({});
export const emptyProblemProgress = (): ProblemProgress => problemProgressSchema.parse({});
export const emptyDesignProgress = (): DesignProgress => designProgressSchema.parse({});
