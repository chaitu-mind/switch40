"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { EmptyState, Meter, PageHeader, Progress, Stat } from "@/components/ui/misc";
import { TOPICS } from "@/content/syllabus";
import { TRACKS } from "@/content/types";
import { addDays, diffDays, formatDate, parseISO } from "@/domain/dates";
import { generatePlan, phaseOf, scheduledTasks } from "@/domain/planner";
import { APPLICATION_STATUSES } from "@/domain/schema";
import { dsaStats, problemRevisionQueue, topicReadiness } from "@/domain/stats";
import { useData, useToday } from "@/lib/store/hooks";
import { cn } from "@/lib/utils";
import { SeriesChart } from "./charts";
import { ProfileImport } from "./profile-import";
import { TaskList } from "./task-list";

export function Dashboard() {
  const data = useData();
  const today = useToday();
  const [showAll, setShowAll] = useState(false);
  const s = data.settings;
  const plan = useMemo(() => generatePlan(s), [s]);
  const tasks = scheduledTasks(data, plan);
  const todays = tasks.filter((t) => t.date === today);
  const upcoming = tasks.filter((t) => t.date > today && !t.done).slice(0, 5);
  const overdue = tasks.filter((t) => t.date < today && !t.done && t.date >= s.prepStart).length;
  const prep = tasks.filter((t) => t.date >= s.prepStart && t.date < s.applyStart);
  const doneMinutes = prep.filter((t) => t.done).reduce((a, t) => a + t.minutes, 0);
  const totalMinutes = prep.reduce((a, t) => a + t.minutes, 0);
  const dsa = dsaStats(data, today);
  const dsaQueue = problemRevisionQueue(data, today);
  const topicsDue = TOPICS.filter((t) => {
    const date = data.topics[t.id]?.revisionDate;
    return date && date <= today;
  });
  const notesDue = data.notes.filter((n) => n.revisionDate && n.revisionDate <= today);
  const mocks = [...data.mocks].sort((a, b) => a.date.localeCompare(b.date)).slice(-10);
  const daysToApply = diffDays(today, s.applyStart);
  const prepDays = Array.from({ length: Math.max(0, diffDays(s.prepStart, s.applyStart)) }, (_, i) => addDays(s.prepStart, i));

  return (
    <>
      <PageHeader
        title="Command Centre"
        description={`${formatDate(today, true)} · ${today < s.prepStart ? "Preparation has not started yet" : `${phaseOf(today, s)} phase`}`}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Until applications open" value={daysToApply > 0 ? `${daysToApply} days` : "Open now"} hint={formatDate(s.applyStart, true)} href="/planner" />
        <Stat
          label="Preparation plan completed"
          value={`${totalMinutes ? Math.round((doneMinutes / totalMinutes) * 100) : 0}%`}
          hint={`${Math.round(doneMinutes / 60)} of ${Math.round(totalMinutes / 60)} planned hours`}
          href="/planner"
        />
        <Stat label="DSA solved" value={`${dsa.solved}/${dsa.total}`} hint={`${dsa.independent} without hints`} href="/dsa" />
        <Stat
          label="Due for revision"
          value={dsaQueue.length + topicsDue.length + notesDue.length}
          hint={`${dsaQueue.length} problems · ${topicsDue.length} topics · ${notesDue.length} notes`}
          href="/notes"
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <div className="mb-3 flex items-center justify-between gap-2">
            <CardTitle className="mb-0">Today’s goals</CardTitle>
            {overdue > 0 && (
              <Link href="/planner" className="text-xs text-warn underline">
                {overdue} unfinished from earlier
              </Link>
            )}
          </div>
          <p className="mb-3 text-xs text-muted">Open a link to study it, then tick the task when done.</p>
          {todays.length ? <TaskList tasks={todays} detailed /> : <EmptyState title="Nothing scheduled today" />}
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardTitle>Target compensation</CardTitle>
            {!s.targetMin && <p className="text-sm text-muted">Set your targets in Settings.</p>}
            <dl className="space-y-2 text-sm">
              {([["Minimum", s.targetMin], ["Preferred", s.targetPreferred], ["Stretch", s.targetStretch]] as const).map(([label, value]) => (
                <div key={label} className="flex justify-between">
                  <dt className="text-muted">{label}</dt>
                  <dd className="tabular-nums">
                    ₹{value} LPA
                    {s.currentCtc > 0 && value > 0 && <span className="ml-2 text-xs text-good">+{Math.round((value / s.currentCtc - 1) * 100)}%</span>}
                  </dd>
                </div>
              ))}
            </dl>
            {s.currentCtc > 0 ? (
              <p className="mt-3 text-xs text-muted">
                Current ₹{s.currentCtc} LPA{s.company && ` · ${s.designation} at ${s.company}`}
              </p>
            ) : (
              <div className="mt-3 border-t border-line pt-3">
                <p className="mb-2 text-xs text-muted">Add your current CTC in Settings, or import your profile file.</p>
                <ProfileImport />
              </div>
            )}
          </Card>

          <Card>
            <CardTitle>Upcoming</CardTitle>
            {upcoming.length ? (
              <ul className="space-y-2 text-sm">
                {upcoming.map((t) => (
                  <li key={t.id} className="flex justify-between gap-3">
                    <span className="truncate">{t.title}</span>
                    <span className="shrink-0 text-xs text-muted">{formatDate(t.date)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title="Nothing upcoming" />
            )}
          </Card>
        </div>
      </div>

      <Button className="mt-4" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
        {showAll ? "Hide progress details" : "Show calendar, charts and progress"}
      </Button>

      {showAll && (
      <>
      <Card className="mt-4">
        <CardTitle>Preparation calendar</CardTitle>
        <ol className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-9">
          {prepDays.map((date) => {
            const day = tasks.filter((t) => t.date === date);
            const done = day.filter((t) => t.done).length;
            return (
              <li key={date}>
                <Link
                  href={`/planner?date=${date}`}
                  className={cn("block rounded-lg border p-2 hover:border-primary/60", date === today ? "border-primary" : "border-line")}
                >
                  <span className="block text-xs font-medium">{parseISO(date).getDate()} {parseISO(date).toLocaleString("en-GB", { month: "short" })}</span>
                  <span className="mt-1 mb-1.5 block text-[11px] text-muted">{done}/{day.length} done</span>
                  <Progress value={done} max={day.length} label={`${formatDate(date)} completion`} />
                </Link>
              </li>
            );
          })}
        </ol>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardTitle>Topic readiness (Interview Ready)</CardTitle>
          <div className="space-y-2.5">
            {TRACKS.map((track) => {
              const r = topicReadiness(data, TOPICS.filter((t) => t.track === track.id));
              return <Meter key={track.id} label={track.name} value={r.ready} max={r.total} />;
            })}
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardTitle>DSA attempts, last 7 days</CardTitle>
            {dsa.activeDays ? (
              <SeriesChart name="Attempts" data={dsa.week.map((d) => ({ label: formatDate(d.date).split(" ")[0], value: d.attempts }))} />
            ) : (
              <EmptyState title="No attempts yet">
                <Link href="/dsa/practice" className="text-primary underline">Start a practice session</Link>
              </EmptyState>
            )}
          </Card>

          <Card>
            <CardTitle>Mock interview performance</CardTitle>
            {mocks.length ? (
              <SeriesChart name="Score out of 10" kind="line" max={10} data={mocks.map((m) => ({ label: m.date.slice(5), value: m.score }))} />
            ) : (
              <EmptyState title="No mocks recorded">
                <Link href="/mocks" className="text-primary underline">Record your first mock</Link>
              </EmptyState>
            )}
          </Card>

          <Card>
            <CardTitle>Application pipeline</CardTitle>
            {data.applications.length ? (
              <div className="flex flex-wrap gap-2">
                {APPLICATION_STATUSES.map((status) => {
                  const n = data.applications.filter((a) => a.status === status).length;
                  return n ? <Badge key={status} tone="info">{status}: {n}</Badge> : null;
                })}
              </div>
            ) : (
              <EmptyState title="No applications yet">
                <Link href="/applications" className="text-primary underline">Add a company to your wishlist</Link>
              </EmptyState>
            )}
          </Card>
        </div>
      </div>
      </>
      )}
    </>
  );
}
