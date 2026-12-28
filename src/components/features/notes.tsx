"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/field";
import { EmptyState, PageHeader } from "@/components/ui/misc";
import { EXERCISE_BY_ID } from "@/content/design";
import { PROBLEM_BY_ID } from "@/content/dsa";
import { TOPIC_BY_ID } from "@/content/syllabus";
import { toCsv } from "@/domain/csv";
import { formatDate, today } from "@/domain/dates";
import { NOTE_KINDS, noteSchema, type AppData, type Note } from "@/domain/schema";
import { problemRevisionQueue } from "@/domain/stats";
import { remove, upsert } from "@/lib/store/actions";
import { useData } from "@/lib/store/hooks";
import { download } from "@/lib/utils";
import { RecordForm, Row, useEditor, type FieldDef } from "./record-manager";
import { trackHref } from "./syllabus-overview";

/** Resolves "topic:id", "problem:id" or "design:id" to a label and link. */
function linked(ref: string): { label: string; href: string } | null {
  const [type, id] = ref.split(":");
  if (type === "topic") {
    const t = TOPIC_BY_ID.get(id);
    return t ? { label: t.title, href: `${trackHref(t.track)}?topic=${id}` } : null;
  }
  if (type === "problem") {
    const p = PROBLEM_BY_ID.get(id);
    return p ? { label: p.title, href: `/dsa/${id}` } : null;
  }
  const e = EXERCISE_BY_ID.get(id);
  return e ? { label: e.title, href: `/system-design/${e.kind}/${id}` } : null;
}

const FIELDS: FieldDef[] = [
  { key: "title", label: "Title", required: true, wide: true },
  { key: "kind", label: "Type", type: "select", options: NOTE_KINDS },
  { key: "tagText", label: "Tags (comma separated)" },
  { key: "body", label: "Note", type: "textarea" },
  { key: "revisionDate", label: "Revise on", type: "date" },
  { key: "bookmark", label: "Bookmarked", type: "select", options: ["No", "Yes"] },
];

const formSchema = noteSchema.extend({ tags: z.array(z.string()).optional(), tagText: z.string().default(""), bookmark: z.string().default("No") })
  .transform(({ tagText, bookmark, ...n }): Note => ({
    ...n, bookmarked: bookmark === "Yes", tags: tagText.split(",").map((t) => t.trim()).filter(Boolean), updatedOn: today(),
  }));

function dueItems(data: AppData, now: string) {
  return [
    ...problemRevisionQueue(data, now).map((q) => ({ label: q.problem.title, href: `/dsa/${q.problem.id}`, why: q.reasons.join(", ") })),
    ...Object.entries(data.topics).flatMap(([id, t]) => t.revisionDate && t.revisionDate <= now ? [{ ...linked(`topic:${id}`)!, why: t.status }] : []),
    ...Object.entries(data.designs).flatMap(([id, d]) => d.revisionDate && d.revisionDate <= now ? [{ ...linked(`design:${id}`)!, why: d.status }] : []),
    ...data.mocks.flatMap((m) => m.nextRevision && m.nextRevision <= now ? [{ label: `${m.type} mock follow-up`, href: "/mocks", why: m.actions }] : []),
  ].filter((x) => x.href);
}

export function Notes() {
  const data = useData();
  const ref = useSearchParams().get("ref") ?? "";
  const target = ref ? linked(ref) : null;
  const ed = useEditor<Note>();
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");
  const [only, setOnly] = useState("");
  const now = today();
  const due = dueItems(data, now);
  const shown = data.notes.filter((n) =>
    (!ref || n.ref === ref) && (!kind || n.kind === kind) &&
    (only !== "bookmarked" || n.bookmarked) && (only !== "due" || (n.revisionDate && n.revisionDate <= now)) &&
    `${n.title} ${n.body} ${n.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase()));

  const bookmarks = [
    ...Object.entries(data.topics).filter(([, v]) => v.bookmarked).map(([id]) => linked(`topic:${id}`)),
    ...Object.entries(data.problems).filter(([, v]) => v.bookmarked).map(([id]) => linked(`problem:${id}`)),
  ].filter((x) => x !== null);

  const newNote = () => {
    const [type] = ref.split(":");
    ed.add({ title: target?.label ?? "", kind: type === "topic" ? "Topic" : type === "problem" ? "DSA" : type === "design" ? "System Design" : "General", ref, createdOn: now, updatedOn: now, tagText: "", bookmark: "No" });
  };

  return (
    <>
      <PageHeader title="Notes and Revision" description={target ? `Notes linked to ${target.label}` : "Searchable notes plus everything due for revision."}
        actions={<>
          {ref && <Link href="/notes" className="self-center text-sm text-primary underline">All notes</Link>}
          <Button disabled={!data.notes.length} onClick={() => download("switch40-notes.csv", toCsv(data.notes), "text/csv")}>Export CSV</Button>
          <Button variant="primary" onClick={newNote}>New note</Button>
        </>} />
      {!ref && (
        <div className="mb-4 grid gap-4 lg:grid-cols-2">
          <Card><CardTitle>Due for revision ({due.length})</CardTitle>
            {due.length ? <ul className="max-h-60 space-y-2 overflow-y-auto">{due.map((d, i) => <li key={i} className="text-sm"><Link href={d.href} className="text-primary hover:underline">{d.label}</Link> <span className="text-xs text-muted">{d.why}</span></li>)}</ul>
              : <p className="text-sm text-muted">Nothing is due.</p>}
          </Card>
          <Card><CardTitle>Bookmarks ({bookmarks.length})</CardTitle>
            {bookmarks.length ? <ul className="max-h-60 space-y-1 overflow-y-auto">{bookmarks.map((b) => <li key={b.href}><Link href={b.href} className="text-sm text-primary hover:underline">{b.label}</Link></li>)}</ul>
              : <p className="text-sm text-muted">Bookmark topics and problems to collect them here.</p>}
          </Card>
        </div>
      )}
      <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_12rem_10rem]">
        <Input type="search" aria-label="Search notes" placeholder="Search title, text or tag" value={q} onChange={(e) => setQ(e.target.value)} />
        <Select aria-label="Filter by type" placeholder="All types" options={NOTE_KINDS} value={kind} onChange={(e) => setKind(e.target.value)} />
        <Select aria-label="Show" placeholder="All" options={[{ value: "bookmarked", label: "Bookmarked" }, { value: "due", label: "Due" }]} value={only} onChange={(e) => setOnly(e.target.value)} />
      </div>
      {!shown.length && <EmptyState title={data.notes.length ? "No matching notes" : "No notes yet"} />}
      <ul className="space-y-2">
        {shown.map((n) => {
          const l = n.ref ? linked(n.ref) : null;
          return (
            <Row key={n.id} onEdit={() => ed.edit({ ...n, tagText: n.tags.join(", "), bookmark: n.bookmarked ? "Yes" : "No" } as Note)} title={n.title}
              meta={<><Badge>{n.kind}</Badge>{n.bookmarked && <Badge tone="info">Bookmarked</Badge>}{n.tags.map((t) => <span key={t}>#{t}</span>)}
                {n.revisionDate && <span>Revise {formatDate(n.revisionDate)}</span>}{l && <Link href={l.href} className="text-primary underline">{l.label}</Link>}</>}>
              {n.body && <p>{n.body}</p>}
            </Row>
          );
        })}
      </ul>
      {ed.editing && (
        <RecordForm title={ed.editing.existing ? "Edit note" : "New note"} fields={FIELDS} initial={ed.editing.initial} schema={formSchema}
          onSave={(n) => upsert("notes", n)} onClose={ed.close}
          onDelete={ed.editing.existing ? () => remove("notes", String(ed.editing!.initial.id)) : undefined} />
      )}
    </>
  );
}
