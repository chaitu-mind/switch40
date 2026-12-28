"use client";

import { today } from "@/domain/dates";
import { nextRevisionDate, topicRevisionDate } from "@/domain/revision";
import {
  emptyDesignProgress,
  emptyProblemProgress,
  emptyTopicProgress,
  type AppData,
  type Attempt,
  type DesignProgress,
  type ProblemProgress,
  type TopicProgress,
  type TopicStatus,
} from "@/domain/schema";
import { uid } from "@/domain/ids";
import { destructiveUpdate, update } from "./store";

export function patchTopic(id: string, patch: Partial<TopicProgress>) {
  update((d) => ({ ...d, topics: { ...d.topics, [id]: { ...(d.topics[id] ?? emptyTopicProgress()), ...patch } } }));
}

export function setTopicStatus(data: AppData, id: string, status: TopicStatus) {
  const prev = data.topics[id] ?? emptyTopicProgress();
  patchTopic(id, {
    status,
    revisionDate: topicRevisionDate(today(), status),
    history: [...prev.history, { date: today(), action: status }],
  });
}

export function markTopicRevised(data: AppData, id: string) {
  const prev = data.topics[id] ?? emptyTopicProgress();
  patchTopic(id, {
    revisionDate: topicRevisionDate(today(), prev.status === "Not Started" ? "In Progress" : prev.status),
    history: [...prev.history, { date: today(), action: "Revised" }],
  });
}

export function patchProblem(id: string, patch: Partial<ProblemProgress>) {
  update((d) => ({ ...d, problems: { ...d.problems, [id]: { ...(d.problems[id] ?? emptyProblemProgress()), ...patch } } }));
}

export function recordAttempt(problemId: string, attempt: Omit<Attempt, "id" | "nextRevision"> & { nextRevision?: string }) {
  const next =
    attempt.nextRevision ||
    nextRevisionDate(attempt.date, attempt.confidence, {
      hintsUsed: attempt.hintsUsed,
      hasMistakes: !!attempt.mistakes.trim(),
      status: attempt.status,
    });
  update((d) => {
    const prev = d.problems[problemId] ?? emptyProblemProgress();
    return {
      ...d,
      problems: {
        ...d.problems,
        [problemId]: {
          ...prev,
          status: attempt.status,
          confidence: attempt.confidence,
          revisionDate: next,
          attempts: [...prev.attempts, { ...attempt, id: uid(), nextRevision: next }],
        },
      },
    };
  });
}

export function patchDesign(id: string, patch: Partial<DesignProgress>) {
  update((d) => ({ ...d, designs: { ...d.designs, [id]: { ...(d.designs[id] ?? emptyDesignProgress()), ...patch } } }));
}

type Collection = "mocks" | "applications" | "offers" | "notes" | "stories" | "customTasks";

export function upsert<K extends Collection>(key: K, item: AppData[K][number]) {
  update((d) => {
    const list = d[key] as { id: string }[];
    const exists = list.some((x) => x.id === item.id);
    return { ...d, [key]: exists ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list] };
  });
}

export function remove(key: Collection, id: string) {
  destructiveUpdate((d) => ({ ...d, [key]: (d[key] as { id: string }[]).filter((x) => x.id !== id) }));
}
