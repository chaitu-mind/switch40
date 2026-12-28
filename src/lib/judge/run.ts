import type { JudgeSpec, TestCase } from "@/content/types";
import type { Language } from "@/domain/schema";
import type { CaseResult } from "./core";

export const TIME_LIMIT_MS = 5000;

/**
 * Runs code in a throwaway Web Worker so an infinite loop can be terminated.
 * The worker cannot touch the page or localStorage.
 */
export async function runInWorker(code: string, language: Language, entry: string, judge: JudgeSpec, tests: TestCase[]): Promise<CaseResult[]> {
  let js = code;
  if (language === "typescript") {
    const { stripTypes } = await import("./transpile");
    js = stripTypes(code); // throws SyntaxError with a line number
  }
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    const done = () => {
      clearTimeout(timer);
      worker.terminate();
    };
    const timer = setTimeout(() => {
      done();
      reject(new Error(`Time limit exceeded (${TIME_LIMIT_MS / 1000}s). Check for an infinite loop.`));
    }, TIME_LIMIT_MS);
    worker.onmessage = (e: MessageEvent<CaseResult[]>) => {
      done();
      resolve(e.data);
    };
    worker.onerror = (e) => {
      done();
      reject(new Error(e.message || "The code runner failed to start."));
    };
    worker.postMessage([js, entry, judge, tests]);
  });
}
