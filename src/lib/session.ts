"use client";

import type { PracticeMode } from "@/domain/recommend";

/** The active practice session lives only in this tab. */
export interface Session {
  mode: PracticeMode;
  ids: string[];
  startedAt: number;
  minutes: number;
}

const KEY = "switch40:session";

export function readSession(): Session | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
}

export const writeSession = (s: Session | null) =>
  s ? sessionStorage.setItem(KEY, JSON.stringify(s)) : sessionStorage.removeItem(KEY);
