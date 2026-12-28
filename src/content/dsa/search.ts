import { P } from "./build";

const T = "Binary Search";

export const search = [
  P("binary-search", "Binary Search", "E", 0, T, "binary-search",
    "Return the index of target in a sorted array of distinct integers, or -1.",
    "1 ≤ n ≤ 10^4 | sorted ascending, distinct",
    "Target below or above all values | Single element",
    ["Each comparison can discard half the range.", "Two bounds only.", "Loop while lo ≤ hi and move past mid."],
    "Classic binary search.", ["O(log n)", "O(1)"],
    "lo < hi with inclusive bounds | Setting lo = mid and looping forever",
    "search-in-rotated-sorted-array search-a-2d-matrix find-first-and-last-position",
`function search(nums: number[], target: number): number {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`, [[[[-1, 0, 3, 5, 9, 12], 9], 4], [[[-1, 0, 3, 5, 9, 12], 2], -1], [[[5], 5], 0]]),

  P("search-in-rotated-sorted-array", "Search in Rotated Sorted Array", "M", 0, T, "binary-search",
    "Find the target in a sorted array of distinct values that was rotated at an unknown point.",
    "1 ≤ n ≤ 5000 | distinct values",
    "Not rotated | Two elements",
    ["At least one half around mid is still sorted.", "No extra structure.", "Identify the sorted half, test whether target lies inside it, and keep that half or the other."],
    "Binary search choosing the sorted half.", ["O(log n)", "O(1)"],
    "Using < where ≤ is needed when lo equals mid",
    "find-minimum-in-rotated-sorted-array binary-search",
`function search(nums: number[], target: number): number {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`, [[[[4, 5, 6, 7, 0, 1, 2], 0], 4], [[[4, 5, 6, 7, 0, 1, 2], 3], -1], [[[3, 1], 1], 1]]),

  P("find-minimum-in-rotated-sorted-array", "Find Minimum in Rotated Sorted Array", "M", 1, T, "binary-search",
    "Return the smallest value in a rotated sorted array of distinct values.",
    "1 ≤ n ≤ 5000 | distinct values",
    "Not rotated | n = 1",
    ["The minimum is the rotation point.", "Compare mid with the right end.", "If nums[mid] > nums[hi] go right of mid, else keep mid."],
    "Binary search on the pivot.", ["O(log n)", "O(1)"],
    "Comparing with the left end, which fails when unrotated | hi = mid - 1 skips the answer",
    "search-in-rotated-sorted-array",
`function findMin(nums: number[]): number {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] > nums[hi]) lo = mid + 1;
    else hi = mid;
  }
  return nums[lo];
}`, [[[[3, 4, 5, 1, 2]], 1], [[[4, 5, 6, 7, 0, 1, 2]], 0], [[[11, 13, 15, 17]], 11]]),

  P("search-a-2d-matrix", "Search a 2D Matrix", "M", 1, T, "binary-search",
    "Each row is sorted and starts after the previous row ends. Decide whether target is present.",
    "1 ≤ rows, cols ≤ 100",
    "Single cell | Target between rows",
    ["The matrix is one sorted list laid out in rows.", "Index k maps to row k / cols and column k % cols.", "Binary search over 0..rows·cols-1."],
    "Binary search on the flattened index.", ["O(log(mn))", "O(1)"],
    "Using rows instead of cols for the index mapping",
    "binary-search",
`function searchMatrix(matrix: number[][], target: number): boolean {
  const cols = matrix[0].length;
  let lo = 0;
  let hi = matrix.length * cols - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const v = matrix[Math.floor(mid / cols)][mid % cols];
    if (v === target) return true;
    if (v < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return false;
}`, [[[[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 3], true], [[[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 13], false]]),

  P("find-first-and-last-position", "Find First and Last Position of Element", "M", 1, T, "binary-search",
    "In a sorted array with duplicates, return the first and last index of target, or [-1,-1].",
    "0 ≤ n ≤ 10^5 | non-decreasing",
    "Empty array | All equal to target",
    ["Two boundary searches.", "A lower-bound helper does both.", "first = lowerBound(t); last = lowerBound(t+1) - 1."],
    "Two lower-bound searches.", ["O(log n)", "O(1)"],
    "Scanning linearly from a found index (O(n))",
    "binary-search",
`function searchRange(nums: number[], target: number): number[] {
  const lowerBound = (t: number) => {
    let lo = 0;
    let hi = nums.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (nums[mid] < t) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };
  const first = lowerBound(target);
  if (nums[first] !== target) return [-1, -1];
  return [first, lowerBound(target + 1) - 1];
}`, [[[[5, 7, 7, 8, 8, 10], 8], [3, 4]], [[[5, 7, 7, 8, 8, 10], 6], [-1, -1]], [[[], 0], [-1, -1]]]),

  P("koko-eating-bananas", "Koko Eating Bananas", "M", 0, T, "binary-search",
    "Each hour one pile is chosen and up to s bananas are eaten from it. Return the smallest speed s that finishes all piles within h hours.",
    "1 ≤ piles ≤ 10^4 | piles ≤ h ≤ 10^9 | 1 ≤ pile ≤ 10^9",
    "h equals the number of piles | Very large h",
    ["If speed s works, every faster speed works.", "Search over speeds, not the array.", "hours(s) = Σ ceil(pile / s); find the first s with hours ≤ h."],
    "Binary search on the answer.", ["O(n log max)", "O(1)"],
    "Starting lo at 0 | Using floor for hours",
    "capacity-to-ship-packages",
`function minEatingSpeed(piles: number[], h: number): number {
  let lo = 1;
  let hi = Math.max(...piles);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const hours = piles.reduce((sum, p) => sum + Math.ceil(p / mid), 0);
    if (hours <= h) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`, [[[[3, 6, 7, 11], 8], 4], [[[30, 11, 23, 4, 20], 5], 30], [[[30, 11, 23, 4, 20], 6], 23]]),

  P("capacity-to-ship-packages", "Capacity to Ship Packages Within D Days", "M", 1, T, "binary-search",
    "Packages ship in order. Return the smallest daily capacity that ships them all within the given number of days.",
    "1 ≤ days ≤ n ≤ 5×10^4 | 1 ≤ weight ≤ 500",
    "days = 1 | days = n",
    ["Feasibility is monotonic in capacity.", "Bounds: heaviest package to total weight.", "Greedily fill each day and count the days needed."],
    "Binary search on capacity with greedy check.", ["O(n log sum)", "O(1)"],
    "Lower bound smaller than the heaviest package | Reordering packages",
    "koko-eating-bananas",
`function shipWithinDays(weights: number[], days: number): number {
  let lo = Math.max(...weights);
  let hi = weights.reduce((a, b) => a + b, 0);
  while (lo < hi) {
    const cap = (lo + hi) >> 1;
    let need = 1;
    let load = 0;
    for (const w of weights) {
      if (load + w > cap) {
        need++;
        load = 0;
      }
      load += w;
    }
    if (need <= days) hi = cap;
    else lo = cap + 1;
  }
  return lo;
}`, [[[[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5], 15], [[[3, 2, 2, 4, 1, 4], 3], 6], [[[1, 2, 3, 1, 1], 4], 3]]),

  P("median-of-two-sorted-arrays", "Median of Two Sorted Arrays", "H", 2, T, "binary-search",
    "Return the median of two sorted arrays combined, in logarithmic time.",
    "0 ≤ m, n ≤ 1000 | m + n ≥ 1",
    "One array empty | All of one array below the other | Even total length",
    ["The median splits the combined data into two equal halves.", "Choose a cut in the smaller array; the other cut follows.", "Binary search until max(left) ≤ min(right); use ±Infinity at edges."],
    "Binary search on the partition of the smaller array.", ["O(log min(m,n))", "O(1)"],
    "Searching the longer array | Mishandling empty sides",
    "kth-largest-element find-median-from-data-stream",
`function findMedianSortedArrays(a: number[], b: number[]): number {
  if (a.length > b.length) [a, b] = [b, a];
  const half = (a.length + b.length + 1) >> 1;
  let lo = 0;
  let hi = a.length;
  while (lo <= hi) {
    const i = (lo + hi) >> 1;
    const j = half - i;
    const al = i > 0 ? a[i - 1] : -Infinity;
    const ar = i < a.length ? a[i] : Infinity;
    const bl = j > 0 ? b[j - 1] : -Infinity;
    const br = j < b.length ? b[j] : Infinity;
    if (al > br) hi = i - 1;
    else if (bl > ar) lo = i + 1;
    else if ((a.length + b.length) % 2) return Math.max(al, bl);
    else return (Math.max(al, bl) + Math.min(ar, br)) / 2;
  }
  return 0;
}`, [[[[1, 3], [2]], 2], [[[1, 2], [3, 4]], 2.5], [[[], [1]], 1]], { judge: { compare: "float" } }),
];
