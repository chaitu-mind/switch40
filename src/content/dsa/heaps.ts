import { P } from "./build";

const T = "Heaps";

/** Included in solutions because JavaScript has no built-in priority queue. */
const HEAP = `class Heap<T> {
  private a: T[] = [];
  constructor(private cmp: (x: T, y: T) => number) {}
  size(): number {
    return this.a.length;
  }
  peek(): T {
    return this.a[0];
  }
  push(v: T): void {
    const a = this.a;
    let i = a.push(v) - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.cmp(a[i], a[p]) >= 0) break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop(): T {
    const a = this.a;
    const top = a[0];
    const last = a.pop()!;
    if (a.length) {
      a[0] = last;
      let i = 0;
      while (true) {
        let m = i;
        for (const c of [2 * i + 1, 2 * i + 2]) if (c < a.length && this.cmp(a[c], a[m]) < 0) m = c;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return top;
  }
}`;

export const heapSource = HEAP;

export const heaps = [
  P("kth-largest-element", "Kth Largest Element in an Array", "M", 0, T, "heap",
    "Return the k-th largest value (by sorted position, duplicates counted).",
    "1 ≤ k ≤ n ≤ 10^5", "Duplicates | k = 1 or k = n",
    ["You only need to keep the k biggest seen so far.", "A min-heap of size k.", "Push each value; pop when size exceeds k; the top is the answer."],
    "Size-k min-heap (quickselect is the average O(n) alternative).", ["O(n log k)", "O(k)"],
    "Using a max-heap of all n when k is small | Treating it as k-th distinct",
    "top-k-frequent-elements k-closest-points",
`${HEAP}

function findKthLargest(nums: number[], k: number): number {
  const h = new Heap<number>((a, b) => a - b);
  for (const x of nums) {
    h.push(x);
    if (h.size() > k) h.pop();
  }
  return h.peek();
}`, [[[[3, 2, 1, 5, 6, 4], 2], 5], [[[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], 4]]),

  P("k-closest-points", "K Closest Points to Origin", "M", 1, T, "heap",
    "Return the k points nearest to (0,0), in any order.",
    "1 ≤ k ≤ n ≤ 10^4", "Ties at equal distance are not ambiguous in the input",
    ["Squared distance preserves ordering.", "A max-heap of size k.", "Evict the farthest when size exceeds k."],
    "Size-k max-heap by squared distance.", ["O(n log k)", "O(k)"],
    "Computing square roots unnecessarily",
    "kth-largest-element",
`${HEAP}

function kClosest(points: number[][], k: number): number[][] {
  const d = (p: number[]) => p[0] * p[0] + p[1] * p[1];
  const h = new Heap<number[]>((a, b) => d(b) - d(a));
  for (const p of points) {
    h.push(p);
    if (h.size() > k) h.pop();
  }
  const out: number[][] = [];
  while (h.size()) out.push(h.pop());
  return out;
}`, [[[[[1, 3], [-2, 2]], 1], [[-2, 2]]], [[[[3, 3], [5, -1], [-2, 4]], 2], [[3, 3], [-2, 4]]]], { judge: { compare: "set" } }),

  P("find-median-from-data-stream", "Find Median from Data Stream", "H", 1, T, "heap",
    "Design a structure that accepts numbers one at a time and reports the median of all so far.",
    "up to 5×10^4 operations | findMedian is called after at least one add", "Even and odd counts | Negative values",
    ["The median is the boundary between the lower and upper halves.", "A max-heap for the low half and a min-heap for the high half.", "Always push through one heap into the other, then rebalance sizes."],
    "Two balanced heaps.", ["O(log n) add, O(1) query", "O(n)"],
    "Letting sizes differ by more than one | Sorting on every query",
    "median-of-two-sorted-arrays kth-largest-element",
`${HEAP}

class MedianFinder {
  private low = new Heap<number>((a, b) => b - a);
  private high = new Heap<number>((a, b) => a - b);
  addNum(num: number): void {
    this.low.push(num);
    this.high.push(this.low.pop());
    if (this.high.size() > this.low.size()) this.low.push(this.high.pop());
  }
  findMedian(): number {
    return this.low.size() > this.high.size() ? this.low.peek() : (this.low.peek() + this.high.peek()) / 2;
  }
}`.replace(/^/, ""), [[[["MedianFinder", "addNum", "addNum", "findMedian", "addNum", "findMedian"], [[], [1], [2], [], [3], []]], [null, null, null, 1.5, null, 2]]], { judge: { design: true } }),

  P("task-scheduler", "Task Scheduler", "M", 1, T, "greedy",
    "Each task takes one unit; identical tasks need n idle or other units between them. Return the minimum total time.",
    "1 ≤ tasks ≤ 10^4 | 0 ≤ n ≤ 100 | tasks are capital letters", "n = 0 | Several tasks tie for most frequent",
    ["The most frequent task dictates a frame.", "Count frequencies.", "answer = max(length, (maxCount-1)·(n+1) + number of tasks with maxCount)."],
    "Counting formula.", ["O(m)", "O(1)"],
    "Forgetting the max with the task count",
    "top-k-frequent-elements",
`function leastInterval(tasks: string[], n: number): number {
  const count: Record<string, number> = {};
  for (const t of tasks) count[t] = (count[t] ?? 0) + 1;
  const values = Object.values(count);
  const top = Math.max(...values);
  const ties = values.filter((v) => v === top).length;
  return Math.max(tasks.length, (top - 1) * (n + 1) + ties);
}`, [[[["A", "A", "A", "B", "B", "B"], 2], 8], [[["A", "C", "A", "B", "D", "B"], 1], 6], [[["A", "A", "A", "B", "B", "B"], 0], 6]], { secondary: "Greedy" }),

  P("merge-k-sorted-lists", "Merge K Sorted Lists", "H", 1, T, "heap",
    "Merge k sorted linked lists into one sorted list.",
    "0 ≤ k ≤ 10^4 | total nodes ≤ 10^4", "No lists | Some lists empty",
    ["The next output node is the smallest of the k heads.", "A min-heap of heads.", "Pop the smallest and push its successor."],
    "Min-heap over list heads.", ["O(N log k)", "O(k)"],
    "Pushing null nodes | Merging one list at a time (O(Nk))",
    "merge-two-sorted-lists",
`${HEAP}

function mergeKLists(lists: (ListNode | null)[]): ListNode | null {
  const h = new Heap<ListNode>((a, b) => a.val - b.val);
  for (const l of lists) if (l) h.push(l);
  const dummy = new ListNode();
  let tail = dummy;
  while (h.size()) {
    const node = h.pop();
    tail = tail.next = node;
    if (node.next) h.push(node.next);
  }
  return dummy.next;
}`, [[[[[1, 4, 5], [1, 3, 4], [2, 6]]], [1, 1, 2, 3, 4, 4, 5, 6]], [[[]], []], [[[[]]], []]], { judge: { args: ["lists"], output: "list" }, secondary: "Linked Lists" }),

  P("last-stone-weight", "Last Stone Weight", "E", 2, T, "heap",
    "Repeatedly smash the two heaviest stones; the difference survives. Return the final weight or 0.",
    "1 ≤ stones ≤ 30", "All equal | Single stone",
    ["You repeatedly need the two largest.", "A max-heap.", "Push back the difference when non-zero."],
    "Max-heap simulation.", ["O(n log n)", "O(n)"],
    "Re-sorting the whole array every round",
    "kth-largest-element",
`${HEAP}

function lastStoneWeight(stones: number[]): number {
  const h = new Heap<number>((a, b) => b - a);
  stones.forEach((s) => h.push(s));
  while (h.size() > 1) {
    const diff = h.pop() - h.pop();
    if (diff) h.push(diff);
  }
  return h.size() ? h.peek() : 0;
}`, [[[[2, 7, 4, 1, 8, 1]], 1], [[[2, 2]], 0], [[[3]], 3]]),
];
