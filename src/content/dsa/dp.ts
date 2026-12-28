import { P } from "./build";

const T = "Dynamic Programming";

export const dp = [
  P("climbing-stairs", "Climbing Stairs", "E", 0, T, "dp",
    "Count the ways to climb n steps taking one or two at a time.",
    "1 ≤ n ≤ 45", "n = 1 and 2",
    ["The last move was either 1 or 2 steps.", "Only the previous two results matter.", "Fibonacci recurrence with two variables."],
    "Rolling Fibonacci.", ["O(n)", "O(1)"],
    "Exponential recursion without memoisation",
    "house-robber decode-ways",
`function climbStairs(n: number): number {
  let a = 1;
  let b = 1;
  for (let i = 2; i <= n; i++) [a, b] = [b, a + b];
  return b;
}`, [[[2], 2], [[3], 3], [[10], 89]]),

  P("house-robber", "House Robber", "M", 0, T, "dp",
    "Maximise the sum of chosen values when no two chosen houses may be adjacent.",
    "1 ≤ n ≤ 100 | values ≥ 0", "One house | Best choice skips two in a row",
    ["For each house: take it or leave it.", "Keep best up to i-1 and i-2.", "cur = max(prev, prevPrev + value)."],
    "Two-variable DP.", ["O(n)", "O(1)"],
    "Assuming alternate houses are optimal",
    "house-robber-ii climbing-stairs",
`function rob(nums: number[]): number {
  let prevPrev = 0;
  let prev = 0;
  for (const x of nums) [prevPrev, prev] = [prev, Math.max(prev, prevPrev + x)];
  return prev;
}`, [[[[1, 2, 3, 1]], 4], [[[2, 7, 9, 3, 1]], 12], [[[2, 1, 1, 2]], 4]]),

  P("house-robber-ii", "House Robber II", "M", 1, T, "dp",
    "Same as House Robber but the houses form a circle.",
    "1 ≤ n ≤ 100", "n = 1 | n = 2",
    ["First and last cannot both be chosen.", "Solve two linear cases.", "Best of excluding the first and excluding the last."],
    "Two linear passes.", ["O(n)", "O(1)"],
    "Returning 0 for a single house",
    "house-robber",
`function rob(nums: number[]): number {
  if (nums.length === 1) return nums[0];
  const line = (a: number[]) => {
    let prevPrev = 0;
    let prev = 0;
    for (const x of a) [prevPrev, prev] = [prev, Math.max(prev, prevPrev + x)];
    return prev;
  };
  return Math.max(line(nums.slice(1)), line(nums.slice(0, -1)));
}`, [[[[2, 3, 2]], 3], [[[1, 2, 3, 1]], 4], [[[5]], 5]]),

  P("coin-change", "Coin Change", "M", 0, T, "dp",
    "Return the fewest coins summing to amount with unlimited supply, or -1.",
    "1 ≤ coins ≤ 12 | 0 ≤ amount ≤ 10^4", "amount = 0 | Impossible amount",
    ["Greedy fails for some coin sets.", "Array indexed by amount.", "best[a] = 1 + min(best[a - coin])."],
    "Bottom-up unbounded knapsack.", ["O(amount·coins)", "O(amount)"],
    "Greedy largest-coin-first | Returning Infinity",
    "combination-sum partition-equal-subset-sum",
`function coinChange(coins: number[], amount: number): number {
  const best = new Array<number>(amount + 1).fill(Infinity);
  best[0] = 0;
  for (let a = 1; a <= amount; a++)
    for (const c of coins) if (c <= a) best[a] = Math.min(best[a], best[a - c] + 1);
  return best[amount] === Infinity ? -1 : best[amount];
}`, [[[[1, 2, 5], 11], 3], [[[2], 3], -1], [[[1], 0], 0], [[[1, 3, 4], 6], 2]]),

  P("longest-increasing-subsequence", "Longest Increasing Subsequence", "M", 0, T, "dp",
    "Return the length of the longest strictly increasing subsequence.",
    "1 ≤ n ≤ 2500", "All equal | Decreasing",
    ["O(n²) DP first: best ending at each index.", "Track the smallest tail for each length.", "Binary search the tails and replace or append."],
    "Patience sorting with binary search.", ["O(n log n)", "O(n)"],
    "Treating tails as the actual subsequence | Allowing equal values",
    "longest-common-subsequence",
`function lengthOfLIS(nums: number[]): number {
  const tails: number[] = [];
  for (const x of nums) {
    let lo = 0;
    let hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = x;
  }
  return tails.length;
}`, [[[[10, 9, 2, 5, 3, 7, 101, 18]], 4], [[[0, 1, 0, 3, 2, 3]], 4], [[[7, 7, 7]], 1]]),

  P("longest-common-subsequence", "Longest Common Subsequence", "M", 1, T, "dp",
    "Return the length of the longest sequence of characters appearing in order in both strings.",
    "1 ≤ lengths ≤ 1000", "No common characters | Identical strings",
    ["Compare prefixes of both strings.", "2D table, reducible to one row.", "Match: diagonal + 1; else max of skipping either character."],
    "Prefix DP with a rolling row.", ["O(mn)", "O(n)"],
    "Losing the diagonal value when compressing to one row",
    "edit-distance longest-increasing-subsequence",
`function longestCommonSubsequence(a: string, b: string): number {
  const row = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    let diag = 0;
    for (let j = 1; j <= b.length; j++) {
      const up = row[j];
      row[j] = a[i - 1] === b[j - 1] ? diag + 1 : Math.max(up, row[j - 1]);
      diag = up;
    }
  }
  return row[b.length];
}`, [[["abcde", "ace"], 3], [["abc", "abc"], 3], [["abc", "def"], 0]]),

  P("word-break", "Word Break", "M", 0, T, "dp",
    "Decide whether a string can be split entirely into dictionary words (reuse allowed).",
    "1 ≤ length ≤ 300 | 1 ≤ words ≤ 1000", "Greedy longest match fails | Unsplittable suffix",
    ["Can each prefix be split?", "Boolean array over prefix lengths plus a Set.", "ok[i] if some j has ok[j] and s[j..i] in the set."],
    "Prefix DP.", ["O(n²) substrings", "O(n)"],
    "Greedy matching | Forgetting ok[0] = true",
    "coin-change decode-ways",
`function wordBreak(s: string, wordDict: string[]): boolean {
  const words = new Set(wordDict);
  const ok = new Array<boolean>(s.length + 1).fill(false);
  ok[0] = true;
  for (let i = 1; i <= s.length; i++)
    for (let j = 0; j < i; j++)
      if (ok[j] && words.has(s.slice(j, i))) {
        ok[i] = true;
        break;
      }
  return ok[s.length];
}`, [[["leetcode", ["leet", "code"]], true], [["applepenapple", ["apple", "pen"]], true], [["catsandog", ["cats", "dog", "sand", "and", "cat"]], false]]),

  P("partition-equal-subset-sum", "Partition Equal Subset Sum", "M", 1, T, "dp",
    "Decide whether the array can be split into two subsets with equal sum.",
    "1 ≤ n ≤ 200 | 1 ≤ value ≤ 100", "Odd total | One element larger than half",
    ["It is a subset-sum to total/2.", "Set or boolean array of reachable sums.", "Iterate sums downward so each number is used once."],
    "0/1 knapsack.", ["O(n·sum)", "O(sum)"],
    "Iterating sums upward, which reuses elements",
    "coin-change",
`function canPartition(nums: number[]): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2) return false;
  const half = total / 2;
  const can = new Array<boolean>(half + 1).fill(false);
  can[0] = true;
  for (const x of nums) for (let s = half; s >= x; s--) if (can[s - x]) can[s] = true;
  return can[half];
}`, [[[[1, 5, 11, 5]], true], [[[1, 2, 3, 5]], false], [[[2, 2, 3, 5]], false]]),

  P("unique-paths", "Unique Paths", "M", 1, T, "dp",
    "Count paths from the top-left to bottom-right of an m×n grid moving only right or down.",
    "1 ≤ m, n ≤ 100 | answer ≤ 2×10^9", "Single row or column",
    ["Each cell is reached from above or left.", "One row is enough.", "row[c] += row[c-1]."],
    "Rolling-row DP.", ["O(mn)", "O(n)"],
    "Initialising the first row with zeroes",
    "minimum-path-sum",
`function uniquePaths(m: number, n: number): number {
  const row = new Array<number>(n).fill(1);
  for (let r = 1; r < m; r++) for (let c = 1; c < n; c++) row[c] += row[c - 1];
  return row[n - 1];
}`, [[[3, 7], 28], [[3, 2], 3], [[1, 1], 1]]),

  P("minimum-path-sum", "Minimum Path Sum", "M", 1, T, "dp",
    "Find the smallest sum along a right/down path through a non-negative grid.",
    "1 ≤ m, n ≤ 200", "Single cell",
    ["cost = value + cheaper of the two predecessors.", "One row of costs.", "Treat out-of-grid as Infinity."],
    "Grid DP.", ["O(mn)", "O(n)"],
    "Greedy smallest next step",
    "unique-paths",
`function minPathSum(grid: number[][]): number {
  const row = new Array<number>(grid[0].length).fill(Infinity);
  row[0] = 0;
  for (const line of grid)
    for (let c = 0; c < line.length; c++) row[c] = line[c] + Math.min(row[c], c > 0 ? row[c - 1] : Infinity);
  return row[row.length - 1];
}`, [[[[[1, 3, 1], [1, 5, 1], [4, 2, 1]]], 7], [[[[1, 2, 3], [4, 5, 6]]], 12]]),

  P("decode-ways", "Decode Ways", "M", 1, T, "dp",
    "Digits encode letters 1→A … 26→Z. Count the ways a digit string can be decoded.",
    "1 ≤ length ≤ 100 | digits only", "Leading zero | '10' and '20' | '30'",
    ["Look at the last one or two digits.", "Two rolling counts.", "Add one-digit ways only if not '0'; two-digit ways only if 10..26."],
    "Rolling DP.", ["O(n)", "O(1)"],
    "Treating '06' as a valid code",
    "climbing-stairs word-break",
`function numDecodings(s: string): number {
  let prevPrev = 0;
  let prev = 1;
  for (let i = 0; i < s.length; i++) {
    let ways = s[i] !== "0" ? prev : 0;
    const two = i > 0 ? Number(s.slice(i - 1, i + 1)) : 0;
    if (two >= 10 && two <= 26) ways += prevPrev;
    [prevPrev, prev] = [prev, ways];
  }
  return prev;
}`, [[["12"], 2], [["226"], 3], [["06"], 0], [["10"], 1], [["2101"], 1]]),

  P("edit-distance", "Edit Distance", "M", 2, T, "dp",
    "Return the fewest insertions, deletions and replacements that turn one word into another.",
    "0 ≤ lengths ≤ 500", "One word empty | Identical words",
    ["Define the cost for prefixes.", "2D table.", "Match: diagonal; else 1 + min(insert, delete, replace)."],
    "Levenshtein DP with a rolling row.", ["O(mn)", "O(n)"],
    "Missing the base row and column of insertions/deletions",
    "longest-common-subsequence",
`function minDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diag = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const up = row[j];
      row[j] = a[i - 1] === b[j - 1] ? diag : 1 + Math.min(diag, up, row[j - 1]);
      diag = up;
    }
  }
  return row[b.length];
}`, [[["horse", "ros"], 3], [["intention", "execution"], 5], [["", "abc"], 3]]),

  P("best-time-with-cooldown", "Best Time to Buy and Sell Stock with Cooldown", "M", 2, T, "dp",
    "Unlimited trades, one share at a time, with a one-day wait after selling. Return the maximum profit.",
    "1 ≤ n ≤ 5000", "Falling prices | One day",
    ["Model the day as a state: holding, just sold, or free.", "Three rolling variables.", "hold=max(hold, free-p); sold=hold+p; free=max(free, sold)."],
    "State-machine DP.", ["O(n)", "O(1)"],
    "Updating states using today's already updated values",
    "best-time-to-buy-and-sell-stock",
`function maxProfit(prices: number[]): number {
  let hold = -Infinity;
  let sold = 0;
  let free = 0;
  for (const p of prices) {
    const wasSold = sold;
    sold = hold + p;
    hold = Math.max(hold, free - p);
    free = Math.max(free, wasSold);
  }
  return Math.max(sold, free, 0);
}`, [[[[1, 2, 3, 0, 2]], 3], [[[1]], 0], [[[2, 1]], 0]]),
];
