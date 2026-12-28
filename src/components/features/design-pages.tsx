"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, toneFor } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import { Field, Select, Textarea } from "@/components/ui/field";
import { Bullets, PageHeader, Tabs } from "@/components/ui/misc";
import { EXERCISE_BY_ID, EXERCISES } from "@/content/design";
import { TOPICS } from "@/content/syllabus";
import { formatDate, today } from "@/domain/dates";
import { topicRevisionDate } from "@/domain/revision";
import { emptyDesignProgress, TOPIC_STATUSES, type TopicStatus } from "@/domain/schema";
import { patchDesign } from "@/lib/store/actions";
import { useData } from "@/lib/store/hooks";
import { DiagramEditor } from "./diagram";
import { TopicList } from "./topic-list";

export function DesignHub({ kind }: { kind: "hld" | "lld" }) {
  const data = useData();
  const [tab, setTab] = useState<"exercises" | "concepts">("exercises");
  return (
    <>
      <PageHeader title={`System Design: ${kind.toUpperCase()}`} description="Answer each exercise yourself first, then compare with the reference." />
      <Tabs label="Section" value={tab} onChange={setTab} tabs={[{ id: "exercises", label: "Exercises" }, { id: "concepts", label: "Concepts" }]} />
      {tab === "concepts" ? <TopicList topics={TOPICS.filter((t) => t.track === kind)} /> : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {EXERCISES.filter((e) => e.kind === kind).map((e) => {
            const status = data.designs[e.id]?.status ?? "Not Started";
            return (
              <li key={e.id}>
                <Link href={`/system-design/${kind}/${e.id}`} className="block h-full rounded-xl border border-line bg-surface p-4 hover:border-primary/60">
                  <div className="flex items-start justify-between gap-2"><h2 className="font-semibold">{e.title}</h2><Badge tone={toneFor(status)}>{status}</Badge></div>
                  <p className="mt-2 text-sm text-muted">{e.problem}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

export function ExerciseView({ id }: { id: string }) {
  const e = EXERCISE_BY_ID.get(id)!;
  const data = useData();
  const p = data.designs[id] ?? emptyDesignProgress();
  return (
    <>
      <Link href={`/system-design/${e.kind}`} className="text-xs text-primary underline">← All {e.kind.toUpperCase()} exercises</Link>
      <PageHeader title={e.title} description={e.problem} />
      <Card className="mb-4 grid gap-3 sm:grid-cols-[14rem_1fr]">
        <Field label="Status">{(f) => (
          <Select id={f} value={p.status} options={TOPIC_STATUSES} onChange={(ev) => {
            const status = ev.target.value as TopicStatus;
            patchDesign(id, { status, revisionDate: topicRevisionDate(today(), status), history: [...p.history, { date: today(), action: status }] });
          }} />
        )}</Field>
        <div className="text-sm">
          <p className="text-muted">{e.experienceLink}</p>
          {p.revisionDate && <p className="mt-1 text-xs text-muted">Next revision {formatDate(p.revisionDate)}</p>}
        </div>
      </Card>

      {e.sections.map((s) => (
        <Card key={s.title} className="mb-3">
          <CardTitle>{s.title}</CardTitle>
          <Textarea aria-label={`Your answer: ${s.title}`} placeholder="Your answer" value={p.answers[s.title] ?? ""}
            className={s.code ? "font-mono" : ""} onChange={(ev) => patchDesign(id, { answers: { ...p.answers, [s.title]: ev.target.value } })} />
          <details className="mt-2">
            <summary className="cursor-pointer text-xs text-primary">Show reference</summary>
            <div className="mt-2">{s.code ? <pre tabIndex={0} className="overflow-x-auto rounded-lg border border-line bg-bg p-3 font-mono text-xs leading-relaxed">{s.code}</pre> : <Bullets items={s.points} />}</div>
          </details>
        </Card>
      ))}

      <Card className="mb-3">
        <CardTitle>{e.kind === "hld" ? "Architecture diagram" : "Class diagram"} workspace</CardTitle>
        <DiagramEditor value={p.diagram} onChange={(diagram) => patchDesign(id, { diagram })} />
      </Card>
      <Card className="mb-3"><CardTitle>Follow-up questions</CardTitle><Bullets items={e.followUps} /></Card>
      <Card><CardTitle>Personal notes</CardTitle>
        <Textarea aria-label="Personal notes" rows={5} value={p.notes} onChange={(ev) => patchDesign(id, { notes: ev.target.value })} />
        <Link href={`/notes?ref=design:${id}`} className="mt-2 inline-block text-xs text-primary underline">Linked notes</Link>
      </Card>
    </>
  );
}
