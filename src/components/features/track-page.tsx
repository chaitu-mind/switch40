"use client";

import { PageHeader } from "@/components/ui/misc";
import { TOPICS } from "@/content/syllabus";
import { TRACKS, type TrackId } from "@/content/types";
import { TopicList } from "./topic-list";

export function TrackPage({ track }: { track: TrackId }) {
  const meta = TRACKS.find((t) => t.id === track)!;
  return (
    <>
      <PageHeader title={meta.name} description={`${meta.area}. Set a status on each topic to drive your revision queue.`} />
      <TopicList topics={TOPICS.filter((t) => t.track === track)} />
    </>
  );
}
