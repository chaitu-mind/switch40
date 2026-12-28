"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/field";
import { EmptyState, Meter, PageHeader } from "@/components/ui/misc";
import { addDays, diffDays, formatDate } from "@/domain/dates";
import { uid } from "@/domain/ids";
import { ALLOCATION, generatePlan, phaseOf, scheduledTasks } from "@/domain/planner";
import { upsert } from "@/lib/store/actions";
import { useData, useToday } from "@/lib/store/hooks";
import { patchTask, TaskList } from "./task-list";

export function Planner() {
  const data = useData();
  const today = useToday();
  const s = data.settings;
  const plan = useMemo(() => generatePlan(s), [s]);
  const tasks = scheduledTasks(data, plan);
  const requested = useSearchParams().get("date");
  const [date, setDate] = useState(requested ?? (today < s.prepStart ? s.prepStart : today));
  const [title, setTitle] = useState("");
  const [minutes, setMinutes] = useState(30);
  const [category, setCategory] = useState<string>("dsa");

  const day = tasks.filter((t) => t.date === date);
  const unfinished = tasks.filter((t) => t.date < today && !t.done);
  const weekCount = Math.ceil((diffDays(s.prepStart, s.applyStart) + 1) / 7);
  const weeks = Array.from({ length: weekCount }, (_, i) => {
    const start = addDays(s.prepStart, i * 7);
    const end = addDays(start, 6);
    const inWeek = tasks.filter((t) => t.date >= start && t.date <= end);
    return { start, end, done: inWeek.filter((t) => t.done).length, total: inWeek.length };
  });

  return (
    <>
      <PageHeader
        title="Preparation Planner"
        description="Daily goals follow your split: DSA 35%, HLD 20%, LLD 10%, backend 15%, AWS 10%, leadership 10%."
      />

      <Card className="mb-4">
        <CardTitle>Weekly progress (tasks completed)</CardTitle>
        <div className="grid gap-3 sm:grid-cols-3">
          {weeks.map((w) => (
            <Meter key={w.start} label={`${formatDate(w.start)} to ${formatDate(w.end)}`} value={w.done} max={w.total} />
          ))}
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-end gap-2">
            <Button size="icon" aria-label="Previous day" onClick={() => setDate(addDays(date, -1))}>←</Button>
            <Field label="Day">{(id) => <Input id={id} type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />}</Field>
            <Button size="icon" aria-label="Next day" onClick={() => setDate(addDays(date, 1))}>→</Button>
          </div>
          <p className="text-sm text-muted">
            {date < s.prepStart ? "Before preparation" : `${phaseOf(date, s)} · ${Math.round((day.reduce((a, t) => a + t.minutes, 0) / 60) * 10) / 10} h planned`}
          </p>
        </div>

        {unfinished.length > 0 && date === today && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-warn/40 p-3 text-sm">
            <span>{unfinished.length} unfinished task(s) from earlier days.</span>
            <Button size="sm" onClick={() => unfinished.forEach((t) => patchTask(t.id, { date: today }))}>
              Move all to today
            </Button>
          </div>
        )}

        {day.length ? <TaskList tasks={day} detailed /> : <EmptyState title="No tasks on this day">Add your own below.</EmptyState>}

        <form
          className="mt-5 grid gap-2 border-t border-line pt-4 sm:grid-cols-[1fr_12rem_7rem_auto] sm:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            upsert("customTasks", { id: uid(), date, title: title.trim(), minutes, category });
            setTitle("");
          }}
        >
          <Field label="Add your own task">{(id) => <Input id={id} value={title} onChange={(e) => setTitle(e.target.value)} />}</Field>
          <Field label="Category">
            {(id) => <Select id={id} value={category} onChange={(e) => setCategory(e.target.value)} options={ALLOCATION.map((a) => ({ value: a.id, label: a.name }))} />}
          </Field>
          <Field label="Minutes">{(id) => <Input id={id} type="number" min={5} max={600} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} />}</Field>
          <Button type="submit" variant="primary">Add</Button>
        </form>
      </Card>
    </>
  );
}
