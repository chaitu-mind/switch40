"use client";

import Link from "next/link";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/field";
import { PageHeader, Progress } from "@/components/ui/misc";
import { TOPICS } from "@/content/syllabus";
import { TRACKS, type TrackId } from "@/content/types";
import { topicReadiness } from "@/domain/stats";
import { useData } from "@/lib/store/hooks";

export const trackHref = (id: TrackId) =>
  id === "hld" || id === "lld" ? `/system-design/${id}` : id === "leadership" ? "/leadership" : `/syllabus/${id}`;

export function SyllabusOverview() {
  const data = useData();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const results = q ? TOPICS.filter((t) => `${t.title} ${t.explanation}`.toLowerCase().includes(q)).slice(0, 30) : [];
  return (
    <>
      <PageHeader title="Interview Syllabus" description={`${TOPICS.length} topics across ${TRACKS.length} tracks, written for revision rather than first-time learning.`} />
      <Input type="search" aria-label="Search the whole syllabus" placeholder="Search the whole syllabus" value={query} onChange={(e) => setQuery(e.target.value)} className="mb-4" />
      {q ? (
        <ul className="space-y-1">
          {results.map((t) => (
            <li key={t.id}>
              <Link href={`${trackHref(t.track)}?topic=${t.id}`} className="block rounded-lg border border-line bg-surface p-3 text-sm hover:border-primary/60">
                {t.title} <span className="text-xs text-muted">· {TRACKS.find((x) => x.id === t.track)!.name}</span>
              </Link>
            </li>
          ))}
          {!results.length && <li className="text-sm text-muted">No topics match.</li>}
        </ul>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TRACKS.map((track) => {
            const r = topicReadiness(data, TOPICS.filter((t) => t.track === track.id));
            return (
              <Link key={track.id} href={trackHref(track.id)}>
                <Card className="h-full hover:border-primary/60">
                  <p className="text-xs text-muted">{track.area}</p>
                  <h2 className="mt-1 mb-3 font-semibold">{track.name}</h2>
                  <Progress value={r.ready} max={r.total} label={`${track.name} readiness`} />
                  <p className="mt-2 text-xs text-muted">{r.ready} of {r.total} interview ready</p>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
