import type { Problem } from "../types";
import { arrays } from "./arrays";
import { backtracking } from "./backtracking";
import { designProblems } from "./design";
import { dp } from "./dp";
import { graphs } from "./graphs";
import { greedy } from "./greedy";
import { heaps } from "./heaps";
import { LINKS } from "./links";
import { lists } from "./lists";
import { pointers } from "./pointers";
import { search } from "./search";
import { stack } from "./stack";
import { strings } from "./strings";
import { trees } from "./trees";

/** Revision-first study order. */
export const ROADMAP = [
  "Arrays and Hashing",
  "Strings",
  "Two Pointers",
  "Sliding Window",
  "Prefix Sum",
  "Binary Search",
  "Stack and Queue",
  "Linked Lists",
  "Recursion and Backtracking",
  "Trees and BST",
  "Heaps",
  "Graphs",
  "Greedy",
  "Dynamic Programming",
  "Bit Manipulation",
] as const;

/** Problems LeetCode sells behind its subscription; the local version is free. */
const PREMIUM = new Set([
  "encode-and-decode-strings",
  "graph-valid-tree",
  "number-of-connected-components",
  "meeting-rooms-ii",
]);

export const PROBLEMS: Problem[] = [
  ...arrays,
  ...strings,
  ...pointers,
  ...search,
  ...stack,
  ...lists,
  ...backtracking,
  ...trees,
  ...heaps,
  ...graphs,
  ...greedy,
  ...dp,
  ...designProblems,
].map((p) => ({
  ...p,
  url: LINKS[p.id] ? `https://leetcode.com/problems/${LINKS[p.id]}/` : undefined,
  premium: PREMIUM.has(p.id) || undefined,
}));

export const PROBLEM_BY_ID = new Map(PROBLEMS.map((p) => [p.id, p]));
