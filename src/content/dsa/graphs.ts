import { P } from "./build";
import { heapSource as HEAP } from "./heaps";

const T = "Graphs";

export const graphs = [
  P("number-of-islands", "Number of Islands", "M", 0, T, "graph-traversal",
    "Count groups of '1' cells connected horizontally or vertically in a grid of '1' and '0'.",
    "1 ≤ rows, cols ≤ 300", "All water | All land | Diagonals do not connect",
    ["Each island is a connected component.", "DFS or BFS flood fill.", "On finding land, count one and sink the whole component."],
    "Flood fill from every unvisited land cell.", ["O(mn)", "O(mn)"],
    "Not marking visited before recursing | Connecting diagonals",
    "max-area-of-island rotting-oranges number-of-connected-components",
`function numIslands(grid: string[][]): number {
  const sink = (r: number, c: number) => {
    if (grid[r]?.[c] !== "1") return;
    grid[r][c] = "0";
    sink(r + 1, c);
    sink(r - 1, c);
    sink(r, c + 1);
    sink(r, c - 1);
  };
  let count = 0;
  for (let r = 0; r < grid.length; r++)
    for (let c = 0; c < grid[0].length; c++)
      if (grid[r][c] === "1") {
        count++;
        sink(r, c);
      }
  return count;
}`, [[[[["1", "1", "0"], ["1", "0", "0"], ["0", "0", "1"]]], 2], [[[["0"]]], 0]]),

  P("clone-graph", "Clone Graph", "M", 0, T, "graph-traversal",
    "Deep copy a connected undirected graph. Test input is an adjacency list for nodes 1..n. Construct nodes with new GraphNode(val).",
    "0 ≤ nodes ≤ 100 | no self-loops or repeated edges", "Empty graph | Single node | Cycles",
    ["Cycles mean you must remember what you already copied.", "Map original node to clone.", "Create and store the clone before visiting neighbours."],
    "DFS with a clone map.", ["O(V + E)", "O(V)"],
    "Storing the clone after recursion, which loops forever",
    "copy-list-with-random-pointer number-of-islands",
`function cloneGraph(node: GraphNode | null): GraphNode | null {
  const copies = new Map<GraphNode, GraphNode>();
  const dfs = (n: GraphNode): GraphNode => {
    const found = copies.get(n);
    if (found) return found;
    const copy = new GraphNode(n.val);
    copies.set(n, copy);
    copy.neighbors = n.neighbors.map(dfs);
    return copy;
  };
  return node ? dfs(node) : null;
}`, [[[[[2, 4], [1, 3], [2, 4], [1, 3]]], [[2, 4], [1, 3], [2, 4], [1, 3]]], [[[[]]], [[]]], [[[]], []]], { judge: { args: ["graph"], output: "graph" } }),

  P("max-area-of-island", "Max Area of Island", "M", 1, T, "graph-traversal",
    "Return the size of the largest 4-directionally connected group of 1s, or 0.",
    "1 ≤ rows, cols ≤ 50", "No land",
    ["Same traversal as counting islands.", "Have DFS return a size.", "1 + the four recursive results."],
    "Flood fill returning area.", ["O(mn)", "O(mn)"],
    "Resetting the area inside recursion",
    "number-of-islands",
`function maxAreaOfIsland(grid: number[][]): number {
  const area = (r: number, c: number): number => {
    if (grid[r]?.[c] !== 1) return 0;
    grid[r][c] = 0;
    return 1 + area(r + 1, c) + area(r - 1, c) + area(r, c + 1) + area(r, c - 1);
  };
  let best = 0;
  for (let r = 0; r < grid.length; r++)
    for (let c = 0; c < grid[0].length; c++) best = Math.max(best, area(r, c));
  return best;
}`, [[[[[0, 1, 1], [0, 1, 0], [1, 0, 0]]], 3], [[[[0, 0, 0]]], 0]]),

  P("pacific-atlantic-water-flow", "Pacific Atlantic Water Flow", "M", 2, T, "graph-traversal",
    "Water flows to equal or lower neighbours. The top and left edges touch one ocean, the bottom and right another. Return cells that can reach both.",
    "1 ≤ rows, cols ≤ 200", "Single cell | Flat grid",
    ["Search backwards from each ocean.", "Two visited sets.", "From the border move uphill or level; intersect the two sets."],
    "Reverse multi-source DFS.", ["O(mn)", "O(mn)"],
    "Running a search from every cell (O(m²n²))",
    "number-of-islands rotting-oranges",
`function pacificAtlantic(heights: number[][]): number[][] {
  const R = heights.length;
  const C = heights[0].length;
  const reach = (starts: [number, number][]) => {
    const seen = new Set<number>();
    const stack = [...starts];
    for (const [r, c] of starts) seen.add(r * C + c);
    while (stack.length) {
      const [r, c] = stack.pop()!;
      for (const [y, x] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (y < 0 || x < 0 || y >= R || x >= C || seen.has(y * C + x) || heights[y][x] < heights[r][c]) continue;
        seen.add(y * C + x);
        stack.push([y, x]);
      }
    }
    return seen;
  };
  const pac: [number, number][] = [];
  const atl: [number, number][] = [];
  for (let r = 0; r < R; r++) {
    pac.push([r, 0]);
    atl.push([r, C - 1]);
  }
  for (let c = 0; c < C; c++) {
    pac.push([0, c]);
    atl.push([R - 1, c]);
  }
  const a = reach(pac);
  const b = reach(atl);
  return [...a].filter((k) => b.has(k)).map((k) => [Math.floor(k / C), k % C]);
}`, [[[[[1, 2, 2, 3, 5], [3, 2, 3, 4, 4], [2, 4, 5, 3, 1], [6, 7, 1, 4, 5], [5, 1, 1, 2, 4]]], [[0, 4], [1, 3], [1, 4], [2, 2], [3, 0], [3, 1], [4, 0]]], [[[[1]]], [[0, 0]]]], { judge: { compare: "set" } }),

  P("rotting-oranges", "Rotting Oranges", "M", 0, T, "graph-traversal",
    "0 is empty, 1 fresh, 2 rotten. Each minute rot spreads to adjacent fresh oranges. Return minutes until none are fresh, or -1.",
    "1 ≤ rows, cols ≤ 10", "No fresh oranges at the start | Isolated fresh orange",
    ["All rotten oranges spread simultaneously.", "Multi-source BFS.", "Process one frontier per minute and count remaining fresh."],
    "Level-order multi-source BFS.", ["O(mn)", "O(mn)"],
    "Counting an extra minute after the last spread | BFS from one source at a time",
    "binary-tree-level-order-traversal number-of-islands",
`function orangesRotting(grid: number[][]): number {
  let frontier: [number, number][] = [];
  let fresh = 0;
  grid.forEach((row, r) =>
    row.forEach((v, c) => {
      if (v === 2) frontier.push([r, c]);
      if (v === 1) fresh++;
    }),
  );
  let minutes = 0;
  while (fresh && frontier.length) {
    const next: [number, number][] = [];
    for (const [r, c] of frontier)
      for (const [y, x] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]])
        if (grid[y]?.[x] === 1) {
          grid[y][x] = 2;
          fresh--;
          next.push([y, x]);
        }
    frontier = next;
    minutes++;
  }
  return fresh ? -1 : minutes;
}`, [[[[[2, 1, 1], [1, 1, 0], [0, 1, 1]]], 4], [[[[2, 1, 1], [0, 1, 1], [1, 0, 1]]], -1], [[[[0, 2]]], 0]]),

  P("course-schedule", "Course Schedule", "M", 0, T, "topo-sort",
    "Courses 0..n-1 have [course, prerequisite] pairs. Decide whether all can be completed.",
    "1 ≤ n ≤ 2000 | 0 ≤ pairs ≤ 5000", "No prerequisites | Cycle in a disconnected part",
    ["It is possible exactly when the dependency graph has no cycle.", "Adjacency list and in-degrees.", "Repeatedly take zero in-degree nodes and count them."],
    "Kahn's topological sort.", ["O(V + E)", "O(V + E)"],
    "Reversing edge direction inconsistently | Checking cycles only from node 0",
    "course-schedule-ii redundant-connection",
`function canFinish(numCourses: number, prerequisites: number[][]): boolean {
  const next: number[][] = Array.from({ length: numCourses }, () => []);
  const need = new Array<number>(numCourses).fill(0);
  for (const [c, p] of prerequisites) {
    next[p].push(c);
    need[c]++;
  }
  const q = need.flatMap((d, i) => (d === 0 ? [i] : []));
  for (let i = 0; i < q.length; i++)
    for (const c of next[q[i]]) if (--need[c] === 0) q.push(c);
  return q.length === numCourses;
}`, [[[2, [[1, 0]]], true], [[2, [[1, 0], [0, 1]]], false], [[3, []], true]]),

  P("course-schedule-ii", "Course Schedule II", "M", 1, T, "topo-sort",
    "Return a valid order in which to take all courses, or an empty array if impossible. Any valid order is accepted.",
    "1 ≤ n ≤ 2000", "Multiple valid orders | Cycle",
    ["The order of removal in topological sort is an answer.", "In-degree queue.", "If fewer than n nodes are output there is a cycle."],
    "Kahn's algorithm returning the order.", ["O(V + E)", "O(V + E)"],
    "Returning a partial order on a cycle",
    "course-schedule",
`function findOrder(numCourses: number, prerequisites: number[][]): number[] {
  const next: number[][] = Array.from({ length: numCourses }, () => []);
  const need = new Array<number>(numCourses).fill(0);
  for (const [c, p] of prerequisites) {
    next[p].push(c);
    need[c]++;
  }
  const q = need.flatMap((d, i) => (d === 0 ? [i] : []));
  for (let i = 0; i < q.length; i++)
    for (const c of next[q[i]]) if (--need[c] === 0) q.push(c);
  return q.length === numCourses ? q : [];
}`, [[[2, [[1, 0]]], [0, 1]], [[4, [[1, 0], [2, 0], [3, 1], [3, 2]]], [0, 1, 2, 3]], [[2, [[1, 0], [0, 1]]], []]], { judge: { check: "topoOrder" } }),

  P("graph-valid-tree", "Graph Valid Tree", "M", 2, T, "union-find",
    "Given n nodes and undirected edges, decide whether they form a tree.",
    "1 ≤ n ≤ 2000", "Disconnected forest | n = 1 with no edges",
    ["A tree is connected and acyclic.", "Union-find.", "Require exactly n-1 edges and no union of already joined nodes."],
    "Edge count plus union-find.", ["O(E α(n))", "O(n)"],
    "Checking only for cycles and missing disconnection",
    "redundant-connection number-of-connected-components",
`function validTree(n: number, edges: number[][]): boolean {
  if (edges.length !== n - 1) return false;
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  for (const [a, b] of edges) {
    const x = find(a);
    const y = find(b);
    if (x === y) return false;
    parent[x] = y;
  }
  return true;
}`, [[[5, [[0, 1], [0, 2], [0, 3], [1, 4]]], true], [[5, [[0, 1], [1, 2], [2, 3], [1, 3], [1, 4]]], false], [[4, [[0, 1], [2, 3]]], false], [[1, []], true]]),

  P("number-of-connected-components", "Number of Connected Components", "M", 1, T, "union-find",
    "Count the connected components of an undirected graph with n nodes.",
    "1 ≤ n ≤ 2000", "No edges | Duplicate edges",
    ["Start with n components.", "Union-find with path compression.", "Each successful union reduces the count by one."],
    "Union-find.", ["O(n + E α(n))", "O(n)"],
    "Decrementing when nodes are already joined",
    "graph-valid-tree number-of-islands",
`function countComponents(n: number, edges: number[][]): number {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  let count = n;
  for (const [a, b] of edges) {
    const x = find(a);
    const y = find(b);
    if (x !== y) {
      parent[x] = y;
      count--;
    }
  }
  return count;
}`, [[[5, [[0, 1], [1, 2], [3, 4]]], 2], [[5, [[0, 1], [1, 2], [2, 3], [3, 4]]], 1], [[3, []], 3]]),

  P("word-ladder", "Word Ladder", "H", 2, T, "graph-traversal",
    "Change one letter at a time, using only dictionary words. Return the number of words in the shortest chain from begin to end, or 0.",
    "1 ≤ word length ≤ 10 | 1 ≤ dictionary ≤ 5000", "End word missing | No path",
    ["Words are nodes; one-letter changes are edges.", "BFS gives the shortest path.", "Generate all 26 variants of each position and remove used words from the set."],
    "BFS over implicit graph.", ["O(N·L²·26)", "O(N·L)"],
    "Using DFS | Not removing visited words",
    "rotting-oranges",
`function ladderLength(beginWord: string, endWord: string, wordList: string[]): number {
  const words = new Set(wordList);
  if (!words.has(endWord)) return 0;
  let frontier = [beginWord];
  for (let steps = 1; frontier.length; steps++) {
    const next: string[] = [];
    for (const w of frontier) {
      if (w === endWord) return steps;
      for (let i = 0; i < w.length; i++)
        for (let c = 97; c <= 122; c++) {
          const v = w.slice(0, i) + String.fromCharCode(c) + w.slice(i + 1);
          if (words.delete(v)) next.push(v);
        }
    }
    frontier = next;
  }
  return 0;
}`, [[["hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]], 5], [["hit", "cog", ["hot", "dot", "dog", "lot", "log"]], 0]]),

  P("redundant-connection", "Redundant Connection", "M", 1, T, "union-find",
    "A tree on nodes 1..n got one extra edge. Return the edge that can be removed, preferring the last in input order.",
    "3 ≤ n ≤ 1000", "The cycle closes at the last edge",
    ["The first edge that joins two already connected nodes closes the cycle.", "Union-find.", "Return that edge."],
    "Union-find cycle detection.", ["O(n α(n))", "O(n)"],
    "Sizing the parent array without index n",
    "graph-valid-tree course-schedule",
`function findRedundantConnection(edges: number[][]): number[] {
  const parent = Array.from({ length: edges.length + 1 }, (_, i) => i);
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  for (const [a, b] of edges) {
    const x = find(a);
    const y = find(b);
    if (x === y) return [a, b];
    parent[x] = y;
  }
  return [];
}`, [[[[[1, 2], [1, 3], [2, 3]]], [2, 3]], [[[[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]], [1, 4]]]),

  P("network-delay-time", "Network Delay Time", "M", 1, T, "dijkstra",
    "A signal starts at node k in a directed weighted graph. Return the time for all n nodes to receive it, or -1.",
    "1 ≤ n ≤ 100 | weights ≥ 0 | edges are [from, to, time]", "Unreachable node",
    ["It is the maximum of all shortest distances.", "Min-heap of (distance, node).", "Skip a node already finalised; relax its edges."],
    "Dijkstra.", ["O(E log V)", "O(V + E)"],
    "Using plain BFS on weighted edges",
    "cheapest-flights-within-k-stops",
`${HEAP}

function networkDelayTime(times: number[][], n: number, k: number): number {
  const adj: [number, number][][] = Array.from({ length: n + 1 }, () => []);
  for (const [u, v, w] of times) adj[u].push([v, w]);
  const dist = new Map<number, number>();
  const h = new Heap<[number, number]>((a, b) => a[0] - b[0]);
  h.push([0, k]);
  while (h.size()) {
    const [d, u] = h.pop();
    if (dist.has(u)) continue;
    dist.set(u, d);
    for (const [v, w] of adj[u]) if (!dist.has(v)) h.push([d + w, v]);
  }
  return dist.size === n ? Math.max(...dist.values()) : -1;
}`, [[[[[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2], 2], [[[[1, 2, 1]], 2, 2], -1], [[[[1, 2, 4], [1, 3, 1], [3, 2, 1]], 3, 1], 2]]),

  P("cheapest-flights-within-k-stops", "Cheapest Flights Within K Stops", "M", 2, T, "dp",
    "Flights are [from, to, price]. Return the cheapest price from src to dst using at most k intermediate stops, or -1.",
    "2 ≤ n ≤ 100 | 0 ≤ k < n", "k = 0 | Cheaper route has too many stops",
    ["At most k stops means at most k+1 edges.", "Bellman-Ford with a bounded number of rounds.", "Relax from a copy of the previous round's costs."],
    "Bellman-Ford limited to k+1 iterations.", ["O(k·E)", "O(n)"],
    "Updating in place, which uses more than one edge per round | Plain Dijkstra ignoring stops",
    "network-delay-time",
`function findCheapestPrice(n: number, flights: number[][], src: number, dst: number, k: number): number {
  let cost = new Array<number>(n).fill(Infinity);
  cost[src] = 0;
  for (let i = 0; i <= k; i++) {
    const next = [...cost];
    for (const [u, v, w] of flights) next[v] = Math.min(next[v], cost[u] + w);
    cost = next;
  }
  return cost[dst] === Infinity ? -1 : cost[dst];
}`, [[[4, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], 0, 3, 1], 700], [[3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 0], 500], [[3, [[0, 1, 100]], 0, 2, 1], -1]]),
];
