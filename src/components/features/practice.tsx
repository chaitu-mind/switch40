"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, toneFor } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/misc";
import { PROBLEM_BY_ID, ROADMAP } from "@/content/dsa";
import { PATTERNS } from "@/content/dsa/patterns";
import { buildSession, PRACTICE_MODES, type PracticeMode } from "@/domain/recommend";
import { readSession, writeSession, type Session } from "@/lib/session";
import { useData, useToday } from "@/lib/store/hooks";
import { Countdown } from "./countdown";

export function Practice() {
  const data = useData();
  const today = useToday();
  const [session, setSession] = useState<Session | null>(null);
  const [topic, setTopic] = useState<string>(ROADMAP[0]);
  const [pattern, setPattern] = useState(PATTERNS[0].id);
  const [message, setMessage] = useState("");

  useEffect(() => setSession(readSession()), []);

  function start(mode: PracticeMode, minutes: number) {
    const choice = mode === "topic" ? topic : mode === "pattern" ? pattern : "";
    const problems = buildSession(mode, data, today, String(Date.now()), choice);
    if (!problems.length) return setMessage("Nothing to practise in this mode yet. Log a few attempts first.");
    const next = { mode, minutes, ids: problems.map((p) => p.id), startedAt: Date.now() };
    writeSession(next);
    setSession(next);
    setMessage("");
  }

  const current = session && PRACTICE_MODES.find((m) => m.id === session.mode);
  const interview = session?.mode === "timed" || session?.mode === "mock";

  return (
    <>
      <PageHeader title="Practice" description="Every mode is rule-based and runs locally from your own attempt history." />

      {session && current && (
        <Card className="mb-4 border-primary/50">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="mb-0">Active session: {current.name}</CardTitle>
            <div className="flex items-center gap-2">
              {session.minutes > 0 && <Countdown startedAt={session.startedAt} minutes={session.minutes} />}
              <Button size="sm" onClick={() => { writeSession(null); setSession(null); }}>End session</Button>
            </div>
          </div>
          <ol className="space-y-2">
            {session.ids.map((id, i) => {
              const p = PROBLEM_BY_ID.get(id)!;
              const tried = data.problems[id]?.attempts.some((a) => a.mode === session.mode && a.date >= today);
              return (
                <li key={id} className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="text-muted">{i + 1}.</span>
                  <Link href={`/dsa/${id}`} className="text-primary hover:underline">{p.title}</Link>
                  <Badge tone={toneFor(p.difficulty)}>{p.difficulty}</Badge>
                  {!interview && <span className="text-xs text-muted">{p.topic}</span>}
                  {tried && <Badge tone="good">Logged</Badge>}
                </li>
              );
            })}
          </ol>
        </Card>
      )}

      {message && <p role="status" className="mb-3 text-sm text-warn">{message}</p>}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PRACTICE_MODES.map((m) => (
          <Card key={m.id} className="flex flex-col">
            <h2 className="font-semibold">{m.name}</h2>
            <p className="mt-1 mb-3 flex-1 text-sm text-muted">
              {m.description}
              {m.minutes > 0 && ` ${m.minutes} minutes.`}
            </p>
            {m.id === "topic" && <Select aria-label="Practice topic" className="mb-2" value={topic} options={ROADMAP} onChange={(e) => setTopic(e.target.value)} />}
            {m.id === "pattern" && <Select aria-label="Practice pattern" className="mb-2" value={pattern} options={PATTERNS.map((p) => ({ value: p.id, label: p.name }))} onChange={(e) => setPattern(e.target.value)} />}
            <Button variant="primary" onClick={() => start(m.id, m.minutes)}>Start {m.name}</Button>
          </Card>
        ))}
      </div>
    </>
  );
}
