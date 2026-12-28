import { P } from "./build";

const G = "Greedy";
const B = "Bit Manipulation";

export const greedy = [
  P("jump-game", "Jump Game", "M", 0, G, "greedy",
    "Each value is the maximum jump length from that index. Decide whether the last index is reachable.",
    "1 ≤ n ≤ 10^4", "Zero that traps | n = 1",
    ["Only the farthest reachable index matters.", "One variable.", "Fail if i exceeds reach; else reach = max(reach, i + nums[i])."],
    "Track farthest reach.", ["O(n)", "O(1)"],
    "Always taking the longest jump",
    "jump-game-ii gas-station",
`function canJump(nums: number[]): boolean {
  let reach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false;
    reach = Math.max(reach, i + nums[i]);
  }
  return true;
}`, [[[[2, 3, 1, 1, 4]], true], [[[3, 2, 1, 0, 4]], false], [[[0]], true]]),

  P("jump-game-ii", "Jump Game II", "M", 1, G, "greedy",
    "Return the fewest jumps to reach the last index, which is guaranteed reachable.",
    "1 ≤ n ≤ 10^4", "n = 1",
    ["Think in BFS layers of indices.", "Track the current layer's end and farthest reach.", "Increment jumps when i hits the layer end."],
    "Greedy layer expansion.", ["O(n)", "O(1)"],
    "Iterating to the last index and counting one jump too many",
    "jump-game",
`function jump(nums: number[]): number {
  let jumps = 0;
  let end = 0;
  let far = 0;
  for (let i = 0; i < nums.length - 1; i++) {
    far = Math.max(far, i + nums[i]);
    if (i === end) {
      jumps++;
      end = far;
    }
  }
  return jumps;
}`, [[[[2, 3, 1, 1, 4]], 2], [[[2, 3, 0, 1, 4]], 2], [[[0]], 0]]),

  P("gas-station", "Gas Station", "M", 1, G, "greedy",
    "Stations form a circle. Return the start index that lets you complete the loop, or -1. The answer is unique if it exists.",
    "1 ≤ n ≤ 10^5", "Total gas below total cost",
    ["If total gas ≥ total cost a solution exists.", "A running tank.", "When the tank goes negative, restart after that station."],
    "Single pass with reset.", ["O(n)", "O(1)"],
    "Simulating from every start",
    "jump-game",
`function canCompleteCircuit(gas: number[], cost: number[]): number {
  let total = 0;
  let tank = 0;
  let start = 0;
  for (let i = 0; i < gas.length; i++) {
    const d = gas[i] - cost[i];
    total += d;
    tank += d;
    if (tank < 0) {
      start = i + 1;
      tank = 0;
    }
  }
  return total < 0 ? -1 : start;
}`, [[[[1, 2, 3, 4, 5], [3, 4, 5, 1, 2]], 3], [[[2, 3, 4], [3, 4, 3]], -1]]),

  P("non-overlapping-intervals", "Non-overlapping Intervals", "M", 1, G, "intervals",
    "Return the minimum number of intervals to remove so the rest do not overlap. Touching ends are fine.",
    "1 ≤ n ≤ 10^5", "Identical intervals",
    ["Keep as many as possible.", "Sort by end.", "Keep an interval if it starts at or after the last kept end."],
    "Activity selection.", ["O(n log n)", "O(n)"],
    "Sorting by start and always keeping the first",
    "merge-intervals meeting-rooms-ii",
`function eraseOverlapIntervals(intervals: number[][]): number {
  const a = [...intervals].sort((x, y) => x[1] - y[1]);
  let end = -Infinity;
  let removed = 0;
  for (const [s, e] of a) {
    if (s >= end) end = e;
    else removed++;
  }
  return removed;
}`, [[[[[1, 2], [2, 3], [3, 4], [1, 3]]], 1], [[[[1, 2], [1, 2], [1, 2]]], 2], [[[[1, 2], [2, 3]]], 0]]),

  P("meeting-rooms-ii", "Meeting Rooms II", "M", 0, G, "intervals",
    "Return the minimum number of rooms needed to host all meetings given as [start, end).",
    "0 ≤ n ≤ 10^4", "Back-to-back meetings share a room | No meetings",
    ["The answer is the peak number of simultaneous meetings.", "Sort starts and ends separately (or a min-heap of end times).", "For each start, free a room if the earliest end has passed."],
    "Sweep over sorted starts and ends.", ["O(n log n)", "O(n)"],
    "Treating end == start as an overlap",
    "merge-intervals non-overlapping-intervals",
`function minMeetingRooms(intervals: number[][]): number {
  const starts = intervals.map((i) => i[0]).sort((a, b) => a - b);
  const ends = intervals.map((i) => i[1]).sort((a, b) => a - b);
  let rooms = 0;
  let free = 0;
  for (const s of starts) {
    if (s >= ends[free]) free++;
    else rooms++;
  }
  return rooms;
}`, [[[[[0, 30], [5, 10], [15, 20]]], 2], [[[[7, 10], [2, 4]]], 1], [[[[1, 5], [5, 8]]], 1], [[[]], 0]]),

  P("single-number", "Single Number", "E", 1, B, "bit",
    "Every value appears twice except one. Find it in constant space.",
    "1 ≤ n ≤ 3×10^4", "Negative values | n = 1",
    ["x ^ x = 0.", "No structure needed.", "XOR everything."],
    "XOR reduction.", ["O(n)", "O(1)"],
    "Using a map and missing the O(1) space requirement",
    "missing-number majority-element",
`function singleNumber(nums: number[]): number {
  return nums.reduce((a, b) => a ^ b, 0);
}`, [[[[2, 2, 1]], 1], [[[4, 1, 2, 1, 2]], 4], [[[-3]], -3]]),

  P("number-of-1-bits", "Number of 1 Bits", "E", 2, B, "bit",
    "Count the set bits of a non-negative 32-bit integer.",
    "0 ≤ n ≤ 2^31 - 1", "0 | All bits set",
    ["n & (n - 1) clears the lowest set bit.", "A counter.", "Loop until n is zero."],
    "Kernighan's method.", ["O(set bits)", "O(1)"],
    "Using >> on values with the sign bit set",
    "counting-bits reverse-bits",
`function hammingWeight(n: number): number {
  let count = 0;
  while (n !== 0) {
    n &= n - 1;
    count++;
  }
  return count;
}`, [[[11], 3], [[128], 1], [[2147483645], 30]]),

  P("counting-bits", "Counting Bits", "E", 2, B, "bit",
    "Return the number of set bits of every integer from 0 to n.",
    "0 ≤ n ≤ 10^5", "n = 0",
    ["Reuse smaller answers.", "An array.", "bits[i] = bits[i >> 1] + (i & 1)."],
    "DP on bits.", ["O(n)", "O(n)"],
    "Counting each number independently",
    "number-of-1-bits",
`function countBits(n: number): number[] {
  const out = new Array<number>(n + 1).fill(0);
  for (let i = 1; i <= n; i++) out[i] = out[i >> 1] + (i & 1);
  return out;
}`, [[[2], [0, 1, 1]], [[5], [0, 1, 1, 2, 1, 2]], [[0], [0]]]),

  P("missing-number", "Missing Number", "E", 1, B, "bit",
    "An array holds n distinct numbers from 0..n. Return the missing one.",
    "1 ≤ n ≤ 10^4", "Missing 0 or n",
    ["Compare against the full range.", "XOR or arithmetic sum.", "XOR indices 0..n with all values."],
    "XOR with the index range.", ["O(n)", "O(1)"],
    "Forgetting to include n",
    "single-number find-all-duplicates",
`function missingNumber(nums: number[]): number {
  return nums.reduce((acc, x, i) => acc ^ x ^ (i + 1), 0);
}`, [[[[3, 0, 1]], 2], [[[0, 1]], 2], [[[9, 6, 4, 2, 3, 5, 7, 0, 1]], 8]]),

  P("reverse-bits", "Reverse Bits", "E", 2, B, "bit",
    "Reverse the 32 bits of an unsigned integer.",
    "0 ≤ n < 2^32", "0 | Highest bit set",
    ["Move bits one at a time from one end to the other.", "A result accumulator.", "Use >>> 0 to keep the value unsigned in JavaScript."],
    "Shift and collect 32 times.", ["O(32)", "O(1)"],
    "Returning a negative number because of signed shifts",
    "number-of-1-bits",
`function reverseBits(n: number): number {
  let out = 0;
  for (let i = 0; i < 32; i++) {
    out = (out << 1) | (n & 1);
    n >>>= 1;
  }
  return out >>> 0;
}`, [[[43261596], 964176192], [[4294967293], 3221225471]]),
];
