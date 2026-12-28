import { P } from "./build";

const T = "Arrays and Hashing";
const PS = "Prefix Sum";

export const arrays = [
  P("two-sum", "Two Sum", "E", 0, T, "hash",
    "Given an integer array and a target, return the indices of the two different elements that add up to the target. Exactly one such pair exists.",
    "2 ≤ n ≤ 10^4 | -10^9 ≤ value, target ≤ 10^9 | exactly one valid pair",
    "Same value used twice, e.g. [3,3] | Negative numbers | Pair at both ends",
    ["For each number you already know the partner you need: target minus the number.", "Keep a Map from value to index.", "Scan once; check for the partner before inserting the current value."],
    "Single pass with a hash map of previously seen values.", ["O(n)", "O(n)"],
    "Inserting before checking, so an element pairs with itself | Returning values instead of indices",
    "3sum contains-duplicate subarray-sum-equals-k",
`function twoSum(nums: number[], target: number): number[] {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const j = seen.get(target - nums[i]);
    if (j !== undefined) return [j, i];
    seen.set(nums[i], i);
  }
  return [];
}`, [[[[2, 7, 11, 15], 9], [0, 1]], [[[3, 2, 4], 6], [1, 2]], [[[3, 3], 6], [0, 1]]], { judge: { compare: "set" } }),

  P("contains-duplicate", "Contains Duplicate", "E", 0, T, "hash",
    "Return true if any value appears at least twice in the array.",
    "1 ≤ n ≤ 10^5 | -10^9 ≤ value ≤ 10^9",
    "Single element | All equal | Duplicate at the far end",
    ["You only need to know whether a value was seen before.", "A Set answers membership in O(1).", "Return as soon as an add would repeat a value."],
    "Insert into a Set and exit early on a repeat.", ["O(n)", "O(n)"],
    "Using includes inside a loop (O(n²)) | Sorting and mutating the caller's array",
    "two-sum longest-consecutive-sequence find-all-duplicates",
`function containsDuplicate(nums: number[]): boolean {
  const seen = new Set<number>();
  for (const x of nums) {
    if (seen.has(x)) return true;
    seen.add(x);
  }
  return false;
}`, [[[[1, 2, 3, 1]], true], [[[1, 2, 3, 4]], false], [[[7]], false]]),

  P("best-time-to-buy-and-sell-stock", "Best Time to Buy and Sell Stock", "E", 0, T, "greedy",
    "Given daily prices, choose one day to buy and a later day to sell. Return the largest possible profit, or 0 if no trade makes money.",
    "1 ≤ n ≤ 10^5 | 0 ≤ price ≤ 10^4",
    "Prices only fall | One day | Minimum appears after the best sale",
    ["For a fixed selling day the best buy is the cheapest earlier day.", "No structure needed beyond a running minimum.", "Update profit with price - min, then update min."],
    "Track the minimum so far and the best difference.", ["O(n)", "O(1)"],
    "Taking global max minus global min, ignoring order | Returning a negative profit",
    "maximum-subarray best-time-with-cooldown",
`function maxProfit(prices: number[]): number {
  let low = Infinity;
  let best = 0;
  for (const p of prices) {
    low = Math.min(low, p);
    best = Math.max(best, p - low);
  }
  return best;
}`, [[[[7, 1, 5, 3, 6, 4]], 5], [[[7, 6, 4, 3, 1]], 0], [[[2, 4, 1]], 2]]),

  P("maximum-subarray", "Maximum Subarray", "M", 0, T, "dp",
    "Return the largest sum of any non-empty contiguous subarray.",
    "1 ≤ n ≤ 10^5 | -10^4 ≤ value ≤ 10^4",
    "All negative values | Single element | Zeroes",
    ["At each index decide: extend the previous run or start fresh.", "Only the best sum ending at the previous index matters.", "cur = max(x, cur + x); best = max(best, cur)."],
    "Kadane's algorithm.", ["O(n)", "O(1)"],
    "Initialising best to 0, which fails for all-negative input | Confusing subarray with subsequence",
    "maximum-product-subarray best-time-to-buy-and-sell-stock",
`function maxSubArray(nums: number[]): number {
  let cur = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}`, [[[[-2, 1, -3, 4, -1, 2, 1, -5, 4]], 6], [[[1]], 1], [[[-3, -1, -2]], -1]]),

  P("product-of-array-except-self", "Product of Array Except Self", "M", 0, PS, "prefix-sum",
    "Return an array where each position holds the product of all other elements. Do it without division in linear time.",
    "2 ≤ n ≤ 10^5 | -30 ≤ value ≤ 30 | every prefix and suffix product fits in 32 bits",
    "One zero | Two or more zeroes | Negative values",
    ["The answer is (product of everything left) × (product of everything right).", "The output array can store the left products.", "Fill left to right, then multiply in a running right product from the end."],
    "Prefix products in the output, suffix product in one variable.", ["O(n)", "O(1) extra"],
    "Using division and breaking on zeroes | Including nums[i] in its own product",
    "trapping-rain-water maximum-product-subarray",
`function productExceptSelf(nums: number[]): number[] {
  const out = new Array<number>(nums.length);
  let left = 1;
  for (let i = 0; i < nums.length; i++) {
    out[i] = left;
    left *= nums[i];
  }
  let right = 1;
  for (let i = nums.length - 1; i >= 0; i--) {
    out[i] = out[i] * right || 0;
    right *= nums[i];
  }
  return out;
}`, [[[[1, 2, 3, 4]], [24, 12, 8, 6]], [[[-1, 1, 0, -3, 3]], [0, 0, 9, 0, 0]]]),

  P("maximum-product-subarray", "Maximum Product Subarray", "M", 1, T, "dp",
    "Return the largest product of any non-empty contiguous subarray.",
    "1 ≤ n ≤ 2×10^4 | -10 ≤ value ≤ 10 | answer fits in 32 bits",
    "Zero splits the array | Even and odd counts of negatives | Single negative",
    ["A negative number turns the smallest product into the largest.", "Carry both the maximum and minimum ending here.", "When x is negative swap them before extending."],
    "Kadane variant tracking max and min.", ["O(n)", "O(1)"],
    "Tracking only the maximum | Updating min using the already updated max",
    "maximum-subarray product-of-array-except-self",
`function maxProduct(nums: number[]): number {
  let hi = nums[0];
  let lo = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    if (x < 0) [hi, lo] = [lo, hi];
    hi = Math.max(x, hi * x);
    lo = Math.min(x, lo * x);
    best = Math.max(best, hi);
  }
  return best;
}`, [[[[2, 3, -2, 4]], 6], [[[-2, 0, -1]], 0], [[[-2, 3, -4]], 24], [[[-2]], -2]]),

  P("majority-element", "Majority Element", "E", 1, T, "hash",
    "Return the value that occurs more than half the time. It is guaranteed to exist.",
    "1 ≤ n ≤ 5×10^4 | a majority value always exists",
    "n = 1 | Majority clustered at the end",
    ["The majority outnumbers all other values combined.", "A counter map works; can you use only two variables?", "Boyer-Moore: pair off differing values; the survivor is the majority."],
    "Boyer-Moore voting.", ["O(n)", "O(1)"],
    "Applying voting when a majority is not guaranteed without verifying it",
    "top-k-frequent-elements single-number",
`function majorityElement(nums: number[]): number {
  let candidate = nums[0];
  let count = 0;
  for (const x of nums) {
    if (count === 0) candidate = x;
    count += x === candidate ? 1 : -1;
  }
  return candidate;
}`, [[[[3, 2, 3]], 3], [[[2, 2, 1, 1, 1, 2, 2]], 2]]),

  P("top-k-frequent-elements", "Top K Frequent Elements", "M", 0, T, "heap",
    "Return the k values that occur most often, in any order.",
    "1 ≤ n ≤ 10^5 | 1 ≤ k ≤ number of distinct values | the answer is unique",
    "k equals the number of distinct values | Negative values",
    ["Count first, then you only rank distinct values.", "Frequencies are bounded by n, so they can be array indices.", "Bucket values by count and read buckets from high to low."],
    "Frequency map plus bucket sort.", ["O(n)", "O(n)"],
    "Sorting all elements rather than counts | Using default sort, which compares as strings",
    "majority-element kth-largest-element group-anagrams",
`function topKFrequent(nums: number[], k: number): number[] {
  const count = new Map<number, number>();
  for (const x of nums) count.set(x, (count.get(x) ?? 0) + 1);
  const buckets: number[][] = Array.from({ length: nums.length + 1 }, () => []);
  for (const [x, c] of count) buckets[c].push(x);
  const out: number[] = [];
  for (let c = nums.length; c > 0 && out.length < k; c--) out.push(...buckets[c]);
  return out.slice(0, k);
}`, [[[[1, 1, 1, 2, 2, 3], 2], [1, 2]], [[[1], 1], [1]]], { judge: { compare: "set" }, secondary: "Heaps" }),

  P("longest-consecutive-sequence", "Longest Consecutive Sequence", "M", 0, T, "hash",
    "Return the length of the longest run of consecutive integers that can be formed from the array's values, in linear time.",
    "0 ≤ n ≤ 10^5 | -10^9 ≤ value ≤ 10^9",
    "Empty array | Duplicates | Negative ranges",
    ["A run is identified by its smallest member.", "Put everything in a Set.", "Only count upward from x when x-1 is absent."],
    "Set, extending only from sequence starts.", ["O(n)", "O(n)"],
    "Iterating the array instead of the set, which degrades with duplicates | Sorting (O(n log n))",
    "contains-duplicate number-of-connected-components",
`function longestConsecutive(nums: number[]): number {
  const set = new Set(nums);
  let best = 0;
  for (const x of set) {
    if (set.has(x - 1)) continue;
    let end = x + 1;
    while (set.has(end)) end++;
    best = Math.max(best, end - x);
  }
  return best;
}`, [[[[100, 4, 200, 1, 3, 2]], 4], [[[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], 9], [[[]], 0]]),

  P("subarray-sum-equals-k", "Subarray Sum Equals K", "M", 0, PS, "prefix-sum",
    "Count the contiguous subarrays whose elements sum to exactly k.",
    "1 ≤ n ≤ 2×10^4 | values may be negative | -10^7 ≤ k ≤ 10^7",
    "Negative values | k = 0 | Subarray starting at index 0",
    ["sum(i..j) = prefix[j] - prefix[i-1].", "Count how many times each prefix sum has occurred.", "Add count[prefix - k] before recording the current prefix; seed count[0] = 1."],
    "Running prefix sum with a frequency map.", ["O(n)", "O(n)"],
    "Using a sliding window, which fails with negatives | Forgetting the seed count[0] = 1",
    "two-sum contiguous-array find-pivot-index",
`function subarraySum(nums: number[], k: number): number {
  const count = new Map<number, number>([[0, 1]]);
  let prefix = 0;
  let total = 0;
  for (const x of nums) {
    prefix += x;
    total += count.get(prefix - k) ?? 0;
    count.set(prefix, (count.get(prefix) ?? 0) + 1);
  }
  return total;
}`, [[[[1, 1, 1], 2], 2], [[[1, 2, 3], 3], 2], [[[1, -1, 0], 0], 3]]),

  P("contiguous-array", "Contiguous Array", "M", 2, PS, "prefix-sum",
    "In a binary array, return the length of the longest contiguous subarray with equal numbers of 0s and 1s.",
    "1 ≤ n ≤ 10^5 | values are 0 or 1",
    "No balanced subarray | Whole array balanced",
    ["Treat 0 as -1; you now want a zero-sum subarray.", "Store the first index at which each running sum appears.", "When a sum repeats, the span between is balanced."],
    "Prefix balance with first-occurrence map.", ["O(n)", "O(n)"],
    "Overwriting the first index of a balance | Forgetting balance 0 at index -1",
    "subarray-sum-equals-k",
`function findMaxLength(nums: number[]): number {
  const first = new Map<number, number>([[0, -1]]);
  let balance = 0;
  let best = 0;
  for (let i = 0; i < nums.length; i++) {
    balance += nums[i] === 1 ? 1 : -1;
    const j = first.get(balance);
    if (j === undefined) first.set(balance, i);
    else best = Math.max(best, i - j);
  }
  return best;
}`, [[[[0, 1]], 2], [[[0, 1, 0]], 2], [[[0, 0, 1, 0, 0, 0, 1, 1]], 6]]),

  P("find-pivot-index", "Find Pivot Index", "E", 2, PS, "prefix-sum",
    "Return the leftmost index whose left-side sum equals its right-side sum, or -1.",
    "1 ≤ n ≤ 10^4 | -1000 ≤ value ≤ 1000",
    "Pivot at index 0 or n-1 | No pivot",
    ["Right sum can be derived from the total.", "One running left sum is enough.", "Check left === total - left - nums[i]."],
    "Total then running prefix.", ["O(n)", "O(1)"],
    "Including the pivot in either side",
    "subarray-sum-equals-k product-of-array-except-self",
`function pivotIndex(nums: number[]): number {
  const total = nums.reduce((a, b) => a + b, 0);
  let left = 0;
  for (let i = 0; i < nums.length; i++) {
    if (left === total - left - nums[i]) return i;
    left += nums[i];
  }
  return -1;
}`, [[[[1, 7, 3, 6, 5, 6]], 3], [[[1, 2, 3]], -1], [[[2, 1, -1]], 0]]),

  P("find-all-duplicates", "Find All Duplicates in an Array", "M", 1, T, "hash",
    "Every value lies in 1..n and appears once or twice. Return all values that appear twice using constant extra space.",
    "1 ≤ n ≤ 10^5 | 1 ≤ value ≤ n | each value appears at most twice",
    "No duplicates | n = 1",
    ["Values map to indices of the same array.", "The sign of nums[v-1] can record that v was seen.", "If that cell is already negative, v is a duplicate."],
    "In-place sign marking.", ["O(n)", "O(1) extra"],
    "Forgetting Math.abs when reading a marked value | Mutating input without telling the interviewer",
    "contains-duplicate missing-number",
`function findDuplicates(nums: number[]): number[] {
  const out: number[] = [];
  for (const x of nums) {
    const v = Math.abs(x);
    if (nums[v - 1] < 0) out.push(v);
    else nums[v - 1] = -nums[v - 1];
  }
  return out;
}`, [[[[4, 3, 2, 7, 8, 2, 3, 1]], [2, 3]], [[[1, 1, 2]], [1]], [[[1]], []]], { judge: { compare: "set" } }),

  P("merge-intervals", "Merge Intervals", "M", 0, T, "intervals",
    "Merge all overlapping intervals and return the non-overlapping set that covers the same ranges.",
    "1 ≤ n ≤ 10^4 | start ≤ end",
    "Touching intervals merge | One interval contains another | Unsorted input",
    ["Order makes overlap a local check.", "Sort by start and keep the last merged interval.", "If start ≤ last end, extend the end with max; else push."],
    "Sort by start, then sweep.", ["O(n log n)", "O(n)"],
    "Setting end = current end instead of the max | Not sorting",
    "insert-interval non-overlapping-intervals meeting-rooms-ii",
`function merge(intervals: number[][]): number[][] {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const out: number[][] = [];
  for (const [s, e] of sorted) {
    const last = out[out.length - 1];
    if (last && s <= last[1]) last[1] = Math.max(last[1], e);
    else out.push([s, e]);
  }
  return out;
}`, [[[[[1, 3], [2, 6], [8, 10], [15, 18]]], [[1, 6], [8, 10], [15, 18]]], [[[[1, 4], [4, 5]]], [[1, 5]]], [[[[1, 4], [2, 3]]], [[1, 4]]]]),

  P("insert-interval", "Insert Interval", "M", 1, T, "intervals",
    "Insert a new interval into a sorted list of non-overlapping intervals, merging where necessary.",
    "0 ≤ n ≤ 10^4 | intervals sorted by start and disjoint",
    "Empty list | New interval before or after all | New interval swallows everything",
    ["The list splits into before, overlapping and after.", "No sorting needed; one pass.", "Copy those ending before the new start, absorb those starting ≤ new end, copy the rest."],
    "Three-phase linear sweep.", ["O(n)", "O(n)"],
    "Re-sorting unnecessarily | Off-by-one on touching boundaries",
    "merge-intervals",
`function insert(intervals: number[][], newInterval: number[]): number[][] {
  const out: number[][] = [];
  let [s, e] = newInterval;
  let i = 0;
  while (i < intervals.length && intervals[i][1] < s) out.push(intervals[i++]);
  while (i < intervals.length && intervals[i][0] <= e) {
    s = Math.min(s, intervals[i][0]);
    e = Math.max(e, intervals[i][1]);
    i++;
  }
  out.push([s, e]);
  return out.concat(intervals.slice(i));
}`, [[[[[1, 3], [6, 9]], [2, 5]], [[1, 5], [6, 9]]], [[[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]], [[1, 2], [3, 10], [12, 16]]], [[[], [5, 7]], [[5, 7]]]]),

  P("set-matrix-zeroes", "Set Matrix Zeroes", "M", 1, T, "hash",
    "If a cell is 0, set its whole row and column to 0, modifying the matrix in place.",
    "1 ≤ rows, cols ≤ 200",
    "Zero in the first row or column | Single row",
    ["Marking while scanning contaminates later checks.", "The first row and column can serve as markers.", "Remember separately whether they originally held a zero."],
    "Use first row and column as flags.", ["O(mn)", "O(1)"],
    "Zeroing as you discover | Clearing the marker row before the inner cells",
    "rotate-image",
`function setZeroes(matrix: number[][]): void {
  const R = matrix.length;
  const C = matrix[0].length;
  const firstRow = matrix[0].includes(0);
  const firstCol = matrix.some((row) => row[0] === 0);
  for (let r = 1; r < R; r++)
    for (let c = 1; c < C; c++)
      if (matrix[r][c] === 0) matrix[r][0] = matrix[0][c] = 0;
  for (let r = 1; r < R; r++)
    for (let c = 1; c < C; c++)
      if (matrix[r][0] === 0 || matrix[0][c] === 0) matrix[r][c] = 0;
  if (firstRow) matrix[0].fill(0);
  if (firstCol) for (const row of matrix) row[0] = 0;
}`, [[[[[1, 1, 1], [1, 0, 1], [1, 1, 1]]], [[1, 0, 1], [0, 0, 0], [1, 0, 1]]], [[[[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]], [[0, 0, 0, 0], [0, 4, 5, 0], [0, 3, 1, 0]]]], { judge: { inPlace: 0 } }),

  P("rotate-image", "Rotate Image", "M", 1, T, "two-pointers",
    "Rotate a square matrix 90 degrees clockwise in place.",
    "1 ≤ n ≤ 20",
    "n = 1 | Odd n has a fixed centre",
    ["A rotation can be composed from two simpler reflections.", "No extra matrix is needed.", "Transpose, then reverse every row."],
    "Transpose then reverse rows.", ["O(n²)", "O(1)"],
    "Transposing the whole square, which swaps each pair twice | Reversing columns (rotates the other way)",
    "set-matrix-zeroes",
`function rotate(matrix: number[][]): void {
  for (let r = 0; r < matrix.length; r++)
    for (let c = r + 1; c < matrix.length; c++)
      [matrix[r][c], matrix[c][r]] = [matrix[c][r], matrix[r][c]];
  for (const row of matrix) row.reverse();
}`, [[[[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [[7, 4, 1], [8, 5, 2], [9, 6, 3]]], [[[[1]]], [[1]]]], { judge: { inPlace: 0 } }),

  P("largest-number", "Largest Number", "M", 2, T, "sorting",
    "Arrange non-negative integers so that their concatenation is the largest possible number, returned as a string.",
    "1 ≤ n ≤ 100 | 0 ≤ value ≤ 10^9",
    "All zeroes must give \"0\" | One element",
    ["The order of two numbers depends on how they look joined.", "Compare as strings.", "Sort so that a+b comes before b+a when a+b is larger."],
    "Custom comparator sort.", ["O(n log n)", "O(n)"],
    "Sorting numerically or by plain string order | Returning \"00\"",
    "merge-intervals group-anagrams",
`function largestNumber(nums: number[]): string {
  const s = nums.map(String).sort((a, b) => (b + a).localeCompare(a + b));
  return s[0] === "0" ? "0" : s.join("");
}`, [[[[10, 2]], "210"], [[[3, 30, 34, 5, 9]], "9534330"], [[[0, 0]], "0"]]),
];
