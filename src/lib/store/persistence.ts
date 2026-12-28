import { z } from "zod";
import { appDataSchema, DATA_VERSION, emptyData, profileFileSchema, type AppData } from "@/domain/schema";

export const STORAGE_KEY = "switch40:data";
export const BACKUP_KEY = "switch40:backup";
export const CORRUPT_KEY = "switch40:corrupt";

export type KV = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export interface LoadResult {
  data: AppData;
  warning?: string;
  /** True when stored data must not be overwritten (written by a newer app). */
  readOnly?: boolean;
}

/**
 * Each entry upgrades data from version N to N+1. Version 0 is the unversioned
 * shape, which only lacked the version field.
 */
const MIGRATIONS: Record<number, (d: Record<string, unknown>) => Record<string, unknown>> = {
  0: (d) => ({ ...d, version: 1 }),
};

export function migrate(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Backup is not a JSON object");
  let d = raw as Record<string, unknown>;
  let v = typeof d.version === "number" ? d.version : 0;
  if (v > DATA_VERSION) throw new Error(`Data version ${v} is newer than this app supports (${DATA_VERSION})`);
  while (v < DATA_VERSION) {
    d = MIGRATIONS[v](d);
    v++;
  }
  return d;
}

export function describeError(e: unknown): string {
  if (e instanceof z.ZodError) {
    return e.issues
      .slice(0, 5)
      .map((i) => `${i.path.join(".") || "root"}: ${i.message}`)
      .join("; ");
  }
  return e instanceof Error ? e.message : String(e);
}

/** Keeps every entry that still validates, so one bad record cannot lose the rest. */
export function salvage(raw: unknown): { data: AppData; dropped: number } {
  const source = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const result = emptyData() as unknown as Record<string, unknown>;
  let dropped = 0;
  const valid = (key: string, value: unknown) =>
    appDataSchema.safeParse({ version: DATA_VERSION, [key]: value }).success;

  for (const key of Object.keys(appDataSchema.shape)) {
    if (key === "version" || !(key in source)) continue;
    const value = source[key];
    if (valid(key, value)) {
      result[key] = value;
    } else if (Array.isArray(value)) {
      const kept = value.filter((item) => valid(key, [item]));
      dropped += value.length - kept.length;
      result[key] = kept;
    } else if (value && typeof value === "object" && key !== "settings") {
      const kept = Object.entries(value).filter(([k, v]) => valid(key, { [k]: v }));
      dropped += Object.keys(value).length - kept.length;
      result[key] = Object.fromEntries(kept);
    } else {
      dropped += 1;
    }
  }
  return { data: appDataSchema.parse(result), dropped };
}

export function load(storage: KV): LoadResult {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw === null) {
    // Persist at once so the default start date does not move every day.
    const data = emptyData();
    save(storage, data);
    return { data };
  }
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    storage.setItem(CORRUPT_KEY, raw);
    return {
      data: emptyData(),
      warning: "Saved data could not be read. The original text is preserved: download it from Settings.",
    };
  }
  const version = (json as { version?: unknown })?.version;
  if (typeof version === "number" && version > DATA_VERSION) {
    return {
      data: emptyData(),
      readOnly: true,
      warning: "Your data was saved by a newer version of SWITCH40. Nothing will be overwritten. Update the app.",
    };
  }
  try {
    return { data: appDataSchema.parse(migrate(json)) };
  } catch (e) {
    storage.setItem(CORRUPT_KEY, raw);
    const { data, dropped } = salvage(json);
    return {
      data,
      warning: `Some saved data was invalid (${dropped} item(s) skipped: ${describeError(e)}). The original is preserved in Settings.`,
    };
  }
}

export function save(storage: KV, data: AppData): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function snapshot(storage: KV): void {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw !== null) storage.setItem(BACKUP_KEY, raw);
}

export type ImportResult =
  | { ok: true; kind: "backup"; data: AppData }
  | { ok: true; kind: "profile"; profile: z.infer<typeof profileFileSchema>["profile"] }
  | { ok: false; error: string };

export function parseImport(text: string): ImportResult {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: "The file is not valid JSON." };
  }
  if ((json as { kind?: unknown })?.kind === "switch40-profile") {
    const p = profileFileSchema.safeParse(json);
    return p.success ? { ok: true, kind: "profile", profile: p.data.profile } : { ok: false, error: describeError(p.error) };
  }
  // A backup must declare a version and at least one data section: an unrelated
  // JSON file must never replace real data with defaults.
  const obj = json as Record<string, unknown>;
  if (typeof obj?.version !== "number" || !("settings" in obj)) {
    return { ok: false, error: "This is not a SWITCH40 backup file." };
  }
  try {
    return { ok: true, kind: "backup", data: appDataSchema.parse(migrate(obj)) };
  } catch (e) {
    return { ok: false, error: describeError(e) };
  }
}

/** Adds records from `incoming` without changing anything already present. */
export function mergeData(current: AppData, incoming: AppData): AppData {
  const byId = <T extends { id: string }>(a: T[], b: T[]) => {
    const seen = new Set(a.map((x) => x.id));
    return [...a, ...b.filter((x) => !seen.has(x.id))];
  };
  return {
    ...current,
    topics: { ...incoming.topics, ...current.topics },
    problems: { ...incoming.problems, ...current.problems },
    designs: { ...incoming.designs, ...current.designs },
    tasks: { ...incoming.tasks, ...current.tasks },
    customTasks: byId(current.customTasks, incoming.customTasks),
    mocks: byId(current.mocks, incoming.mocks),
    applications: byId(current.applications, incoming.applications),
    offers: byId(current.offers, incoming.offers),
    notes: byId(current.notes, incoming.notes),
    stories: byId(current.stories, incoming.stories),
  };
}
