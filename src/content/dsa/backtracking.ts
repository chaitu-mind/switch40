import { P } from "./build";

const T = "Recursion and Backtracking";

export const backtracking = [
  P("subsets", "Subsets", "M", 0, T, "backtracking",
    "Return every subset of a list of distinct integers, in any order.",
    "1 ≤ n ≤ 10 | distinct values", "Single element",
    ["Each element is either in or out.", "A current path and a start index.", "Record the path at every node of the recursion."],
    "Backtracking over start indices.", ["O(n·2^n)", "O(n) recursion"],
    "Pushing the path without copying it",
    "subsets-ii combination-sum permutations",
`function subsets(nums: number[]): number[][] {
  const out: number[][] = [];
  const path: number[] = [];
  const go = (start: number) => {
    out.push([...path]);
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);
      go(i + 1);
      path.pop();
    }
  };
  go(0);
  return out;
}`, [[[[1, 2, 3]], [[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]]], [[[0]], [[], [0]]]], { judge: { compare: "deepSet" } }),

  P("subsets-ii", "Subsets II", "M", 1, T, "backtracking",
    "Return every distinct subset of a list that may contain duplicates.",
    "1 ≤ n ≤ 10", "All equal values",
    ["Sort so equal values are adjacent.", "Same template as Subsets.", "At one depth, skip a value equal to the previous sibling."],
    "Backtracking with sibling de-duplication.", ["O(n·2^n)", "O(n)"],
    "Skipping duplicates across depths, losing subsets like [2,2]",
    "subsets combination-sum-ii",
`function subsetsWithDup(nums: number[]): number[][] {
  const a = [...nums].sort((x, y) => x - y);
  const out: number[][] = [];
  const path: number[] = [];
  const go = (start: number) => {
    out.push([...path]);
    for (let i = start; i < a.length; i++) {
      if (i > start && a[i] === a[i - 1]) continue;
      path.push(a[i]);
      go(i + 1);
      path.pop();
    }
  };
  go(0);
  return out;
}`, [[[[1, 2, 2]], [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]]], { judge: { compare: "deepSet" } }),

  P("permutations", "Permutations", "M", 0, T, "backtracking",
    "Return all orderings of a list of distinct integers.",
    "1 ≤ n ≤ 6 | distinct values", "Single element",
    ["Choose each remaining element for the next position.", "A used array.", "Record when the path length equals n, then undo."],
    "Backtracking with a used set.", ["O(n·n!)", "O(n)"],
    "Forgetting to unmark after returning",
    "subsets n-queens",
`function permute(nums: number[]): number[][] {
  const out: number[][] = [];
  const path: number[] = [];
  const used = new Set<number>();
  const go = () => {
    if (path.length === nums.length) {
      out.push([...path]);
      return;
    }
    for (const x of nums) {
      if (used.has(x)) continue;
      used.add(x);
      path.push(x);
      go();
      path.pop();
      used.delete(x);
    }
  };
  go();
  return out;
}`, [[[[1, 2, 3]], [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]], [[[1]], [[1]]]], { judge: { compare: "set" } }),

  P("combination-sum", "Combination Sum", "M", 0, T, "backtracking",
    "Return all combinations of distinct candidates that sum to target; each may be reused.",
    "1 ≤ candidates ≤ 30 | candidates ≥ 2 | 1 ≤ target ≤ 40", "No solution",
    ["Order within a combination does not matter.", "Start index plus remaining target.", "Recurse with the same index to reuse an element."],
    "Backtracking with reuse.", ["O(exponential)", "O(target / min)"],
    "Restarting from 0 and producing permutations",
    "combination-sum-ii coin-change subsets",
`function combinationSum(candidates: number[], target: number): number[][] {
  const out: number[][] = [];
  const path: number[] = [];
  const go = (start: number, left: number) => {
    if (left === 0) out.push([...path]);
    if (left <= 0) return;
    for (let i = start; i < candidates.length; i++) {
      path.push(candidates[i]);
      go(i, left - candidates[i]);
      path.pop();
    }
  };
  go(0, target);
  return out;
}`, [[[[2, 3, 6, 7], 7], [[2, 2, 3], [7]]], [[[2], 1], []]], { judge: { compare: "deepSet" } }),

  P("combination-sum-ii", "Combination Sum II", "M", 1, T, "backtracking",
    "Each candidate may be used once and the list has duplicates. Return distinct combinations summing to target.",
    "1 ≤ candidates ≤ 100 | 1 ≤ target ≤ 30", "Many repeated values",
    ["Combine the reuse-free and duplicate-skipping ideas.", "Sort first.", "Skip equal siblings and stop when a value exceeds what is left."],
    "Sorted backtracking with pruning.", ["O(n·2^n)", "O(n)"],
    "Duplicate combinations from equal siblings",
    "combination-sum subsets-ii",
`function combinationSum2(candidates: number[], target: number): number[][] {
  const a = [...candidates].sort((x, y) => x - y);
  const out: number[][] = [];
  const path: number[] = [];
  const go = (start: number, left: number) => {
    if (left === 0) {
      out.push([...path]);
      return;
    }
    for (let i = start; i < a.length && a[i] <= left; i++) {
      if (i > start && a[i] === a[i - 1]) continue;
      path.push(a[i]);
      go(i + 1, left - a[i]);
      path.pop();
    }
  };
  go(0, target);
  return out;
}`, [[[[10, 1, 2, 7, 6, 1, 5], 8], [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]]], [[[2, 5, 2, 1, 2], 5], [[1, 2, 2], [5]]]], { judge: { compare: "deepSet" } }),

  P("letter-combinations-of-a-phone-number", "Letter Combinations of a Phone Number", "M", 1, T, "backtracking",
    "Return every letter string that a sequence of keypad digits 2-9 could spell.",
    "0 ≤ digits ≤ 4", "Empty input returns an empty list",
    ["One choice per digit.", "A digit-to-letters table.", "Extend every partial string with each letter."],
    "Cartesian product by recursion or reduce.", ["O(n·4^n)", "O(n·4^n)"],
    "Returning [\"\"] for empty input",
    "subsets generate-parentheses",
`function letterCombinations(digits: string): string[] {
  if (!digits) return [];
  const keys = ["", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"];
  return [...digits].reduce(
    (acc, d) => acc.flatMap((prefix) => [...keys[Number(d)]].map((c) => prefix + c)),
    [""],
  );
}`, [[["23"], ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]], [[""], []], [["2"], ["a", "b", "c"]]], { judge: { compare: "set" } }),

  P("generate-parentheses", "Generate Parentheses", "M", 0, T, "backtracking",
    "Return all well-formed strings of n pairs of parentheses.",
    "1 ≤ n ≤ 8", "n = 1",
    ["Build character by character and never go invalid.", "Track open and close counts.", "Add '(' while open < n; add ')' while close < open."],
    "Constrained backtracking.", ["O(4^n / √n)", "O(n)"],
    "Generating all strings then filtering",
    "valid-parentheses letter-combinations-of-a-phone-number",
`function generateParenthesis(n: number): string[] {
  const out: string[] = [];
  const go = (s: string, open: number, close: number) => {
    if (s.length === 2 * n) {
      out.push(s);
      return;
    }
    if (open < n) go(s + "(", open + 1, close);
    if (close < open) go(s + ")", open, close + 1);
  };
  go("", 0, 0);
  return out;
}`, [[[3], ["((()))", "(()())", "(())()", "()(())", "()()()"]], [[1], ["()"]]], { judge: { compare: "set" } }),

  P("word-search", "Word Search", "M", 1, T, "backtracking",
    "Decide whether a word can be traced through adjacent cells of a letter grid without reusing a cell.",
    "1 ≤ rows, cols ≤ 6 | 1 ≤ word ≤ 15", "Word longer than the grid | Path that must not revisit",
    ["DFS from every cell matching the first letter.", "Mark cells in place while exploring.", "Restore the cell after the recursive calls."],
    "Grid backtracking.", ["O(mn·3^L)", "O(L)"],
    "Not restoring the cell | Using a global visited set that is never cleared",
    "number-of-islands implement-trie",
`function exist(board: string[][], word: string): boolean {
  const dfs = (r: number, c: number, i: number): boolean => {
    if (board[r]?.[c] !== word[i]) return false;
    if (i === word.length - 1) return true;
    const saved = board[r][c];
    board[r][c] = "#";
    const found = dfs(r + 1, c, i + 1) || dfs(r - 1, c, i + 1) || dfs(r, c + 1, i + 1) || dfs(r, c - 1, i + 1);
    board[r][c] = saved;
    return found;
  };
  return board.some((row, r) => row.some((_, c) => dfs(r, c, 0)));
}`, [[[[["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "ABCCED"], true], [[[["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "ABCB"], false]]),

  P("n-queens", "N-Queens", "H", 2, T, "backtracking",
    "Return every way to place n non-attacking queens, each board as rows of '.' and 'Q'.",
    "1 ≤ n ≤ 9", "n = 2 and 3 have no solutions",
    ["Place exactly one queen per row.", "Sets for columns and both diagonals.", "A diagonal is identified by r+c and r-c."],
    "Row-wise backtracking with conflict sets.", ["O(n!)", "O(n)"],
    "Scanning the board to check attacks each time",
    "permutations",
`function solveNQueens(n: number): string[][] {
  const out: string[][] = [];
  const cols: number[] = [];
  const used = new Set<string>();
  const go = (r: number) => {
    if (r === n) {
      out.push(cols.map((c) => ".".repeat(c) + "Q" + ".".repeat(n - c - 1)));
      return;
    }
    for (let c = 0; c < n; c++) {
      const keys = ["c" + c, "a" + (r + c), "d" + (r - c)];
      if (keys.some((k) => used.has(k))) continue;
      keys.forEach((k) => used.add(k));
      cols.push(c);
      go(r + 1);
      cols.pop();
      keys.forEach((k) => used.delete(k));
    }
  };
  go(0);
  return out;
}`, [[[4], [[".Q..", "...Q", "Q...", "..Q."], ["..Q.", "Q...", "...Q", ".Q.."]]], [[1], [["Q"]]], [[3], []]], { judge: { compare: "set" } }),
];
