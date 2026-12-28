"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Bookmark, ChevronDown } from "lucide-react";
import { Badge, toneFor } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Bullets, EmptyState, Progress } from "@/components/ui/misc";
import type { Topic } from "@/content/types";
import { formatDate } from "@/domain/dates";
import { emptyTopicProgress, TOPIC_STATUSES, type TopicStatus } from "@/domain/schema";
import { topicReadiness } from "@/domain/stats";
import { markTopicRevised, patchTopic, setTopicStatus } from "@/lib/store/actions";
import { useData } from "@/lib/store/hooks";
import { cn } from "@/lib/utils";

const H = ({ children }: { children: string }) => <h3 className="mb-1 text-xs font-semibold tracking-wider text-muted uppercase">{children}</h3>;

function TopicDetail({ topic }: { topic: Topic }) {
  const data = useData();
  const p = data.topics[topic.id] ?? emptyTopicProgress();
  return (
    <div className="grid gap-5 border-t border-line p-4 lg:grid-cols-[3fr_2fr]">
      <div className="space-y-4">
        <div>
          <H>Explanation</H>
          <p className="text-sm leading-relaxed">{topic.explanation}</p>
        </div>
        <div>
          <H>Interview relevance</H>
          <p className="text-sm">{topic.relevance}</p>
        </div>
        <div>
          <H>Learning objectives</H>
          <Bullets items={topic.objectives} />
        </div>
        <div>
          <H>Interview questions</H>
          <Bullets items={topic.questions} />
        </div>
        <div>
          <H>Practical exercise</H>
          <p className="text-sm">{topic.exercise}</p>
        </div>
      </div>

      <div className="space-y-3">
        <Field label="Preparation status">
          {(id) => <Select id={id} value={p.status} options={TOPIC_STATUSES} onChange={(e) => setTopicStatus(data, topic.id, e.target.value as TopicStatus)} />}
        </Field>
        <Field label="Next revision">
          {(id) => <Input id={id} type="date" value={p.revisionDate} onChange={(e) => patchTopic(topic.id, { revisionDate: e.target.value })} />}
        </Field>
        <Field label="Personal notes">
          {(id) => <Textarea id={id} rows={5} value={p.notes} onChange={(e) => patchTopic(topic.id, { notes: e.target.value })} />}
        </Field>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => markTopicRevised(data, topic.id)}>Mark revised today</Button>
          <Button size="sm" aria-pressed={p.bookmarked} onClick={() => patchTopic(topic.id, { bookmarked: !p.bookmarked })}>
            <Bookmark className={cn("size-3.5", p.bookmarked && "fill-current text-primary")} />
            {p.bookmarked ? "Bookmarked" : "Bookmark"}
          </Button>
          <Link href={`/notes?ref=topic:${topic.id}`} className="self-center text-xs text-primary underline">
            Notes linked to this topic ({data.notes.filter((n) => n.ref === `topic:${topic.id}`).length})
          </Link>
        </div>
        <div>
          <H>Revision history</H>
          {p.history.length ? (
            <ul className="space-y-0.5 text-xs text-muted">
              {p.history.slice(-8).reverse().map((h, i) => (
                <li key={i}>{formatDate(h.date)}: {h.action}</li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted">No history yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export function TopicList({ topics }: { topics: Topic[] }) {
  const data = useData();
  const requested = useSearchParams().get("topic") ?? "";
  const [open, setOpen] = useState(requested);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");

  useEffect(() => {
    if (!requested) return;
    setOpen(requested);
    document.getElementById(requested)?.scrollIntoView({ block: "start" });
  }, [requested]);

  const readiness = topicReadiness(data, topics);
  const shown = topics.filter((t) => {
    const s = data.topics[t.id]?.status ?? "Not Started";
    const text = `${t.title} ${t.explanation} ${t.questions.join(" ")}`.toLowerCase();
    return (!status || s === status) && (!priority || t.priority === priority) && text.includes(query.toLowerCase());
  });

  return (
    <>
      <div className="mb-4">
        <p className="mb-1.5 text-xs text-muted">
          {readiness.ready}/{readiness.total} interview ready · {readiness.inProgress} in progress · {readiness.needsRevision} need revision
        </p>
        <Progress value={readiness.ready} max={readiness.total} label="Interview ready topics" />
      </div>
      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_12rem_9rem]">
        <Input type="search" aria-label="Search topics" placeholder="Search topics and questions" value={query} onChange={(e) => setQuery(e.target.value)} />
        <Select aria-label="Filter by status" placeholder="All statuses" options={TOPIC_STATUSES} value={status} onChange={(e) => setStatus(e.target.value)} />
        <Select aria-label="Filter by priority" placeholder="All priorities" options={["P0", "P1", "P2"]} value={priority} onChange={(e) => setPriority(e.target.value)} />
      </div>

      {!shown.length && <EmptyState title="No topics match these filters" />}
      <ul className="space-y-2">
        {shown.map((t) => {
          const s = data.topics[t.id]?.status ?? "Not Started";
          const isOpen = open === t.id;
          return (
            <li key={t.id} id={t.id} className="scroll-mt-20 rounded-xl border border-line bg-surface">
              <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? "" : t.id)} className="flex w-full cursor-pointer items-center gap-3 p-3 text-left">
                <ChevronDown className={cn("size-4 shrink-0 text-muted", isOpen && "rotate-180")} aria-hidden />
                <span className="min-w-0 flex-1 text-sm font-medium">{t.title}</span>
                <span className="hidden gap-1.5 sm:flex">
                  <Badge tone={toneFor(t.priority)}>{t.priority}</Badge>
                  <Badge tone={toneFor(t.difficulty)}>{t.difficulty}</Badge>
                  <Badge>{t.minutes} min</Badge>
                </span>
                <Badge tone={toneFor(s)}>{s}</Badge>
              </button>
              {isOpen && <TopicDetail topic={t} />}
            </li>
          );
        })}
      </ul>
    </>
  );
}
