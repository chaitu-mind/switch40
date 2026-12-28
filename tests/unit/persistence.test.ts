import { describe, expect, it } from "vitest";
import { emptyData } from "@/domain/schema";
import { BACKUP_KEY, CORRUPT_KEY, load, mergeData, parseImport, save, snapshot, STORAGE_KEY, type KV } from "@/lib/store/persistence";

function memory(initial: Record<string, string> = {}): KV & { map: Map<string, string> } {
  const map = new Map(Object.entries(initial));
  return { map, getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v), removeItem: (k) => void map.delete(k) };
}

const mock = { id: "m1", date: "2030-03-01", type: "DSA" as const, score: 7, company: "", questions: "", topics: "", strengths: "", weaknesses: "", feedback: "", actions: "", nextRevision: "" };

describe("persistence", () => {
  it("round-trips through storage", () => {
    const s = memory();
    const d = { ...emptyData(), mocks: [mock] };
    save(s, d);
    expect(load(s).data).toEqual(d);
  });

  it("preserves unreadable data instead of discarding it", () => {
    const s = memory({ [STORAGE_KEY]: "{not json" });
    expect(load(s).warning).toMatch(/preserved/);
    expect(s.map.get(CORRUPT_KEY)).toBe("{not json");
  });

  it("salvages valid records when one is invalid", () => {
    const raw = JSON.stringify({ version: 1, mocks: [mock, { id: "bad" }], settings: { currentCtc: 10 } });
    const s = memory({ [STORAGE_KEY]: raw });
    const r = load(s);
    expect(r.data.mocks).toHaveLength(1);
    expect(r.data.settings.currentCtc).toBe(10);
    expect(s.map.get(CORRUPT_KEY)).toBe(raw);
  });

  it("refuses to overwrite data from a newer version", () => {
    const s = memory({ [STORAGE_KEY]: '{"version":99}' });
    expect(load(s).readOnly).toBe(true);
    expect(s.map.get(STORAGE_KEY)).toBe('{"version":99}');
  });

  it("migrates unversioned data", () => {
    const s = memory({ [STORAGE_KEY]: JSON.stringify({ settings: {}, mocks: [mock] }) });
    expect(load(s).data.mocks).toHaveLength(1);
  });

  it("snapshots before destructive changes", () => {
    const s = memory({ [STORAGE_KEY]: "old" });
    snapshot(s);
    expect(s.map.get(BACKUP_KEY)).toBe("old");
  });

  it("rejects files that are not backups", () => {
    for (const text of ["nope", "[]", "{}", '{"name":"package"}', '{"version":1}', '{"version":99,"settings":{}}'])
      expect(parseImport(text).ok, text).toBe(false);
  });

  it("rejects script URLs in imported applications", () => {
    const bad = { ...emptyData(), applications: [{ id: "a", company: "c", position: "p", status: "Applied", jobUrl: "javascript:alert(1)" }] };
    expect(parseImport(JSON.stringify(bad)).ok).toBe(false);
  });

  it("reads a profile file", () => {
    const r = parseImport(JSON.stringify({ kind: "switch40-profile", version: 1, profile: { company: "X", designation: "Y", responsibilities: "Z", previousCtc: 1, currentCtc: 2 } }));
    expect(r.ok && r.kind).toBe("profile");
  });

  it("merge never replaces existing records", () => {
    const mine = { ...emptyData(), mocks: [mock] };
    const theirs = { ...emptyData(), mocks: [{ ...mock, score: 1 }, { ...mock, id: "m2" }] };
    const merged = mergeData(mine, theirs);
    expect(merged.mocks.map((m) => [m.id, m.score])).toEqual([["m1", 7], ["m2", 7]]);
  });
});
