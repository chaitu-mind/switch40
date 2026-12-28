"use client";

import type { AppData } from "@/domain/schema";
import { today } from "@/domain/dates";
import { useStore } from "./store";

/** Only call inside <AppShell>, which renders pages after data has loaded. */
export function useData(): AppData {
  const state = useStore();
  if (!state) throw new Error("useData must be used inside AppShell");
  return state.data;
}

export const useToday = () => today();
