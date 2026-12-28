"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { EmptyState, Meter, PageHeader } from "@/components/ui/misc";
import { formatDate, today } from "@/domain/dates";
import { MOCK_TYPES, mockSchema, type Mock } from "@/domain/schema";
import { download } from "@/lib/utils";
import { toCsv } from "@/domain/csv";
import { remove, upsert } from "@/lib/store/actions";
import { useData } from "@/lib/store/hooks";
import { SeriesChart } from "./charts";
import { RecordForm, Row, useEditor, type FieldDef } from "./record-manager";

const FIELDS: FieldDef[] = [
  { key: "date", label: "Date", type: "date", required: true },
  { key: "type", label: "Interview type", type: "select", options: MOCK_TYPES },
  { key: "company", label: "Company" },
  { key: "score", label: "Score (0-10)", type: "number" },
  { key: "topics", label: "Topics", wide: true },
  { key: "questions", label: "Questions", type: "textarea" },
  { key: "strengths", label: "Strengths", type: "textarea" },
  { key: "weaknesses", label: "Weaknesses", type: "textarea" },
  { key: "feedback", label: "Feedback", type: "textarea" },
  { key: "actions", label: "Improvement actions", type: "textarea" },
  { key: "nextRevision", label: "Next revision date", type: "date" },
];

export function Mocks() {
  const { mocks } = useData();
  const ed = useEditor<Mock>();
  const sorted = [...mocks].sort((a, b) => b.date.localeCompare(a.date));
  const byType = MOCK_TYPES.map((type) => {
    const list = mocks.filter((m) => m.type === type);
    return { type, count: list.length, avg: list.reduce((s, m) => s + m.score, 0) / (list.length || 1) };
  }).filter((t) => t.count).sort((a, b) => a.avg - b.avg);

  return (
    <>
      <PageHeader title="Mock Interviews" description="Record each mock, then act on the weakest type first."
        actions={<>
          <Button disabled={!mocks.length} onClick={() => download("switch40-mocks.csv", toCsv(mocks), "text/csv")}>Export CSV</Button>
          <Button variant="primary" onClick={() => ed.add({ date: today(), type: "DSA", score: 5 })}>Record mock</Button>
        </>} />
      {mocks.length > 0 && (
        <div className="mb-4 grid gap-4 lg:grid-cols-2">
          <Card><CardTitle>Score trend</CardTitle>
            <SeriesChart name="Score out of 10" kind="line" max={10} data={[...sorted].reverse().map((m) => ({ label: m.date.slice(5), value: m.score }))} />
          </Card>
          <Card><CardTitle>Average by type, weakest first</CardTitle>
            <div className="space-y-2.5">{byType.map((t) => <Meter key={t.type} label={`${t.type} (${t.count})`} value={Math.round(t.avg * 10) / 10} max={10} />)}</div>
          </Card>
        </div>
      )}
      {!mocks.length && <EmptyState title="No mocks yet">Record your first one to see trends and weak areas.</EmptyState>}
      <ul className="space-y-2">
        {sorted.map((m) => (
          <Row key={m.id} onEdit={() => ed.edit(m)} title={`${m.type}${m.company && ` · ${m.company}`}`}
            meta={<><span>{formatDate(m.date, true)}</span><Badge tone={m.score >= 7 ? "good" : m.score >= 5 ? "warn" : "bad"}>{m.score}/10</Badge>{m.topics && <span>{m.topics}</span>}</>}>
            {m.weaknesses && <p>Weaknesses: {m.weaknesses}</p>}
            {m.actions && <p>Actions: {m.actions}</p>}
            {m.nextRevision && <p>Revise on {formatDate(m.nextRevision)}</p>}
          </Row>
        ))}
      </ul>
      {ed.editing && (
        <RecordForm title={ed.editing.existing ? "Edit mock" : "Record mock"} fields={FIELDS} initial={ed.editing.initial} schema={mockSchema}
          onSave={(m) => upsert("mocks", m)} onClose={ed.close}
          onDelete={ed.editing.existing ? () => remove("mocks", String(ed.editing!.initial.id)) : undefined} />
      )}
    </>
  );
}
