"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, toneFor } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/field";
import { EmptyState, Meter, PageHeader, Stat } from "@/components/ui/misc";
import { PROBLEMS, ROADMAP } from "@/content/dsa";
import { PATTERNS } from "@/content/dsa/patterns";
import { formatDate } from "@/domain/dates";
import { recommend } from "@/domain/recommend";
import { PROBLEM_STATUSES } from "@/domain/schema";
import { dsaStats, problemRevisionQueue } from "@/domain/stats";
import { useData, useToday } from "@/lib/store/hooks";
import { SeriesChart } from "./charts";

export function DsaOverview() {
  const data = useData();
  const today = useToday();
  const stats = dsaStats(data, today);
  const queue = problemRevisionQueue(data, today);
  const recs = recommend(data, today, 6);
  const [f, setF] = useState({ q: "", topic: "", difficulty: "", priority: "", pattern: "", status: "" });
  const set = (patch: Partial<typeof f>) => setF((x) => ({ ...x, ...patch }));

  const shown = PROBLEMS.filter((p) => {
    const g = data.problems[p.id];
    return (
      p.title.toLowerCase().includes(f.q.toLowerCase()) &&
      (!f.topic || p.topic === f.topic || p.secondary.includes(f.topic)) &&
      (!f.difficulty || p.difficulty === f.difficulty) &&
      (!f.priority || p.priority === f.priority) &&
      (!f.pattern || p.pattern === f.pattern) &&
      (!f.status || (f.status === "Bookmarked" ? g?.bookmarked : (g?.status ?? "Not Started") === f.status))
    );
  }).sort((a, b) => ROADMAP.indexOf(a.topic as never) - ROADMAP.indexOf(b.topic as never) || a.priority.localeCompare(b.priority));

  return (
    <>
      <PageHeader
        title="DSA Arena"
        description={`${PROBLEMS.length} curated problems in JavaScript and TypeScript, ordered for revision: core patterns first.`}
        actions={
          <>
            <Link href="/dsa/practice" className={buttonVariants({ variant: "primary" })}>Practice</Link>
            <Link href="/dsa/patterns" className={buttonVariants()}>Learn patterns</Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Solved" value={`${stats.solved}/${stats.total}`} hint={`${stats.unsolved} unsolved`} />
        <Stat label="Attempted, not solved" value={stats.attempted} />
        <Stat label="Solved independently" value={stats.independent} hint={`${stats.withHints} with hints`} />
        <Stat label="Needs revision" value={stats.needsRevision} hint={`${queue.length} in the queue`} />
        <Stat label="Active days, last 7" value={`${stats.activeDays}/7`} />
        <Stat label="Average time per attempt" value={stats.averageMinutes === null ? "–" : `${Math.round(stats.averageMinutes)} min`} />
        <Stat label="Average confidence" value={stats.averageConfidence === null ? "–" : `${stats.averageConfidence.toFixed(1)}/5`} />
        <Stat
          label="Weakest topic"
          value={<span className="text-base">{stats.weakest[0]?.label ?? "–"}</span>}
          hint={stats.weakest.slice(1).map((w) => w.label).join(", ") || (stats.weakest.length ? undefined : "Needs attempts")}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardTitle>Recommended next</CardTitle>
          <ul className="space-y-2">
            {recs.map(({ problem, reasons }) => (
              <li key={problem.id} className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link href={`/dsa/${problem.id}`} className="text-sm text-primary hover:underline">{problem.title}</Link>
                  <p className="text-xs text-muted">{reasons.join(" · ") || problem.topic}</p>
                </div>
                <Badge tone={toneFor(problem.difficulty)}>{problem.difficulty}</Badge>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardTitle>Revision queue</CardTitle>
          {queue.length ? (
            <ul className="max-h-72 space-y-2 overflow-y-auto">
              {queue.map(({ problem, reasons }) => (
                <li key={problem.id}>
                  <Link href={`/dsa/${problem.id}`} className="text-sm text-primary hover:underline">{problem.title}</Link>
                  <p className="text-xs text-muted">{reasons.join(" · ")}</p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Nothing due">Problems return here based on confidence, mistakes and time since you tried them.</EmptyState>
          )}
        </Card>
        <Card>
          <CardTitle>Progress by difficulty and priority</CardTitle>
          <div className="space-y-2.5">
            {[...stats.difficulty, ...stats.priority].map((r) => <Meter key={r.label} label={r.label} value={r.solved} max={r.total} />)}
          </div>
        </Card>
        <Card>
          <CardTitle>Attempts, last 7 days</CardTitle>
          {stats.activeDays ? (
            <SeriesChart name="Attempts" data={stats.week.map((d) => ({ label: formatDate(d.date).split(" ")[0], value: d.attempts }))} />
          ) : (
            <EmptyState title="No attempts this week" />
          )}
        </Card>
        <Card>
          <CardTitle>Roadmap and topic progress</CardTitle>
          <ol className="space-y-2">
            {stats.topics.map((t, i) => (
              <li key={t.label}>
                <button type="button" className="w-full cursor-pointer text-left" onClick={() => set({ topic: t.label })}>
                  <Meter label={`${i + 1}. ${t.label}`} value={t.solved} max={t.total} />
                </button>
              </li>
            ))}
          </ol>
        </Card>
        <Card>
          <CardTitle>Pattern mastery (solved, weighted by confidence)</CardTitle>
          <ul className="max-h-[30rem] space-y-2 overflow-y-auto">
            {stats.patterns.map((p) => (
              <li key={p.id}>
                <Link href={`/dsa/patterns#${p.id}`}>
                  <Meter label={p.label} value={p.mastery} max={100} />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mt-4">
        <CardTitle>Problem bank ({shown.length})</CardTitle>
        <div className="mb-3 grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
          <Input type="search" aria-label="Search problems" placeholder="Search" value={f.q} onChange={(e) => set({ q: e.target.value })} />
          <Select aria-label="Topic" placeholder="All topics" options={ROADMAP} value={f.topic} onChange={(e) => set({ topic: e.target.value })} />
          <Select aria-label="Pattern" placeholder="All patterns" options={PATTERNS.map((p) => ({ value: p.id, label: p.name }))} value={f.pattern} onChange={(e) => set({ pattern: e.target.value })} />
          <Select aria-label="Difficulty" placeholder="All difficulties" options={["Easy", "Medium", "Hard"]} value={f.difficulty} onChange={(e) => set({ difficulty: e.target.value })} />
          <Select aria-label="Priority" placeholder="All priorities" options={["P0", "P1", "P2"]} value={f.priority} onChange={(e) => set({ priority: e.target.value })} />
          <Select aria-label="Status" placeholder="All statuses" options={[...PROBLEM_STATUSES, "Bookmarked"]} value={f.status} onChange={(e) => set({ status: e.target.value })} />
        </div>
        {shown.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-muted">
                <tr className="border-b border-line">
                  <th className="py-2 pr-3 font-medium">Problem</th>
                  <th className="pr-3 font-medium">Topic</th>
                  <th className="pr-3 font-medium">Difficulty</th>
                  <th className="pr-3 font-medium">Priority</th>
                  <th className="font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((p) => {
                  const status = data.problems[p.id]?.status ?? "Not Started";
                  return (
                    <tr key={p.id} className="border-b border-line/60">
                      <td className="py-2 pr-3"><Link href={`/dsa/${p.id}`} className="hover:text-primary hover:underline">{p.title}</Link></td>
                      <td className="pr-3 text-muted">{p.topic}</td>
                      <td className="pr-3"><Badge tone={toneFor(p.difficulty)}>{p.difficulty}</Badge></td>
                      <td className="pr-3"><Badge tone={toneFor(p.priority)}>{p.priority}</Badge></td>
                      <td><Badge tone={toneFor(status)}>{status}</Badge></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No problems match these filters" />
        )}
      </Card>
    </>
  );
}
