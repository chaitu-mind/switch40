import { addDays, type ISODate } from "./dates";
import type { ProblemStatus, TopicStatus } from "./schema";

const INTERVALS = [1, 1, 3, 7, 14, 30]; // indexed by confidence 1..5

/**
 * Spaced-repetition interval. Low confidence, hints, mistakes and unsolved
 * attempts all pull the next review closer.
 */
export function nextRevisionDate(
  from: ISODate,
  confidence: number,
  opts: { hintsUsed?: number; hasMistakes?: boolean; status?: ProblemStatus } = {},
): ISODate {
  let days = INTERVALS[Math.min(5, Math.max(1, Math.round(confidence)))];
  if ((opts.hintsUsed ?? 0) >= 2) days = Math.ceil(days / 2);
  if (opts.hasMistakes) days = Math.ceil(days * 0.7);
  if (opts.status === "Attempted" || opts.status === "In Progress" || opts.status === "Needs Revision") {
    days = Math.min(days, 2);
  }
  return addDays(from, days);
}

export function topicRevisionDate(from: ISODate, status: TopicStatus): ISODate | "" {
  if (status === "Not Started") return "";
  if (status === "Needs Revision") return addDays(from, 1);
  if (status === "In Progress") return addDays(from, 2);
  return addDays(from, 10);
}
