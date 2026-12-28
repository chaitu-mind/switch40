"use client";

import { useSyncExternalStore } from "react";
import type { AppData } from "@/domain/schema";
import { load, save, snapshot, STORAGE_KEY, type LoadResult } from "./persistence";

export interface StoreState extends LoadResult {
  saveError?: string;
}

let state: StoreState | null = null;
const listeners = new Set<() => void>();

function emit(next: StoreState) {
  state = next;
  listeners.forEach((l) => l());
}

function getSnapshot(): StoreState | null {
  if (state === null && typeof window !== "undefined") {
    try {
      state = load(window.localStorage);
    } catch {
      // Storage blocked (private mode, disabled cookies): run in memory and say so.
      state = {
        ...load({ getItem: () => null, setItem: () => {}, removeItem: () => {} }),
        saveError: "Browser storage is unavailable. Changes will be lost on refresh.",
      };
    }
  }
  return state;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) emit(load(window.localStorage));
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Returns null during server render and the first hydration pass. */
export const useStore = () => useSyncExternalStore(subscribe, getSnapshot, () => null);

export function update(recipe: (data: AppData) => AppData): void {
  const current = getSnapshot();
  if (!current || current.readOnly) return;
  const data = { ...recipe(current.data), updatedAt: new Date().toISOString() };
  let saveError: string | undefined;
  try {
    save(window.localStorage, data);
  } catch {
    saveError = "Could not save: browser storage is full or blocked. Export a backup now.";
  }
  emit({ ...current, data, saveError });
}

/** Keeps a restorable copy before anything destructive (import, reset). */
export function destructiveUpdate(recipe: (data: AppData) => AppData): void {
  snapshot(window.localStorage);
  update(recipe);
}

export function dismissWarning(): void {
  if (state) emit({ ...state, warning: undefined });
}
