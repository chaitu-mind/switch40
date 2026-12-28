/**
 * Test harness shared by the browser Web Worker and the unit tests.
 * It receives plain JavaScript (types already stripped).
 */
import type { Codec, JudgeSpec, TestCase } from "@/content/types";

export class ListNode {
  constructor(public val: number = 0, public next: ListNode | null = null) {}
}
export class TreeNode {
  constructor(public val: number = 0, public left: TreeNode | null = null, public right: TreeNode | null = null) {}
}
export class GraphNode {
  constructor(public val: number = 0, public neighbors: GraphNode[] = []) {}
}
export class RandomNode {
  next: RandomNode | null = null;
  random: RandomNode | null = null;
  constructor(public val: number = 0) {}
}

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;

const toList = (a: number[]): ListNode | null => a.reduceRight<ListNode | null>((next, v) => new ListNode(v, next), null);

function fromList(head: ListNode | null): number[] {
  const out: number[] = [];
  const seen = new Set<ListNode>();
  while (head) {
    if (seen.has(head)) throw new Error("Returned linked list contains a cycle");
    seen.add(head);
    out.push(head.val);
    head = head.next;
  }
  return out;
}

function toTree(a: (number | null)[]): TreeNode | null {
  if (!a.length || a[0] === null) return null;
  const root = new TreeNode(a[0]);
  const queue = [root];
  for (let i = 1; i < a.length; ) {
    const node = queue.shift()!;
    for (const side of ["left", "right"] as const) {
      const v = a[i++];
      if (v !== null && v !== undefined) queue.push((node[side] = new TreeNode(v)));
    }
  }
  return root;
}

function fromTree(root: TreeNode | null): (number | null)[] {
  const out: (number | null)[] = [];
  const queue: (TreeNode | null)[] = [root];
  for (let i = 0; i < queue.length; i++) {
    const n = queue[i];
    out.push(n ? n.val : null);
    if (n) queue.push(n.left, n.right);
    if (queue.length > 100_000) throw new Error("Returned tree is too large or cyclic");
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}

function findNode(root: TreeNode | null, val: number): TreeNode | null {
  if (!root) return null;
  return root.val === val ? root : findNode(root.left, val) ?? findNode(root.right, val);
}

function toGraph(adj: number[][]): GraphNode | null {
  const nodes = adj.map((_, i) => new GraphNode(i + 1));
  adj.forEach((ns, i) => (nodes[i].neighbors = ns.map((n) => nodes[n - 1])));
  return nodes[0] ?? null;
}

function walkGraph(start: GraphNode | null): Set<GraphNode> {
  const seen = new Set<GraphNode>(start ? [start] : []);
  for (const n of seen) n.neighbors.forEach((x) => seen.add(x));
  return seen;
}

function toRandom(a: [number, number | null][]): RandomNode | null {
  const nodes = a.map(([v]) => new RandomNode(v));
  nodes.forEach((n, i) => {
    n.next = nodes[i + 1] ?? null;
    n.random = a[i][1] === null ? null : nodes[a[i][1]!];
  });
  return nodes[0] ?? null;
}

function randomNodes(head: RandomNode | null): RandomNode[] {
  const out: RandomNode[] = [];
  for (; head && out.length < 10_000; head = head.next) out.push(head);
  return out;
}

const clone = <T>(v: T): T => (v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T));

function decode(value: Any, codec: Codec | undefined, decoded: Any[]): Any {
  switch (codec) {
    case "list":
      return toList(value);
    case "lists":
      return value.map(toList);
    case "tree":
      return toTree(value);
    case "treeNode":
      return findNode(decoded[0], value);
    case "graph":
      return toGraph(value);
    case "randomList":
      return toRandom(value);
    case "cycle": {
      const [vals, pos] = value as [number[], number];
      const head = toList(vals);
      if (head && pos >= 0) {
        const nodes: ListNode[] = [];
        for (let n: ListNode | null = head; n; n = n.next) nodes.push(n);
        nodes[nodes.length - 1].next = nodes[pos];
      }
      return head;
    }
    default:
      return clone(value);
  }
}

function encode(result: Any, spec: JudgeSpec, args: Any[]): Any {
  switch (spec.output) {
    case "list":
      return fromList(result);
    case "tree":
      return fromTree(result);
    case "nodeValue":
      return result ? result.val : null;
    case "cycleIndex": {
      let i = 0;
      const seen = new Set<ListNode>();
      for (let n: ListNode | null = args[0]; n && !seen.has(n); n = n.next, i++) {
        if (n === result) return i;
        seen.add(n);
      }
      return -1;
    }
    case "graph": {
      const original = walkGraph(args[0]);
      const copy = [...walkGraph(result)];
      if (copy.some((n) => original.has(n))) throw new Error("Result reuses original nodes; return a deep copy");
      return copy.sort((a, b) => a.val - b.val).map((n) => n.neighbors.map((x) => x.val));
    }
    case "randomList": {
      const original = new Set(randomNodes(args[0]));
      const copy = randomNodes(result);
      if (copy.some((n) => original.has(n))) throw new Error("Result reuses original nodes; return a deep copy");
      return copy.map((n) => {
        const r = n.random ? copy.indexOf(n.random) : null;
        if (r === -1) throw new Error("A random pointer leads outside the copied list");
        return [n.val, r];
      });
    }
    default:
      return result === undefined ? null : clone(result);
  }
}

const key = (v: unknown) => JSON.stringify(v);
const sortByKey = (a: unknown[]) => [...a].sort((x, y) => (key(x) < key(y) ? -1 : 1));

function matches(actual: Any, expected: Any, spec: JudgeSpec, rawArgs: Any[]): boolean {
  if (spec.check === "topoOrder") {
    const [n, pre] = rawArgs as [number, [number, number][]];
    if (!Array.isArray(actual) || actual.length !== expected.length) return false;
    if (!expected.length) return true;
    if (new Set(actual).size !== n || actual.some((v) => !Number.isInteger(v) || v < 0 || v >= n)) return false;
    const at = new Map(actual.map((v, i) => [v, i]));
    return pre.every(([course, before]) => at.get(before)! < at.get(course)!);
  }
  if (spec.check === "palindrome") {
    const s = rawArgs[0] as string;
    return (
      typeof actual === "string" &&
      actual.length === expected.length &&
      s.includes(actual) &&
      actual === [...actual].reverse().join("")
    );
  }
  switch (spec.compare) {
    case "float":
      return typeof actual === "number" && Math.abs(actual - expected) < 1e-5;
    case "set":
      return Array.isArray(actual) && key(sortByKey(actual)) === key(sortByKey(expected));
    case "deepSet": {
      const norm = (v: Any[]) => sortByKey(v.map((x) => (Array.isArray(x) ? sortByKey(x) : x)));
      return Array.isArray(actual) && key(norm(actual)) === key(norm(expected));
    }
    default:
      return key(actual) === key(expected);
  }
}

export interface CaseResult {
  pass: boolean;
  args: unknown[];
  expected: unknown;
  actual?: unknown;
  error?: string;
  logs: string[];
  ms: number;
}

/** Compiles user code and returns the named function or class. */
export function compile(js: string, entry: string, console_: Pick<Console, "log">): Any {
  const factory = new Function(
    "ListNode",
    "TreeNode",
    "GraphNode",
    "Node",
    "RandomNode",
    "console",
    `${js}\nreturn typeof ${entry} === "undefined" ? undefined : ${entry};`,
  );
  const fn = factory(ListNode, TreeNode, GraphNode, GraphNode, RandomNode, console_);
  if (typeof fn !== "function") throw new Error(`Define a function or class named "${entry}"`);
  return fn;
}

export function execute(fn: Any, rawArgs: unknown[], spec: JudgeSpec): unknown {
  if (spec.design) {
    const [ops, opArgs] = rawArgs as [string[], unknown[][]];
    const instance = new fn(...clone(opArgs[0]));
    return ops.map((op, i) => {
      if (i === 0) return null;
      if (typeof instance[op] !== "function") throw new Error(`Missing method "${op}"`);
      const r = instance[op](...clone(opArgs[i]));
      return r === undefined ? null : clone(r);
    });
  }
  const args: Any[] = [];
  rawArgs.forEach((a, i) => args.push(decode(a, spec.args?.[i], args)));
  const result = fn(...args);
  if (spec.inPlace !== undefined) {
    const mutated = args[spec.inPlace];
    if (spec.compare === "prefix") return mutated.slice(0, result);
    return spec.args?.[spec.inPlace] === "list" ? fromList(mutated) : clone(mutated);
  }
  return encode(result, spec, args);
}

export function runTests(js: string, entry: string, spec: JudgeSpec, tests: TestCase[]): CaseResult[] {
  return tests.map((t) => {
    const logs: string[] = [];
    const log = (...a: unknown[]) => {
      if (logs.length < 50) logs.push(a.map((x) => (typeof x === "string" ? x : safeString(x))).join(" "));
    };
    const started = performance.now();
    try {
      const actual = execute(compile(js, entry, { log }), t.args, spec);
      return {
        pass: matches(actual, t.expected, spec, t.args),
        args: t.args,
        expected: t.expected,
        actual,
        logs,
        ms: performance.now() - started,
      };
    } catch (e) {
      return {
        pass: false,
        args: t.args,
        expected: t.expected,
        error: e instanceof Error ? `${e.name}: ${e.message}` : String(e),
        logs,
        ms: performance.now() - started,
      };
    }
  });
}

function safeString(v: unknown): string {
  try {
    return JSON.stringify(v) ?? String(v);
  } catch {
    return String(v);
  }
}
