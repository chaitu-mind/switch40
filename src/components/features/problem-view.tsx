"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Bookmark, ExternalLink } from "lucide-react";
import { Badge, toneFor } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Bullets, EmptyState } from "@/components/ui/misc";
import { PROBLEM_BY_ID } from "@/content/dsa";
import { PATTERN_BY_ID } from "@/content/dsa/patterns";
import type { Problem } from "@/content/types";
import { formatDate, today } from "@/domain/dates";
import { emptyProblemProgress, PROBLEM_STATUSES, type ProblemStatus } from "@/domain/schema";
import { stripTypes } from "@/lib/judge/transpile";
import { readSession, type Session } from "@/lib/session";
import { patchProblem, recordAttempt } from "@/lib/store/actions";
import { useData } from "@/lib/store/hooks";
import { cn } from "@/lib/utils";
import { CodeWorkspace, type RunSummary } from "./code-workspace";
import { clock, Countdown, useNow } from "./countdown";

const STEPS = ["Hint 1: concept", "Hint 2: data structure", "Hint 3: algorithm", "Optimal approach", "JavaScript solution", "TypeScript solution", "Complexity analysis"];

const signature = (p: Problem) => (p.judge.design ? p.starter.replace(/\s*\{\n\s*\/\/ your code\n\s*\}/g, "").replace(/\n+/g, "\n") : p.starter.split("\n")[0].replace(/\s*\{$/, ""));

function Hints({ problem, revealed, reveal }: { problem: Problem; revealed: number; reveal: () => void }) {
  const code = (s: string) => <pre tabIndex={0} className="overflow-x-auto rounded-lg border border-line bg-bg p-3 font-mono text-xs leading-relaxed">{s}</pre>;
  const content: ReactNode[] = [
    ...problem.hints,
    problem.approach,
    code(revealed > 4 ? stripTypes(problem.solution) : ""),
    code(problem.solution),
    `Time ${problem.time}. Space ${problem.space}.`,
  ];
  return (
    <Card>
      <CardTitle>Hints and solution</CardTitle>
      <ol className="space-y-3">
        {STEPS.slice(0, revealed).map((label, i) => (
          <li key={label}>
            <p className="mb-1 text-xs font-semibold text-muted uppercase">{label}</p>
            <div className="text-sm">{content[i]}</div>
          </li>
        ))}
      </ol>
      {revealed < STEPS.length && (
        <Button size="sm" className="mt-3" onClick={reveal}>
          Reveal {STEPS[revealed]}
        </Button>
      )}
    </Card>
  );
}

export function ProblemView({ id }: { id: string }) {
  const problem = PROBLEM_BY_ID.get(id)!;
  const data = useData();
  const progress = data.problems[id] ?? emptyProblemProgress();
  const [session, setSession] = useState<Session | null>(null);
  const [revealed, setRevealed] = useState(0);
  const [lastRun, setLastRun] = useState<RunSummary>();
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [saved, setSaved] = useState("");
  const now = useNow(startedAt !== null);
  const elapsed = startedAt ? Math.max(0, Math.round((now - startedAt) / 1000)) : 0;

  const blank = { status: "Attempted" as ProblemStatus, minutes: "", confidence: 3, mistakes: "", approach: "", complexity: "", nextRevision: "" };
  const [form, setForm] = useState(blank);
  const set = (patch: Partial<typeof blank>) => setForm((f) => ({ ...f, ...patch }));

  useEffect(() => {
    const s = readSession();
    if (s?.ids.includes(id)) setSession(s);
  }, [id]);

  const interview = session?.mode === "timed" || session?.mode === "mock";
  const pattern = PATTERN_BY_ID.get(problem.pattern)!;
  const examples = problem.tests.slice(0, 2);
  const hintsUsed = Math.min(5, revealed);

  return (
    <>
      <header className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">{problem.title}</h1>
          <div className="flex flex-wrap items-center gap-2">
            {session && session.minutes > 0 && <Countdown startedAt={session.startedAt} minutes={session.minutes} />}
            {session && (
              <Link href="/dsa/practice" className="text-xs text-primary underline">Back to session</Link>
            )}
            <Button size="sm" onClick={() => setStartedAt(startedAt ? null : Date.now())}>
              {startedAt ? `Stop timer ${clock(elapsed)}` : "Start timer"}
            </Button>
            <Button size="sm" aria-pressed={progress.bookmarked} onClick={() => patchProblem(id, { bookmarked: !progress.bookmarked })}>
              <Bookmark className={cn("size-3.5", progress.bookmarked && "fill-current text-primary")} />
              {progress.bookmarked ? "Bookmarked" : "Bookmark"}
            </Button>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Badge tone={toneFor(problem.difficulty)}>{problem.difficulty}</Badge>
          <Badge tone={toneFor(problem.priority)}>{problem.priority}</Badge>
          <Badge tone={toneFor(progress.status)}>{progress.status}</Badge>
          {!interview && (
            <>
              <Badge tone="info">{problem.topic}</Badge>
              {problem.secondary.map((t) => <Badge key={t}>{t}</Badge>)}
              <Link href={`/dsa/patterns#${pattern.id}`}><Badge tone="info">Pattern: {pattern.name}</Badge></Link>
            </>
          )}
        </div>
      </header>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <Card className="space-y-3 text-sm">
            <p className="leading-relaxed">{problem.summary}</p>
            <div>
              <h2 className="mb-1 text-xs font-semibold text-muted uppercase">Signature</h2>
              <pre tabIndex={0} className="overflow-x-auto font-mono text-xs">{signature(problem)}</pre>
            </div>
            <div>
              <h2 className="mb-1 text-xs font-semibold text-muted uppercase">Examples (input → output)</h2>
              {examples.map((t, i) => (
                <pre tabIndex={0} key={i} className="mb-1 overflow-x-auto rounded-lg border border-line bg-bg p-2 font-mono text-xs">
                  {`Input:  ${t.args.map((a) => JSON.stringify(a)).join(", ")}\nOutput: ${JSON.stringify(t.expected)}`}
                </pre>
              ))}
            </div>
            <div>
              <h2 className="mb-1 text-xs font-semibold text-muted uppercase">Constraints</h2>
              <Bullets items={problem.constraints} />
            </div>
            <div>
              <h2 className="mb-1 text-xs font-semibold text-muted uppercase">Edge cases to check</h2>
              <Bullets items={problem.edgeCases} />
            </div>
            {!interview && (
              <details>
                <summary className="cursor-pointer text-xs font-semibold text-muted uppercase">Common mistakes</summary>
                <div className="mt-2"><Bullets items={problem.mistakes} /></div>
              </details>
            )}
            {problem.url ? (
              <a href={problem.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary underline">
                Open on LeetCode{problem.premium && " (premium)"} <ExternalLink className="size-3.5" />
              </a>
            ) : (
              <p className="text-xs text-muted">No verified external link for this problem.</p>
            )}
          </Card>

          {interview ? (
            <Card><p className="text-sm text-muted">Hints, pattern and solution are hidden during an interview session. End the session on the Practice page to see them.</p></Card>
          ) : (
            <Hints problem={problem} revealed={revealed} reveal={() => setRevealed((r) => r + 1)} />
          )}

          {!interview && problem.related.length > 0 && (
            <Card>
              <CardTitle>Related problems</CardTitle>
              <ul className="flex flex-wrap gap-2">
                {problem.related.map((r) => (
                  <li key={r}>
                    <Link href={`/dsa/${r}`} className="inline-block rounded-lg border border-line px-3 py-1.5 text-sm hover:border-primary/60">
                      {PROBLEM_BY_ID.get(r)!.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        <div className="min-w-0 space-y-4">
          <CodeWorkspace problem={problem} onRun={setLastRun} />

          <Card>
            <CardTitle>Log this attempt</CardTitle>
            <form
              className="grid gap-3 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                recordAttempt(id, {
                  date: today(),
                  minutes: Number(form.minutes) || Math.ceil(elapsed / 60),
                  hintsUsed,
                  status: form.status,
                  confidence: form.confidence,
                  mistakes: form.mistakes,
                  approach: form.approach,
                  complexity: form.complexity,
                  nextRevision: form.nextRevision,
                  language: data.settings.language,
                  testsPassed: lastRun?.passed,
                  testsTotal: lastRun?.total,
                  mode: session?.mode ?? "",
                });
                setForm(blank);
                setStartedAt(null);
                setSaved("Attempt saved.");
              }}
            >
              <Field label="Outcome">
                {(f) => <Select id={f} value={form.status} options={PROBLEM_STATUSES.filter((s) => s !== "Not Started")} onChange={(e) => set({ status: e.target.value as ProblemStatus })} />}
              </Field>
              <Field label="Confidence (1 low, 5 high)">
                {(f) => <Select id={f} value={String(form.confidence)} options={["1", "2", "3", "4", "5"]} onChange={(e) => set({ confidence: Number(e.target.value) })} />}
              </Field>
              <Field label="Time spent (minutes)">
                {(f) => <Input id={f} type="number" min={0} max={1000} placeholder={startedAt ? String(Math.ceil(elapsed / 60)) : "0"} value={form.minutes} onChange={(e) => set({ minutes: e.target.value })} />}
              </Field>
              <Field label="Next revision (blank = automatic)">
                {(f) => <Input id={f} type="date" value={form.nextRevision} onChange={(e) => set({ nextRevision: e.target.value })} />}
              </Field>
              <Field label="Mistakes" className="sm:col-span-2">{(f) => <Textarea id={f} rows={2} value={form.mistakes} onChange={(e) => set({ mistakes: e.target.value })} />}</Field>
              <Field label="Final approach" className="sm:col-span-2">{(f) => <Textarea id={f} rows={2} value={form.approach} onChange={(e) => set({ approach: e.target.value })} />}</Field>
              <Field label="Complexity" className="sm:col-span-2">{(f) => <Input id={f} placeholder="O(n) time, O(1) space" value={form.complexity} onChange={(e) => set({ complexity: e.target.value })} />}</Field>
              <p className="text-xs text-muted sm:col-span-2">
                Steps revealed: {revealed}. Last test run: {lastRun ? `${lastRun.passed}/${lastRun.total}` : "none"}.
              </p>
              <div className="flex items-center gap-3 sm:col-span-2">
                <Button type="submit" variant="primary">Save attempt</Button>
                <span aria-live="polite" className="text-xs text-good">{saved}</span>
              </div>
            </form>
          </Card>

          <Card>
            <CardTitle>Personal notes</CardTitle>
            <Textarea aria-label="Personal notes" rows={5} value={progress.notes} onChange={(e) => patchProblem(id, { notes: e.target.value })} />
            <Link href={`/notes?ref=problem:${id}`} className="mt-2 inline-block text-xs text-primary underline">
              Linked notes ({data.notes.filter((n) => n.ref === `problem:${id}`).length})
            </Link>
          </Card>

          <Card>
            <CardTitle>Attempt history</CardTitle>
            {progress.revisionDate && <p className="mb-2 text-xs text-muted">Next revision: {formatDate(progress.revisionDate, true)}</p>}
            {progress.attempts.length ? (
              <ul className="space-y-2 text-xs">
                {[...progress.attempts].reverse().map((a) => (
                  <li key={a.id} className="rounded-lg border border-line p-2">
                    <p className="font-medium">{formatDate(a.date, true)} · {a.status}</p>
                    <p className="text-muted">
                      {a.minutes} min · confidence {a.confidence}/5 · {a.hintsUsed} steps revealed
                      {a.testsTotal ? ` · ${a.testsPassed}/${a.testsTotal} tests` : ""}
                    </p>
                    {a.approach && <p className="whitespace-pre-wrap">Approach: {a.approach}</p>}
                    {a.complexity && <p>Complexity: {a.complexity}</p>}
                    {a.mistakes && <p className="whitespace-pre-wrap text-warn">Mistakes: {a.mistakes}</p>}
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title="No attempts yet" />
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
