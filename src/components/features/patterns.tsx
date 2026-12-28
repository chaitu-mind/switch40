"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Badge, toneFor } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Bullets, PageHeader } from "@/components/ui/misc";
import { PROBLEMS } from "@/content/dsa";
import { PATTERNS } from "@/content/dsa/patterns";
import { isSolved } from "@/domain/stats";
import { useData } from "@/lib/store/hooks";

const H = ({ children }: { children: string }) => <h3 className="mt-3 mb-1 text-xs font-semibold text-muted uppercase">{children}</h3>;

export function Patterns() {
  const data = useData();
  // Content renders after data loads, so honour the #anchor manually.
  useEffect(() => {
    const el = location.hash && document.getElementById(location.hash.slice(1));
    if (el) {
      el.querySelector("details")?.setAttribute("open", "");
      el.scrollIntoView();
    }
  }, []);
  return (
    <>
      <PageHeader title="Patterns" description="Recognise the signal, recall the template, state the complexity." />
      <div className="space-y-3">
        {PATTERNS.map((p) => {
          const problems = PROBLEMS.filter((x) => x.pattern === p.id);
          return (
            <Card key={p.id} id={p.id} className="scroll-mt-20">
              <details>
                <summary className="cursor-pointer font-semibold">
                  {p.name}
                  <span className="ml-2 text-xs font-normal text-muted">
                    {problems.filter((x) => isSolved(data.problems[x.id])).length}/{problems.length} solved
                  </span>
                </summary>
                <div className="text-sm">
                  <H>Concept</H>
                  <p>{p.concept}</p>
                  <H>When to use it</H>
                  <p>{p.whenToUse}</p>
                  <H>Signals in the problem statement</H>
                  <Bullets items={p.signals} />
                  <H>Recognition strategy</H>
                  <p>{p.recognition}</p>
                  <H>Template</H>
                  <pre tabIndex={0} className="overflow-x-auto rounded-lg border border-line bg-bg p-3 font-mono text-xs leading-relaxed">{p.template}</pre>
                  <H>Common mistakes</H>
                  <Bullets items={p.mistakes} />
                  <H>Complexity</H>
                  <p>{p.complexity}</p>
                  <H>Problems</H>
                  <ul className="flex flex-wrap gap-2">
                    {problems.map((x) => (
                      <li key={x.id}>
                        <Link href={`/dsa/${x.id}`} className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 hover:border-primary/60">
                          {x.title} <Badge tone={toneFor(x.difficulty)}>{x.difficulty}</Badge>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </details>
            </Card>
          );
        })}
      </div>
    </>
  );
}
