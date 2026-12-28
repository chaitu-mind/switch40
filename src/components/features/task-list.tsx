"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/field";
import { ConfirmButton } from "@/components/ui/misc";
import { today } from "@/domain/dates";
import type { ScheduledTask } from "@/domain/planner";
import { taskOverrideSchema } from "@/domain/schema";
import { remove } from "@/lib/store/actions";
import { update } from "@/lib/store/store";
import { cn } from "@/lib/utils";

export function patchTask(id: string, patch: Partial<{ done: boolean; completedOn: string; date: string; note: string }>) {
  update((d) => ({ ...d, tasks: { ...d.tasks, [id]: { ...taskOverrideSchema.parse(d.tasks[id] ?? {}), ...patch } } }));
}

export function TaskList({ tasks, detailed = false }: { tasks: ScheduledTask[]; detailed?: boolean }) {
  const [editing, setEditing] = useState("");
  return (
    <ul className="divide-y divide-line">
      {tasks.map((t) => (
        <li key={t.id} className="py-3 first:pt-0 last:pb-0">
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              className="mt-1 size-4 shrink-0 accent-[var(--color-primary)]"
              checked={t.done}
              aria-label={`Mark "${t.title}" complete`}
              onChange={(e) => patchTask(t.id, { done: e.target.checked, completedOn: e.target.checked ? today() : "" })}
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn("text-sm font-medium", t.done && "text-muted line-through")}>{t.title}</span>
                <Badge>{t.minutes} min</Badge>
                {t.date !== t.originalDate && <Badge tone="warn">moved from {t.originalDate}</Badge>}
              </div>
              {detailed && t.items.length > 0 && (
                <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                  {t.items.map((i, n) => (
                    <li key={n}>
                      <Link href={i.href} className="text-xs text-primary hover:underline">
                        {i.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {detailed && t.note && editing !== t.id && <p className="mt-1 text-xs whitespace-pre-wrap text-muted">{t.note}</p>}
              {editing === t.id && (
                <div className="mt-2 space-y-2">
                  <label className="flex items-center gap-2 text-xs text-muted">
                    Reschedule to
                    <Input type="date" className="w-auto" value={t.date} onChange={(e) => patchTask(t.id, { date: e.target.value })} />
                  </label>
                  <Textarea aria-label="Task note" placeholder="Note" value={t.note} onChange={(e) => patchTask(t.id, { note: e.target.value })} />
                  {t.phase === "Custom" && <ConfirmButton onConfirm={() => remove("customTasks", t.id)}>Delete task</ConfirmButton>}
                </div>
              )}
            </div>
            {detailed && (
              <Button size="sm" variant="ghost" aria-expanded={editing === t.id} onClick={() => setEditing(editing === t.id ? "" : t.id)}>
                {editing === t.id ? "Close" : "Edit"}
              </Button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
