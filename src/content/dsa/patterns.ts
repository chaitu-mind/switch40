import type { Pattern } from "../types";

const P = (
  id: string,
  name: string,
  concept: string,
  whenToUse: string,
  signals: string,
  recognition: string,
  template: string,
  mistakes: string,
  complexity: string,
): Pattern => ({
  id,
  name,
  concept,
  whenToUse,
  signals: signals.split(" | "),
  recognition,
  template: template.trim(),
  mistakes: mistakes.split(" | "),
  complexity,
});

export const PATTERNS: Pattern[] = [
  P("hash", "Hash Map and Hash Set",
    "Trade memory for O(1) average lookup: remember what you have seen, how often, or where.",
    "Membership, counting, grouping or pairing questions on unsorted data.",
    "“have we seen” | “count”, “frequency”, “duplicate” | “group by” | pair with a given sum",
    "If a brute force repeatedly searches the same data, store that data keyed by what you search for.",
`const seen = new Map<number, number>(); // value -> index or count
for (let i = 0; i < nums.length; i++) {
  if (seen.has(target - nums[i])) return [seen.get(target - nums[i])!, i];
  seen.set(nums[i], i);
}`,
    "Using a plain object for non-string keys | Inserting before checking | Forgetting Map iteration keeps insertion order",
    "Usually O(n) time and O(n) space."),
  P("two-pointers", "Two Pointers",
    "Two indices move through data with a rule that safely discards possibilities.",
    "Sorted arrays, palindromes, pairs, and in-place compaction.",
    "sorted input | “in place”, “O(1) space” | pairs or triplets | compare from both ends",
    "Ask: can moving one pointer never lose the answer? If yes, you can skip the quadratic search.",
`let l = 0, r = a.length - 1;
while (l < r) {
  const value = evaluate(a[l], a[r]);
  if (value === target) return [l, r];
  if (value < target) l++;
  else r--;
}`,
    "No proof for which pointer to move | Not skipping duplicates | Using l <= r when a pair needs two elements",
    "O(n) after sorting; O(n log n) including the sort."),
  P("sliding-window", "Sliding Window",
    "Maintain a contiguous range and update its state incrementally: expand right, shrink left while the rule is broken (or while it holds, for minimum windows).",
    "Longest, shortest or counted contiguous substrings and subarrays.",
    "“substring” or “subarray” | “longest/shortest … such that” | “at most k” | fixed length k",
    "Check monotonicity: adding elements should only move the window toward one side of validity. Negative numbers usually break it.",
`let left = 0, best = 0;
const state = new Map<string, number>();
for (let right = 0; right < s.length; right++) {
  add(state, s[right]);
  while (invalid(state)) remove(state, s[left++]);
  best = Math.max(best, right - left + 1);
}`,
    "if instead of while when shrinking | Measuring the window before restoring validity | Applying it to sums with negatives",
    "O(n): each index enters and leaves once."),
  P("prefix-sum", "Prefix Sum",
    "Precompute cumulative values so any range is a difference of two prefixes.",
    "Repeated range queries, or counting subarrays with a target sum.",
    "“sum of subarray equals k” | many range queries | values may be negative | product/sum except self",
    "Rewrite the condition on a range as a condition on two prefixes, then look up the needed earlier prefix.",
`const count = new Map<number, number>([[0, 1]]);
let prefix = 0, total = 0;
for (const x of nums) {
  prefix += x;
  total += count.get(prefix - k) ?? 0;
  count.set(prefix, (count.get(prefix) ?? 0) + 1);
}`,
    "Forgetting the empty prefix | Off-by-one in prefix[j] - prefix[i-1]",
    "O(n) build, O(1) per query."),
  P("binary-search", "Binary Search",
    "Halve a search space that has a monotonic true/false boundary. The space may be indices or possible answers.",
    "Sorted data, or “smallest value that works”.",
    "sorted or rotated | “minimum capacity/speed such that” | large numeric range | O(log n) required",
    "Define feasible(x). If it flips once from false to true, search for the first true.",
`let lo = minAnswer, hi = maxAnswer;
while (lo < hi) {
  const mid = Math.floor((lo + hi) / 2);
  if (feasible(mid)) hi = mid;
  else lo = mid + 1;
}
return lo;`,
    "lo = mid without rounding up | Wrong initial bounds | Mixing inclusive and exclusive conventions",
    "O(log range) checks, each costing the feasibility test."),
  P("sorting", "Sorting",
    "Order the data so that neighbours carry the information you need.",
    "Grouping, overlap detection, greedy choices, or enabling two pointers.",
    "order of input is irrelevant | closest or overlapping items | O(n log n) acceptable",
    "Ask what becomes a local check once sorted, and by which key.",
`const sorted = [...items].sort((a, b) => a.key - b.key); // always pass a comparator
for (let i = 1; i < sorted.length; i++) visit(sorted[i - 1], sorted[i]);`,
    "Default sort compares strings | Mutating the input | Sorting when indices must be preserved",
    "O(n log n) time."),
  P("fast-slow", "Fast and Slow Pointers",
    "Two pointers at different speeds or with a fixed gap expose cycles, middles and positions from the end.",
    "Linked lists and sequences defined by a next function.",
    "cycle | middle of list | n-th from end | O(1) space on a linked list",
    "When you cannot index backwards, encode the distance as the gap between pointers.",
`let slow = head, fast = head;
while (fast && fast.next) {
  slow = slow!.next;
  fast = fast.next.next;
  if (slow === fast) return true;
}
return false;`,
    "Missing fast.next check | Comparing values instead of nodes",
    "O(n) time, O(1) space."),
  P("stack", "Stack and Monotonic Stack",
    "Last-in-first-out handles nesting; a monotonic stack keeps unresolved items in order so each is answered once.",
    "Matching pairs, parsing, next greater or smaller element, histogram areas.",
    "nested structure | “next warmer/greater” | span or visible items | undo",
    "If an element waits for the first later element that beats it, push indices and pop when beaten.",
`const st: number[] = []; // indices, values decreasing
for (let i = 0; i < a.length; i++) {
  while (st.length && a[i] > a[st[st.length - 1]]) answer[st.pop()!] = i;
  st.push(i);
}`,
    "Storing values when you need distances | Not handling leftovers | Wrong strictness with equal values",
    "O(n): each index is pushed and popped at most once."),
  P("queue", "Queue and Deque",
    "First-in-first-out for processing in arrival order; a deque also evicts from the back to keep a window's candidates.",
    "Level-order work, simulations, sliding window extremes.",
    "“in order of arrival” | maximum of each window | recent events",
    "For window maxima, drop dominated candidates from the back and expired ones from the front.",
`const q: number[] = [];
let head = 0; // avoid O(n) shift()
for (let i = 0; i < a.length; i++) {
  while (q.length > head && a[q[q.length - 1]] <= a[i]) q.pop();
  q.push(i);
  if (q[head] <= i - k) head++;
  if (i >= k - 1) out.push(a[q[head]]);
}`,
    "Array.shift in hot loops | Forgetting to expire indices",
    "O(n) amortised."),
  P("linked-list", "Linked List Manipulation",
    "Rewire next pointers carefully, usually with a dummy head and explicit previous/current references.",
    "Reversal, merging, reordering, constant-time removal.",
    "in-place list change | head may change | merge lists",
    "Draw three nodes and write the order of pointer assignments before coding.",
`const dummy = new ListNode(0, head);
let prev = dummy, cur = head;
while (cur) {
  const next = cur.next; // save before rewiring
  // ...modify links...
  prev = cur;
  cur = next;
}
return dummy.next;`,
    "Losing the next reference | Creating accidental cycles | Special-casing the head instead of using a dummy",
    "O(n) time, O(1) space."),
  P("tree-traversal", "Tree DFS and BFS",
    "DFS solves a node from its children (or passes context down); BFS processes level by level.",
    "Heights, paths, comparisons, views and level grouping.",
    "“depth”, “path”, “subtree” | “level by level”, “nearest” | structure comparison",
    "Decide what each call returns to its parent versus what it records globally.",
`function dfs(node: TreeNode | null): number {
  if (!node) return 0;
  const left = dfs(node.left);
  const right = dfs(node.right);
  best = Math.max(best, left + right); // global answer
  return 1 + Math.max(left, right);    // value for parent
}`,
    "Wrong null base case | Returning the global answer to the parent | Stack depth on skewed trees",
    "O(n) time, O(h) space for DFS, O(width) for BFS."),
  P("bst", "BST Operations",
    "Left values are smaller and right values larger, recursively; in-order traversal is sorted.",
    "Ordered lookup, validation, k-th element, range queries.",
    "“binary search tree” | k-th smallest | closest value",
    "Use ordering to discard a whole subtree, or carry (min, max) bounds.",
`while (node) {
  if (target < node.val) node = node.left;
  else if (target > node.val) node = node.right;
  else return node;
}`,
    "Validating only immediate children | Mishandling duplicates",
    "O(h): O(log n) balanced, O(n) skewed."),
  P("heap", "Heap and Priority Queue",
    "A heap returns the current minimum or maximum in O(log n). JavaScript has none built in: write a small one.",
    "Top-k, merging sorted streams, running median, scheduling.",
    "“k largest/closest/most frequent” | repeatedly take the best | streaming data",
    "For k largest keep a min-heap of size k, so the weakest is easy to evict.",
`const heap = new Heap<number>((a, b) => a - b); // min-heap
for (const x of nums) {
  heap.push(x);
  if (heap.size() > k) heap.pop();
}
return heap.peek(); // k-th largest`,
    "Reversed comparator | Sorting inside a loop instead of using a heap",
    "O(n log k) for top-k."),
  P("graph-traversal", "Graph DFS and BFS",
    "Visit connected nodes exactly once. BFS finds shortest paths in unweighted graphs.",
    "Grids, components, reachability, spreading processes.",
    "grid of cells | “connected”, “islands” | “fewest steps” | several simultaneous sources",
    "Name the nodes and edges first; then choose DFS for connectivity or BFS for distance.",
`const seen = new Set([start]);
let frontier = [start];
for (let dist = 0; frontier.length; dist++) {
  const next = [];
  for (const node of frontier)
    for (const nb of neighbours(node))
      if (!seen.has(nb)) { seen.add(nb); next.push(nb); }
  frontier = next;
}`,
    "Marking visited on dequeue instead of enqueue | Deep recursion on large grids",
    "O(V + E)."),
  P("topo-sort", "Topological Sorting",
    "Order a directed acyclic graph so every edge points forward; failure to order everything proves a cycle.",
    "Prerequisites, build order, dependency resolution.",
    "“prerequisite”, “depends on” | valid ordering | detect circular dependency",
    "Count incoming edges and repeatedly remove nodes with none.",
`const queue = indegree.flatMap((d, i) => (d === 0 ? [i] : []));
for (let i = 0; i < queue.length; i++)
  for (const next of adj[queue[i]])
    if (--indegree[next] === 0) queue.push(next);
return queue.length === n ? queue : []; // [] means cycle`,
    "Edge direction flipped | Forgetting isolated nodes",
    "O(V + E)."),
  P("union-find", "Union Find",
    "Disjoint sets with path compression answer “are these connected?” as edges arrive.",
    "Components, cycle detection in undirected graphs, merging groups.",
    "edges added one at a time | “same group” | redundant edge",
    "If you only need connectivity (not paths), union-find beats repeated traversal.",
`const parent = Array.from({ length: n }, (_, i) => i);
const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
function union(a: number, b: number): boolean {
  const x = find(a), y = find(b);
  if (x === y) return false; // already connected
  parent[x] = y;
  return true;
}`,
    "Comparing parent[a] instead of find(a) | Using it for directed cycles",
    "Near O(1) amortised per operation with compression and ranking."),
  P("dijkstra", "Dijkstra",
    "Expand the closest unfinished node first; correct for non-negative edge weights.",
    "Shortest or cheapest path in a weighted graph.",
    "weighted edges | “minimum time/cost to reach” | no negative weights",
    "Weights differ, so BFS is not enough. Use a min-heap keyed by distance.",
`const dist = new Map<number, number>();
heap.push([0, source]);
while (heap.size()) {
  const [d, u] = heap.pop();
  if (dist.has(u)) continue;
  dist.set(u, d);
  for (const [v, w] of adj[u]) if (!dist.has(v)) heap.push([d + w, v]);
}`,
    "Negative weights | Processing stale heap entries",
    "O(E log V)."),
  P("recursion", "Recursion",
    "Solve a problem in terms of smaller instances with a clear base case.",
    "Self-similar structures, divide and conquer, parsing.",
    "nested or hierarchical data | definition refers to itself",
    "State what the function returns for any input, trust it for smaller inputs, then combine.",
`function solve(input) {
  if (isBase(input)) return baseValue;
  return combine(split(input).map(solve));
}`,
    "Missing base case | Repeating overlapping subproblems without memoisation | Stack overflow",
    "Derive from the recurrence; space includes the call stack."),
  P("backtracking", "Backtracking",
    "Build a candidate step by step, undo, and try the next; prune branches that cannot succeed.",
    "Enumerate subsets, permutations, combinations, board placements.",
    "“all possible” | small n (≤ ~20) | constraints to satisfy",
    "Choose, explore, unchoose. Decide what defines a position and which choices remain.",
`const out: number[][] = [], path: number[] = [];
function go(start: number) {
  if (isComplete(path)) out.push([...path]);
  for (let i = start; i < choices.length; i++) {
    path.push(choices[i]);
    go(i + 1);
    path.pop();
  }
}`,
    "Pushing path without copying | Not undoing state | Duplicate results from unsorted input",
    "Exponential; state the branching factor and depth."),
  P("greedy", "Greedy",
    "Commit to the locally best choice when an exchange argument shows it is never worse.",
    "Scheduling, reachability, single-pass optimisation.",
    "“minimum number of …” | one-pass feels possible | sorting by end or ratio helps",
    "Try to construct a counterexample first. If you cannot, explain the exchange argument aloud.",
`items.sort(byBestCriterion);
for (const item of items) if (compatible(item, chosen)) take(item);`,
    "Assuming greedy works without justification | Wrong sort key",
    "Usually O(n) or O(n log n)."),
  P("dp", "Dynamic Programming",
    "Overlapping subproblems with optimal substructure: define a state, a transition and base cases.",
    "Counting ways, min/max cost, feasibility with repeated choices.",
    "“number of ways” | “minimum/maximum” | choices affect later choices | exponential brute force",
    "Write the recursive brute force, memoise it, then convert to bottom-up and shrink the space.",
`const memo = new Map<string, number>();
function solve(i: number, remaining: number): number {
  const key = i + ":" + remaining;
  if (memo.has(key)) return memo.get(key)!;
  const value = best(skip(i, remaining), take(i, remaining));
  memo.set(key, value);
  return value;
}`,
    "Vague state definition | Wrong iteration order | Missing base cases",
    "States × work per transition."),
  P("bit", "Bit Manipulation",
    "Operate on the binary representation: XOR cancels pairs, n & (n-1) drops the lowest set bit.",
    "Parity, unique elements, flags, subsets as masks.",
    "“appears twice” | power of two | O(1) space | 32-bit",
    "Ask which bitwise identity removes the unwanted information.",
`x & 1          // odd?
x & (x - 1)    // clear lowest set bit
a ^ b ^ a      // === b
(1 << i) & mask // is element i in the set?
x >>> 0        // interpret as unsigned 32-bit`,
    "Signed shifts producing negatives | Operator precedence with ===",
    "Usually O(n) or O(bits)."),
  P("intervals", "Interval Processing",
    "Sort by start (merging) or end (selecting), then sweep, comparing with the last boundary.",
    "Meetings, bookings, overlap, coverage.",
    "[start, end] pairs | overlap | rooms or resources needed",
    "Merging: sort by start. Maximum non-overlapping: sort by end. Peak concurrency: separate start and end arrays.",
`intervals.sort((a, b) => a[0] - b[0]);
const merged = [intervals[0]];
for (const [s, e] of intervals.slice(1)) {
  const last = merged[merged.length - 1];
  if (s <= last[1]) last[1] = Math.max(last[1], e);
  else merged.push([s, e]);
}`,
    "Unclear whether touching ends overlap | Sorting by the wrong end",
    "O(n log n)."),
];

export const PATTERN_BY_ID = new Map(PATTERNS.map((p) => [p.id, p]));
