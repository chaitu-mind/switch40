import { P } from "./build";

const T = "Two Pointers";
const W = "Sliding Window";

export const pointers = [
  P("3sum", "3Sum", "M", 0, T, "two-pointers",
    "Return all unique triplets of values that sum to zero.",
    "3 ≤ n ≤ 3000 | -10^5 ≤ value ≤ 10^5",
    "All zeroes | Many duplicates | No solution",
    ["Fix one value; the rest is a two-sum.", "Sort, then use two converging pointers.", "Skip equal values for the fixed element and after recording a match."],
    "Sort plus two pointers per anchor.", ["O(n²)", "O(1) extra besides sort and output"],
    "Emitting duplicate triplets | Sorting numbers without a comparator",
    "two-sum container-with-most-water",
`function threeSum(nums: number[]): number[][] {
  const a = [...nums].sort((x, y) => x - y);
  const out: number[][] = [];
  for (let i = 0; i < a.length - 2 && a[i] <= 0; i++) {
    if (i && a[i] === a[i - 1]) continue;
    let l = i + 1;
    let r = a.length - 1;
    while (l < r) {
      const sum = a[i] + a[l] + a[r];
      if (sum < 0) l++;
      else if (sum > 0) r--;
      else {
        out.push([a[i], a[l], a[r]]);
        while (l < r && a[l] === a[l + 1]) l++;
        l++;
        r--;
      }
    }
  }
  return out;
}`, [[[[-1, 0, 1, 2, -1, -4]], [[-1, -1, 2], [-1, 0, 1]]], [[[0, 1, 1]], []], [[[0, 0, 0, 0]], [[0, 0, 0]]]], { judge: { compare: "deepSet" } }),

  P("container-with-most-water", "Container With Most Water", "M", 0, T, "two-pointers",
    "Given line heights, pick two lines that together with the x-axis hold the most water. Return that area.",
    "2 ≤ n ≤ 10^5 | 0 ≤ height ≤ 10^4",
    "Two lines | Equal heights",
    ["Area is limited by the shorter line.", "Start with the widest pair.", "Move the shorter side inward; moving the taller one can never help."],
    "Converging two pointers.", ["O(n)", "O(1)"],
    "Moving the taller side | Using max instead of min for height",
    "trapping-rain-water 3sum",
`function maxArea(height: number[]): number {
  let l = 0;
  let r = height.length - 1;
  let best = 0;
  while (l < r) {
    best = Math.max(best, (r - l) * Math.min(height[l], height[r]));
    if (height[l] < height[r]) l++;
    else r--;
  }
  return best;
}`, [[[[1, 8, 6, 2, 5, 4, 8, 3, 7]], 49], [[[1, 1]], 1]]),

  P("trapping-rain-water", "Trapping Rain Water", "H", 1, T, "two-pointers",
    "Given an elevation map with unit-width bars, return how much water it traps.",
    "1 ≤ n ≤ 2×10^4 | 0 ≤ height ≤ 10^5",
    "Monotonic slopes trap nothing | Fewer than three bars",
    ["Water above a bar = min(max left, max right) - height.", "You only need the smaller of the two maxima.", "Advance the side with the lower bar, adding its own max minus height."],
    "Two pointers with running maxima.", ["O(n)", "O(1)"],
    "Adding negative water | Processing the taller side first",
    "container-with-most-water largest-rectangle-in-histogram product-of-array-except-self",
`function trap(height: number[]): number {
  let l = 0;
  let r = height.length - 1;
  let leftMax = 0;
  let rightMax = 0;
  let water = 0;
  while (l < r) {
    if (height[l] < height[r]) {
      leftMax = Math.max(leftMax, height[l]);
      water += leftMax - height[l++];
    } else {
      rightMax = Math.max(rightMax, height[r]);
      water += rightMax - height[r--];
    }
  }
  return water;
}`, [[[[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], 6], [[[4, 2, 0, 3, 2, 5]], 9], [[[1, 2]], 0]]),

  P("remove-duplicates-from-sorted-array", "Remove Duplicates from Sorted Array", "E", 1, T, "two-pointers",
    "Compact a sorted array in place so each value appears once at the front, and return how many unique values there are.",
    "1 ≤ n ≤ 3×10^4 | sorted ascending",
    "All equal | Already unique",
    ["Duplicates are adjacent.", "Use a read pointer and a write pointer.", "Write only when the value differs from the last written one."],
    "Slow and fast write pointers.", ["O(n)", "O(1)"],
    "Using splice inside the loop (O(n²)) | Returning the array instead of the count",
    "move-zeroes",
`function removeDuplicates(nums: number[]): number {
  let write = 1;
  for (let read = 1; read < nums.length; read++)
    if (nums[read] !== nums[write - 1]) nums[write++] = nums[read];
  return write;
}`, [[[[1, 1, 2]], [1, 2]], [[[0, 0, 1, 1, 1, 2, 2, 3, 3, 4]], [0, 1, 2, 3, 4]]], { judge: { inPlace: 0, compare: "prefix" } }),

  P("move-zeroes", "Move Zeroes", "E", 1, T, "two-pointers",
    "Move all zeroes to the end in place while keeping the order of the other values.",
    "1 ≤ n ≤ 10^4",
    "No zeroes | All zeroes",
    ["Non-zero values just need to be compacted forward.", "One write index is enough.", "Swap each non-zero into the write position."],
    "Stable partition with a write pointer.", ["O(n)", "O(1)"],
    "Breaking relative order with a swap from the end",
    "remove-duplicates-from-sorted-array",
`function moveZeroes(nums: number[]): void {
  let write = 0;
  for (let read = 0; read < nums.length; read++)
    if (nums[read] !== 0) {
      [nums[write], nums[read]] = [nums[read], nums[write]];
      write++;
    }
}`, [[[[0, 1, 0, 3, 12]], [1, 3, 12, 0, 0]], [[[0]], [0]]], { judge: { inPlace: 0 } }),

  P("minimum-size-subarray-sum", "Minimum Size Subarray Sum", "M", 1, W, "sliding-window",
    "For positive integers, return the length of the shortest contiguous subarray with sum at least target, or 0.",
    "1 ≤ n ≤ 10^5 | values are positive | 1 ≤ target ≤ 10^9",
    "No subarray reaches target | A single element suffices",
    ["All values are positive, so the sum grows and shrinks predictably.", "Keep a running window sum.", "While sum ≥ target, record the length and remove from the left."],
    "Shrinkable window.", ["O(n)", "O(1)"],
    "Using if instead of while when shrinking | Returning Infinity instead of 0",
    "minimum-window-substring maximum-average-subarray",
`function minSubArrayLen(target: number, nums: number[]): number {
  let left = 0;
  let sum = 0;
  let best = Infinity;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    while (sum >= target) {
      best = Math.min(best, right - left + 1);
      sum -= nums[left++];
    }
  }
  return best === Infinity ? 0 : best;
}`, [[[7, [2, 3, 1, 2, 4, 3]], 2], [[4, [1, 4, 4]], 1], [[11, [1, 1, 1]], 0]]),

  P("maximum-average-subarray", "Maximum Average Subarray", "E", 2, W, "sliding-window",
    "Return the highest average among all contiguous subarrays of exactly length k.",
    "1 ≤ k ≤ n ≤ 10^5",
    "k = n | All negative",
    ["Consecutive windows differ by two elements.", "Maintain a fixed-size window sum.", "Add the entering value, subtract the leaving one."],
    "Fixed-size sliding window.", ["O(n)", "O(1)"],
    "Recomputing each window from scratch | Initialising best to 0",
    "minimum-size-subarray-sum permutation-in-string",
`function findMaxAverage(nums: number[], k: number): number {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += nums[i];
  let best = sum;
  for (let i = k; i < nums.length; i++) {
    sum += nums[i] - nums[i - k];
    best = Math.max(best, sum);
  }
  return best / k;
}`, [[[[1, 12, -5, -6, 50, 3], 4], 12.75], [[[5], 1], 5]], { judge: { compare: "float" } }),

  P("permutation-in-string", "Permutation in String", "M", 1, W, "sliding-window",
    "Return true if some substring of s2 is a permutation of s1.",
    "1 ≤ lengths ≤ 10^4 | lowercase letters",
    "s1 longer than s2 | Match at the very end",
    ["A permutation has the same length and counts.", "Slide a window of length |s1| with a 26-slot count.", "Keep one difference array; a match means every slot is zero."],
    "Fixed window over letter counts.", ["O(n)", "O(1)"],
    "Sorting every window | Not removing the outgoing character",
    "find-all-anagrams valid-anagram longest-substring-without-repeating-characters",
`function checkInclusion(s1: string, s2: string): boolean {
  const diff = new Array<number>(26).fill(0);
  const at = (c: string) => c.charCodeAt(0) - 97;
  for (const c of s1) diff[at(c)]++;
  for (let i = 0; i < s2.length; i++) {
    diff[at(s2[i])]--;
    if (i >= s1.length) diff[at(s2[i - s1.length])]++;
    if (diff.every((d) => d === 0)) return true;
  }
  return false;
}`, [[["ab", "eidbaooo"], true], [["ab", "eidboaoo"], false], [["adc", "dcda"], true]]),

  P("find-all-anagrams", "Find All Anagrams in a String", "M", 1, W, "sliding-window",
    "Return every start index in s where an anagram of p begins.",
    "1 ≤ lengths ≤ 3×10^4 | lowercase letters",
    "p longer than s | Overlapping matches",
    ["Same as checking for a permutation, but collect all positions.", "Fixed window of size |p| with letter counts.", "When all counts balance, record i - |p| + 1."],
    "Fixed window over letter counts.", ["O(n)", "O(1)"],
    "Recording the end index instead of the start",
    "permutation-in-string minimum-window-substring valid-anagram",
`function findAnagrams(s: string, p: string): number[] {
  const diff = new Array<number>(26).fill(0);
  const at = (c: string) => c.charCodeAt(0) - 97;
  for (const c of p) diff[at(c)]++;
  const out: number[] = [];
  for (let i = 0; i < s.length; i++) {
    diff[at(s[i])]--;
    if (i >= p.length) diff[at(s[i - p.length])]++;
    if (i >= p.length - 1 && diff.every((d) => d === 0)) out.push(i - p.length + 1);
  }
  return out;
}`, [[["cbaebabacd", "abc"], [0, 6]], [["abab", "ab"], [0, 1, 2]]]),
];
