"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Select, Textarea } from "@/components/ui/field";
import { ConfirmButton } from "@/components/ui/misc";
import type { Problem } from "@/content/types";
import { emptyProblemProgress, LANGUAGES, type Language } from "@/domain/schema";
import type { CaseResult } from "@/lib/judge/core";
import { runInWorker } from "@/lib/judge/run";
import { stripTypes } from "@/lib/judge/transpile";
import { patchProblem } from "@/lib/store/actions";
import { useData } from "@/lib/store/hooks";
import { update } from "@/lib/store/store";
import { cn } from "@/lib/utils";

export interface RunSummary {
  passed: number;
  total: number;
}

const show = (v: unknown) => JSON.stringify(v) ?? "undefined";

const TYPE_HINTS: Record<string, string> = {
  list: "ListNode { val, next } is provided: new ListNode(val, next).",
  lists: "ListNode { val, next } is provided: new ListNode(val, next).",
  cycle: "ListNode { val, next } is provided.",
  tree: "TreeNode { val, left, right } is provided: new TreeNode(val, left, right).",
  graph: "GraphNode { val, neighbors } is provided: new GraphNode(val).",
  randomList: "RandomNode { val, next, random } is provided: new RandomNode(val).",
};

export function CodeWorkspace({ problem, onRun }: { problem: Problem; onRun: (s: RunSummary) => void }) {
  const data = useData();
  const progress = data.problems[problem.id] ?? emptyProblemProgress();
  const language = data.settings.language;
  const starter = language === "typescript" ? problem.starter : stripTypes(problem.starter);
  const code = progress.code[language] ?? starter;
  const [results, setResults] = useState<{ cases: CaseResult[]; custom: boolean } | null>(null);
  const [error, setError] = useState("");
  const [running, setRunning] = useState(false);
  const escaped = useRef(false);
  const codec = [...(problem.judge.args ?? []), problem.judge.output].find((c) => c && TYPE_HINTS[c]);

  const setCode = (next: string) => patchProblem(problem.id, { code: { ...progress.code, [language]: next } });

  async function run(custom: boolean) {
    setRunning(true);
    setError("");
    setResults(null);
    try {
      let tests = problem.tests;
      if (custom) {
        const args: unknown = JSON.parse(progress.customInput);
        if (!Array.isArray(args)) throw new Error("Custom input must be a JSON array of arguments.");
        // The reference solution supplies the expected output.
        const [reference] = await runInWorker(problem.solution, "typescript", problem.entry, problem.judge, [{ args, expected: null }]);
        if (reference.error) throw new Error(`The input does not fit this problem: ${reference.error}`);
        tests = [{ args, expected: reference.actual }];
      }
      const cases = await runInWorker(code, language, problem.entry, problem.judge, tests);
      setResults({ cases, custom });
      if (!custom) onRun({ passed: cases.filter((c) => c.pass).length, total: cases.length });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setRunning(false);
    }
  }

  const passed = results?.cases.filter((c) => c.pass).length ?? 0;

  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <CardTitle className="mb-0">Coding workspace</CardTitle>
        <div className="flex gap-2">
          <Select
            aria-label="Language"
            className="w-36"
            value={language}
            options={LANGUAGES.map((l) => ({ value: l, label: l === "typescript" ? "TypeScript" : "JavaScript" }))}
            onChange={(e) => update((d) => ({ ...d, settings: { ...d.settings, language: e.target.value as Language } }))}
          />
          <ConfirmButton confirmLabel="Discard my code" onConfirm={() => setCode(starter)}>Reset</ConfirmButton>
        </div>
      </div>

      {codec && <p className="mb-2 text-xs text-muted">{TYPE_HINTS[codec]}</p>}
      <textarea
        aria-label="Code editor"
        aria-describedby="editor-help"
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
            e.preventDefault();
            void run(false);
          } else if (e.key === "Escape") escaped.current = true;
          else if (e.key === "Tab" && !e.shiftKey && !escaped.current) {
            e.preventDefault();
            // execCommand keeps the native undo stack intact.
            document.execCommand("insertText", false, "  ");
          } else escaped.current = false;
        }}
        className="h-80 w-full resize-y rounded-lg border border-line bg-bg p-3 font-mono text-[13px] leading-relaxed whitespace-pre"
      />
      <p id="editor-help" className="mt-1 text-xs text-muted">
        Ctrl/⌘+Enter runs tests. Press Esc then Tab to leave the editor. TypeScript types are removed, not checked.
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="primary" disabled={running} onClick={() => run(false)}>
          <Play className="size-4" /> {running ? "Running…" : `Run ${problem.tests.length} tests`}
        </Button>
      </div>

      <details className="mt-3">
        <summary className="cursor-pointer text-sm text-muted">Custom input</summary>
        <p className="mt-2 text-xs text-muted">
          A JSON array of arguments, for example <code className="font-mono">{show(problem.tests[0].args)}</code>. Output is compared with the reference solution.
        </p>
        <Textarea aria-label="Custom input" className="mt-1 font-mono" value={progress.customInput} onChange={(e) => patchProblem(problem.id, { customInput: e.target.value })} />
        <Button className="mt-2" size="sm" disabled={running || !progress.customInput.trim()} onClick={() => run(true)}>
          Run custom input
        </Button>
      </details>

      <div aria-live="polite">
        {error && <p role="alert" className="mt-3 rounded-lg border border-bad/40 p-3 font-mono text-xs whitespace-pre-wrap text-bad">{error}</p>}
        {results && (
          <div className="mt-3 space-y-2">
            <p className={cn("text-sm font-semibold", passed === results.cases.length ? "text-good" : "text-bad")}>
              {passed} of {results.cases.length} {results.custom ? "custom case" : "tests"} passed
            </p>
            {results.cases.map((c, i) => (
              <div key={i} className={cn("rounded-lg border p-2 font-mono text-xs break-all", c.pass ? "border-good/30" : "border-bad/40")}>
                <p className={c.pass ? "text-good" : "text-bad"}>{c.pass ? "Passed" : "Failed"} · case {i + 1} · {c.ms.toFixed(1)} ms</p>
                <p>input: {c.args.map(show).join(", ")}</p>
                <p>expected: {show(c.expected)}</p>
                {c.error ? <p className="text-bad">{c.error}</p> : <p>actual: {show(c.actual)}</p>}
                {c.logs.length > 0 && <pre className="mt-1 whitespace-pre-wrap text-muted">{c.logs.join("\n")}</pre>}
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
