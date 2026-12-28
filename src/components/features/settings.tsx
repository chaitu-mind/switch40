"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/field";
import { ConfirmButton, PageHeader } from "@/components/ui/misc";
import { toCsv } from "@/domain/csv";
import { today } from "@/domain/dates";
import { emptyData, settingsSchema, type AppData, type Settings as S } from "@/domain/schema";
import { useData } from "@/lib/store/hooks";
import { BACKUP_KEY, CORRUPT_KEY, mergeData, parseImport } from "@/lib/store/persistence";
import { destructiveUpdate, update } from "@/lib/store/store";
import { download } from "@/lib/utils";

const FIELDS: [keyof S, string, "text" | "number" | "date"][] = [
  ["company", "Current company", "text"], ["designation", "Designation", "text"], ["responsibilities", "Responsibilities", "text"],
  ["previousCtc", "Previous CTC (LPA)", "number"], ["currentCtc", "Current CTC (LPA)", "number"],
  ["targetMin", "Minimum target (LPA)", "number"], ["targetPreferred", "Preferred target (LPA)", "number"], ["targetStretch", "Stretch target (LPA)", "number"],
  ["prepStart", "Preparation starts", "date"], ["applyStart", "Applications start", "date"],
  ["hoursIntensive", "Hours a day: intensive", "number"], ["hoursConsolidation", "Hours a day: consolidation", "number"], ["hoursMocks", "Hours a day: mocks", "number"],
];

export function Settings() {
  const data = useData();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState<AppData | null>(null);
  const [recovery, setRecovery] = useState({ backup: "", corrupt: "" });
  useEffect(() => setRecovery({ backup: localStorage.getItem(BACKUP_KEY) ?? "", corrupt: localStorage.getItem(CORRUPT_KEY) ?? "" }), [data]);

  const setField = (key: keyof S, value: string | number) => {
    const next = settingsSchema.safeParse({ ...data.settings, [key]: value });
    if (next.success) update((d) => ({ ...d, settings: next.data }));
  };

  async function read(file: File) {
    setPending(null);
    const r = parseImport(await file.text());
    if (!r.ok) return setMessage(`Import failed, nothing changed. ${r.error}`);
    if (r.kind === "profile") {
      update((d) => ({ ...d, settings: { ...d.settings, ...r.profile } }));
      return setMessage("Profile imported.");
    }
    setPending(r.data);
    setMessage("");
  }

  const apply = (next: (d: AppData) => AppData, done: string) => {
    destructiveUpdate(next);
    setPending(null);
    setMessage(done);
  };
  const count = (d: AppData) =>
    `${Object.keys(d.problems).length} problems, ${Object.keys(d.topics).length} topics, ${d.notes.length} notes, ${d.applications.length} applications, ${d.mocks.length} mocks`;

  const csv = {
    attempts: () => Object.entries(data.problems).flatMap(([problem, p]) => p.attempts.map((a) => ({ problem, ...a }))),
    topics: () => Object.entries(data.topics).map(([topic, t]) => ({ topic, status: t.status, revisionDate: t.revisionDate, notes: t.notes })),
    applications: () => data.applications, offers: () => data.offers, mocks: () => data.mocks, notes: () => data.notes,
  };

  return (
    <>
      <PageHeader title="Settings, Backup and Restore" description="Everything is stored in this browser only. Export a backup often." />
      {message && <p role="status" className="mb-3 rounded-lg border border-line bg-raised p-3 text-sm">{message}</p>}

      <Card className="mb-4">
        <CardTitle>Profile, targets and schedule</CardTitle>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FIELDS.map(([key, label, type]) => (
            <Field key={key} label={label}>{(id) => (
              <Input id={id} type={type} step="any" value={data.settings[key] as string | number}
                onChange={(e) => setField(key, type === "number" ? Number(e.target.value) : e.target.value)} />
            )}</Field>
          ))}
        </div>
      </Card>

      <Card className="mb-4 space-y-3">
        <CardTitle>Backup and restore</CardTitle>
        <Button variant="primary" onClick={() => download(`switch40-backup-${today()}.json`, JSON.stringify(data, null, 2), "application/json")}>Export JSON backup</Button>
        <label className="block text-xs text-muted">
          Import a backup or profile file
          <input type="file" accept="application/json,.json" className="mt-1 block text-sm"
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void read(f); }} />
        </label>
        {pending && (
          <div className="rounded-lg border border-warn/50 p-3 text-sm">
            <p>Backup contains {count(pending)}.</p>
            <p className="text-muted">You currently have {count(data)}.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button onClick={() => apply((d) => mergeData(d, pending), "Merged. Your existing records were kept.")}>Merge, keeping mine</Button>
              <ConfirmButton confirmLabel="Confirm replace" onConfirm={() => apply(() => pending, "Data replaced. The previous copy can be restored below.")}>Replace all data</ConfirmButton>
              <Button variant="ghost" onClick={() => setPending(null)}>Cancel</Button>
            </div>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {Object.entries(csv).map(([name, rows]) => (
            <Button key={name} size="sm" disabled={!rows().length} onClick={() => download(`switch40-${name}.csv`, toCsv(rows()), "text/csv")}>CSV: {name}</Button>
          ))}
        </div>
      </Card>

      <Card className="space-y-2">
        <CardTitle>Recovery and reset</CardTitle>
        {recovery.backup && (
          <ConfirmButton confirmLabel="Confirm restore" onConfirm={() => {
            const r = parseImport(recovery.backup);
            if (r.ok && r.kind === "backup") apply(() => r.data, "Restored the copy taken before your last destructive change.");
            else setMessage("The stored copy could not be read.");
          }}>Undo last delete, import or reset</ConfirmButton>
        )}
        {recovery.corrupt && <Button size="sm" onClick={() => download("switch40-unreadable.txt", recovery.corrupt, "text/plain")}>Download preserved unreadable data</Button>}
        <div><ConfirmButton confirmLabel="Yes, erase everything" onConfirm={() => apply(() => emptyData(), "All data erased. Use Undo above if that was a mistake.")}>Reset all data</ConfirmButton></div>
        <p className="text-xs text-muted">Undo keeps one step only.</p>
      </Card>
    </>
  );
}
