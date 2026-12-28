"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader, Tabs } from "@/components/ui/misc";
import { TOPICS } from "@/content/syllabus";
import { storySchema, type Story } from "@/domain/schema";
import { remove, upsert } from "@/lib/store/actions";
import { useData } from "@/lib/store/hooks";
import { RecordForm, Row, useEditor, type FieldDef } from "./record-manager";
import { TopicList } from "./topic-list";

const CATEGORIES = ["Project walkthrough", "Leadership", "Technical decision", "Failure", "Conflict", "Incident", "Mentoring", "Delivery"] as const;
const FIELDS: FieldDef[] = [
  { key: "title", label: "Title", required: true },
  { key: "category", label: "Category", type: "select", options: CATEGORIES },
  { key: "situation", label: "Situation", type: "textarea" },
  { key: "task", label: "Task", type: "textarea" },
  { key: "action", label: "Action (what you did)", type: "textarea" },
  { key: "result", label: "Result", type: "textarea" },
  { key: "metrics", label: "Measurable outcomes", type: "textarea" },
];

export function Leadership() {
  const { stories } = useData();
  const ed = useEditor<Story>();
  const [tab, setTab] = useState<"topics" | "stories">("topics");
  return (
    <>
      <PageHeader title="Tech Lead and Behavioural" description="Prepare the topics, then back each with a STAR story and numbers."
        actions={<Button variant="primary" onClick={() => { setTab("stories"); ed.add({ category: CATEGORIES[0] }); }}>Add STAR story</Button>} />
      <Tabs label="Section" value={tab} onChange={setTab} tabs={[{ id: "topics", label: "Topics" }, { id: "stories", label: `Stories (${stories.length})` }]} />
      {tab === "topics" ? <TopicList topics={TOPICS.filter((t) => t.track === "leadership")} /> : (
        <>
          {!stories.length && <EmptyState title="No stories yet">Start with one project walkthrough, one failure and one conflict.</EmptyState>}
          <ul className="space-y-2">
            {stories.map((s) => (
              <Row key={s.id} title={s.title} onEdit={() => ed.edit(s)} meta={<><Badge>{s.category}</Badge>{!s.metrics && <Badge tone="warn">Add a metric</Badge>}</>}>
                {(["situation", "task", "action", "result", "metrics"] as const).map((k) => s[k] && <p key={k}><strong className="capitalize">{k}:</strong> {s[k]}</p>)}
              </Row>
            ))}
          </ul>
        </>
      )}
      {ed.editing && (
        <RecordForm title={ed.editing.existing ? "Edit story" : "New STAR story"} fields={FIELDS} initial={ed.editing.initial} schema={storySchema}
          onSave={(s) => upsert("stories", s)} onClose={ed.close}
          onDelete={ed.editing.existing ? () => remove("stories", String(ed.editing!.initial.id)) : undefined} />
      )}
    </>
  );
}
