import { P } from "./build";

const T = "Trees and BST";
const tree = { args: ["tree" as const] };

export const trees = [
  P("maximum-depth-of-binary-tree", "Maximum Depth of Binary Tree", "E", 0, T, "tree-traversal",
    "Return the number of nodes on the longest root-to-leaf path. Trees are given in level order with null gaps.",
    "0 ≤ nodes ≤ 10^4", "Empty tree | Skewed tree",
    ["Depth of a node is 1 plus the deeper child.", "Recursion.", "Base case: null has depth 0."],
    "Post-order DFS.", ["O(n)", "O(h)"],
    "Returning 1 for an empty tree",
    "balanced-binary-tree diameter-of-binary-tree",
`function maxDepth(root: TreeNode | null): number {
  if (!root) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}`, [[[[3, 9, 20, null, null, 15, 7]], 3], [[[]], 0], [[[1, null, 2]], 2]], { judge: tree }),

  P("invert-binary-tree", "Invert Binary Tree", "E", 0, T, "tree-traversal",
    "Mirror a binary tree by swapping every node's children.",
    "0 ≤ nodes ≤ 100", "Empty tree | One-sided tree",
    ["Each node does the same local operation.", "DFS or a queue.", "Swap the two children after inverting them."],
    "Recursive swap.", ["O(n)", "O(h)"],
    "Overwriting left before reading it",
    "same-tree maximum-depth-of-binary-tree",
`function invertTree(root: TreeNode | null): TreeNode | null {
  if (!root) return null;
  [root.left, root.right] = [invertTree(root.right), invertTree(root.left)];
  return root;
}`, [[[[4, 2, 7, 1, 3, 6, 9]], [4, 7, 2, 9, 6, 3, 1]], [[[]], []]], { judge: { args: ["tree"], output: "tree" } }),

  P("same-tree", "Same Tree", "E", 1, T, "tree-traversal",
    "Decide whether two binary trees have identical structure and values.",
    "0 ≤ nodes ≤ 100", "Both empty | Same values, different shape",
    ["Compare roots, then subtrees.", "Parallel recursion.", "If either is null, both must be."],
    "Simultaneous DFS.", ["O(n)", "O(h)"],
    "Comparing traversals without null markers",
    "subtree-of-another-tree",
`function isSameTree(p: TreeNode | null, q: TreeNode | null): boolean {
  if (!p || !q) return p === q;
  return p.val === q.val && isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
}`, [[[[1, 2, 3], [1, 2, 3]], true], [[[1, 2], [1, null, 2]], false], [[[], []], true]], { judge: { args: ["tree", "tree"] } }),

  P("subtree-of-another-tree", "Subtree of Another Tree", "E", 1, T, "tree-traversal",
    "Decide whether some node of root has a subtree identical to subRoot.",
    "1 ≤ root nodes ≤ 2000 | 1 ≤ subRoot nodes ≤ 1000", "Partial match with extra descendants",
    ["Try the same-tree check at every node.", "Recursion over root.", "match(root) or search left or search right."],
    "DFS with structural comparison.", ["O(mn)", "O(h)"],
    "Accepting a match that ignores extra children",
    "same-tree",
`function isSubtree(root: TreeNode | null, subRoot: TreeNode | null): boolean {
  const same = (a: TreeNode | null, b: TreeNode | null): boolean =>
    !a || !b ? a === b : a.val === b.val && same(a.left, b.left) && same(a.right, b.right);
  if (!root) return !subRoot;
  return same(root, subRoot) || isSubtree(root.left, subRoot) || isSubtree(root.right, subRoot);
}`, [[[[3, 4, 5, 1, 2], [4, 1, 2]], true], [[[3, 4, 5, 1, 2, null, null, null, null, 0], [4, 1, 2]], false]], { judge: { args: ["tree", "tree"] } }),

  P("diameter-of-binary-tree", "Diameter of Binary Tree", "E", 0, T, "tree-traversal",
    "Return the number of edges on the longest path between any two nodes.",
    "1 ≤ nodes ≤ 10^4", "Path not through the root | Single node",
    ["The longest path bends at some node.", "Compute heights once.", "At each node update best with left height + right height."],
    "Height DFS with a global best.", ["O(n)", "O(h)"],
    "Only checking the root | Recomputing height per node (O(n²))",
    "binary-tree-maximum-path-sum balanced-binary-tree",
`function diameterOfBinaryTree(root: TreeNode | null): number {
  let best = 0;
  const height = (n: TreeNode | null): number => {
    if (!n) return 0;
    const l = height(n.left);
    const r = height(n.right);
    best = Math.max(best, l + r);
    return 1 + Math.max(l, r);
  };
  height(root);
  return best;
}`, [[[[1, 2, 3, 4, 5]], 3], [[[1, 2]], 1], [[[1]], 0]], { judge: tree }),

  P("balanced-binary-tree", "Balanced Binary Tree", "E", 1, T, "tree-traversal",
    "Decide whether, at every node, the two subtree heights differ by at most one.",
    "0 ≤ nodes ≤ 5000", "Empty tree | Deep imbalance below a balanced root",
    ["Check and measure in one pass.", "Return a sentinel for imbalance.", "Return -1 as soon as a subtree is unbalanced."],
    "Bottom-up height with early failure.", ["O(n)", "O(h)"],
    "Only comparing the root's subtrees",
    "maximum-depth-of-binary-tree diameter-of-binary-tree",
`function isBalanced(root: TreeNode | null): boolean {
  const height = (n: TreeNode | null): number => {
    if (!n) return 0;
    const l = height(n.left);
    const r = height(n.right);
    if (l < 0 || r < 0 || Math.abs(l - r) > 1) return -1;
    return 1 + Math.max(l, r);
  };
  return height(root) >= 0;
}`, [[[[3, 9, 20, null, null, 15, 7]], true], [[[1, 2, 2, 3, 3, null, null, 4, 4]], false], [[[]], true]], { judge: tree }),

  P("binary-tree-level-order-traversal", "Binary Tree Level Order Traversal", "M", 0, T, "tree-traversal",
    "Return node values grouped by depth, left to right.",
    "0 ≤ nodes ≤ 2000", "Empty tree",
    ["Process one depth at a time.", "Breadth-first search with a queue.", "Build the next level's array from the current one."],
    "Level-by-level BFS.", ["O(n)", "O(n)"],
    "Mixing levels by not fixing the level size",
    "binary-tree-right-side-view rotting-oranges",
`function levelOrder(root: TreeNode | null): number[][] {
  const out: number[][] = [];
  let level = root ? [root] : [];
  while (level.length) {
    out.push(level.map((n) => n.val));
    level = level.flatMap((n) => [n.left, n.right]).filter((n): n is TreeNode => n !== null);
  }
  return out;
}`, [[[[3, 9, 20, null, null, 15, 7]], [[3], [9, 20], [15, 7]]], [[[]], []]], { judge: tree }),

  P("binary-tree-right-side-view", "Binary Tree Right Side View", "M", 1, T, "tree-traversal",
    "Return the values visible when looking at the tree from the right, top to bottom.",
    "0 ≤ nodes ≤ 100", "Left branch deeper than right",
    ["One node per depth: the rightmost.", "BFS levels or a right-first DFS.", "In DFS record a value the first time a depth is reached."],
    "Right-first DFS.", ["O(n)", "O(h)"],
    "Only following right children",
    "binary-tree-level-order-traversal",
`function rightSideView(root: TreeNode | null): number[] {
  const out: number[] = [];
  const dfs = (n: TreeNode | null, depth: number) => {
    if (!n) return;
    if (depth === out.length) out.push(n.val);
    dfs(n.right, depth + 1);
    dfs(n.left, depth + 1);
  };
  dfs(root, 0);
  return out;
}`, [[[[1, 2, 3, null, 5, null, 4]], [1, 3, 4]], [[[1, 2, 3, 4]], [1, 3, 4]], [[[]], []]], { judge: tree }),

  P("lowest-common-ancestor-bst", "Lowest Common Ancestor of a BST", "M", 0, T, "bst",
    "Return the lowest node that is an ancestor of both given nodes in a binary search tree.",
    "2 ≤ nodes ≤ 10^5 | distinct values | both nodes exist", "One node is the ancestor of the other",
    ["BST order tells which side each target is on.", "Walk down from the root.", "Go left if both are smaller, right if both larger, otherwise stop."],
    "Iterative BST descent.", ["O(h)", "O(1)"],
    "Ignoring the BST property and doing a full search",
    "lowest-common-ancestor kth-smallest-element-in-a-bst",
`function lowestCommonAncestor(root: TreeNode | null, p: TreeNode, q: TreeNode): TreeNode | null {
  while (root) {
    if (p.val < root.val && q.val < root.val) root = root.left;
    else if (p.val > root.val && q.val > root.val) root = root.right;
    else return root;
  }
  return null;
}`, [[[[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 8], 6], [[[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 4], 2]], { judge: { args: ["tree", "treeNode", "treeNode"], output: "nodeValue" } }),

  P("lowest-common-ancestor", "Lowest Common Ancestor of a Binary Tree", "M", 0, T, "tree-traversal",
    "Return the lowest common ancestor of two nodes in an ordinary binary tree.",
    "2 ≤ nodes ≤ 10^5 | distinct values | both nodes exist", "One node is the ancestor of the other",
    ["Each subtree can report what it found.", "Post-order recursion.", "If both sides report a hit, the current node is the answer."],
    "Post-order search for both targets.", ["O(n)", "O(h)"],
    "Using BST logic | Comparing values when references are intended",
    "lowest-common-ancestor-bst",
`function lowestCommonAncestor(root: TreeNode | null, p: TreeNode, q: TreeNode): TreeNode | null {
  if (!root || root === p || root === q) return root;
  const l = lowestCommonAncestor(root.left, p, q);
  const r = lowestCommonAncestor(root.right, p, q);
  return l && r ? root : l ?? r;
}`, [[[[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], 5, 1], 3], [[[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], 5, 4], 5]], { judge: { args: ["tree", "treeNode", "treeNode"], output: "nodeValue" } }),

  P("validate-binary-search-tree", "Validate Binary Search Tree", "M", 0, T, "bst",
    "Decide whether a binary tree satisfies strict BST ordering.",
    "1 ≤ nodes ≤ 10^4", "Duplicate values are invalid | Violation several levels down",
    ["Every node has an allowed range inherited from ancestors.", "Pass bounds down the recursion.", "Left gets (min, val); right gets (val, max)."],
    "DFS with bounds.", ["O(n)", "O(h)"],
    "Comparing only parent and child",
    "kth-smallest-element-in-a-bst",
`function isValidBST(root: TreeNode | null, min = -Infinity, max = Infinity): boolean {
  if (!root) return true;
  if (root.val <= min || root.val >= max) return false;
  return isValidBST(root.left, min, root.val) && isValidBST(root.right, root.val, max);
}`, [[[[2, 1, 3]], true], [[[5, 1, 4, null, null, 3, 6]], false], [[[5, 4, 6, null, null, 3, 7]], false], [[[2, 2]], false]], { judge: tree }),

  P("kth-smallest-element-in-a-bst", "Kth Smallest Element in a BST", "M", 1, T, "bst",
    "Return the k-th smallest value in a binary search tree (1-indexed).",
    "1 ≤ k ≤ nodes ≤ 10^4", "k = 1 | k = n",
    ["In-order traversal of a BST is sorted.", "An explicit stack allows early exit.", "Stop at the k-th visited node."],
    "Iterative in-order traversal.", ["O(h + k)", "O(h)"],
    "Collecting every value and sorting",
    "validate-binary-search-tree",
`function kthSmallest(root: TreeNode | null, k: number): number {
  const st: TreeNode[] = [];
  let cur = root;
  while (cur || st.length) {
    while (cur) {
      st.push(cur);
      cur = cur.left;
    }
    const node = st.pop()!;
    if (--k === 0) return node.val;
    cur = node.right;
  }
  return -1;
}`, [[[[3, 1, 4, null, 2], 1], 1], [[[5, 3, 6, 2, 4, null, null, 1], 3], 3]], { judge: tree }),

  P("construct-binary-tree-from-preorder-and-inorder", "Construct Binary Tree from Preorder and Inorder", "M", 1, T, "tree-traversal",
    "Rebuild a binary tree from its preorder and inorder traversals of distinct values.",
    "1 ≤ n ≤ 3000 | distinct values", "Single node | Fully skewed",
    ["Preorder gives the root; inorder splits left from right.", "Map each value to its inorder index.", "Consume preorder sequentially while recursing on inorder ranges."],
    "Divide and conquer with an index map.", ["O(n)", "O(n)"],
    "Slicing arrays at every level (O(n²)) | Building right before left",
    "validate-binary-search-tree",
`function buildTree(preorder: number[], inorder: number[]): TreeNode | null {
  const at = new Map(inorder.map((v, i) => [v, i]));
  let next = 0;
  const build = (lo: number, hi: number): TreeNode | null => {
    if (lo > hi) return null;
    const val = preorder[next++];
    const mid = at.get(val)!;
    const node = new TreeNode(val);
    node.left = build(lo, mid - 1);
    node.right = build(mid + 1, hi);
    return node;
  };
  return build(0, inorder.length - 1);
}`, [[[[3, 9, 20, 15, 7], [9, 3, 15, 20, 7]], [3, 9, 20, null, null, 15, 7]], [[[-1], [-1]], [-1]]], { judge: { output: "tree" } }),

  P("binary-tree-maximum-path-sum", "Binary Tree Maximum Path Sum", "H", 1, T, "tree-traversal",
    "Return the largest sum along any path of connected nodes; a path need not pass through the root.",
    "1 ≤ nodes ≤ 3×10^4 | -1000 ≤ value ≤ 1000", "All negative | Path inside one subtree",
    ["A path can use both children only at its highest node.", "Each call returns the best one-sided gain.", "Clamp negative child gains to zero; update best with val + left + right."],
    "Post-order gain DFS.", ["O(n)", "O(h)"],
    "Returning a two-sided sum to the parent | best starting at 0",
    "diameter-of-binary-tree maximum-subarray",
`function maxPathSum(root: TreeNode | null): number {
  let best = -Infinity;
  const gain = (n: TreeNode | null): number => {
    if (!n) return 0;
    const l = Math.max(0, gain(n.left));
    const r = Math.max(0, gain(n.right));
    best = Math.max(best, n.val + l + r);
    return n.val + Math.max(l, r);
  };
  gain(root);
  return best;
}`, [[[[1, 2, 3]], 6], [[[-10, 9, 20, null, null, 15, 7]], 42], [[[-3]], -3]], { judge: tree }),

  P("implement-trie", "Implement Trie (Prefix Tree)", "M", 1, T, "tree-traversal",
    "Design a structure supporting insert, exact-word search and prefix lookup.",
    "up to 3×10^4 operations | lowercase words", "A prefix that is not a word | Re-inserting a word",
    ["Words that share prefixes share a path.", "Each node is a map of children plus an end flag.", "search needs the flag; startsWith only needs the path."],
    "Nested maps.", ["O(L) per operation", "O(total characters)"],
    "Treating any reachable path as a complete word",
    "word-search",
`class Trie {
  private root = new Map<string, any>();
  insert(word: string): void {
    let node = this.root;
    for (const c of word) {
      if (!node.has(c)) node.set(c, new Map());
      node = node.get(c);
    }
    node.set("$", true);
  }
  search(word: string): boolean {
    return this.walk(word)?.has("$") ?? false;
  }
  startsWith(prefix: string): boolean {
    return this.walk(prefix) !== undefined;
  }
  private walk(s: string): Map<string, any> | undefined {
    let node: Map<string, any> | undefined = this.root;
    for (const c of s) node = node?.get(c);
    return node;
  }
}`, [[[["Trie", "insert", "search", "search", "startsWith", "insert", "search"], [[], ["apple"], ["apple"], ["app"], ["app"], ["app"], ["app"]]], [null, null, true, false, true, null, true]]], { judge: { design: true } }),
];
