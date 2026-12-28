import { P } from "./build";

const T = "Stack and Queue";

export const stack = [
  P("valid-parentheses", "Valid Parentheses", "E", 0, T, "stack",
    "Decide whether every bracket in the string is closed by the matching type in the correct order.",
    "1 ≤ length ≤ 10^4 | only ()[]{}",
    "Odd length | Starts with a closer | Unclosed openers",
    ["The most recent opener must close first.", "Use a stack.", "Push the expected closer; on a closer, pop and compare."],
    "Stack of expected closers.", ["O(n)", "O(n)"],
    "Forgetting to check the stack is empty at the end",
    "min-stack evaluate-reverse-polish-notation generate-parentheses",
`function isValid(s: string): boolean {
  const close: Record<string, string> = { "(": ")", "[": "]", "{": "}" };
  const stack: string[] = [];
  for (const c of s) {
    if (close[c]) stack.push(close[c]);
    else if (stack.pop() !== c) return false;
  }
  return stack.length === 0;
}`, [[["()[]{}"], true], [["(]"], false], [["([)]"], false], [["("], false]]),

  P("min-stack", "Min Stack", "M", 0, T, "stack",
    "Design a stack supporting push, pop, top and retrieving the minimum, all in constant time.",
    "up to 3×10^4 operations | pop, top and getMin are only called on a non-empty stack",
    "Duplicate minimum values | Popping the current minimum",
    ["The minimum for a given depth never changes while that element stays.", "Store the running minimum alongside each value.", "Push [value, min(value, previousMin)]."],
    "Stack of value and minimum pairs.", ["O(1) per operation", "O(n)"],
    "Keeping a single min variable that cannot be restored after pop",
    "valid-parentheses sliding-window-maximum",
`class MinStack {
  private items: [number, number][] = [];
  push(val: number): void {
    const min = this.items.length ? Math.min(val, this.getMin()) : val;
    this.items.push([val, min]);
  }
  pop(): void {
    this.items.pop();
  }
  top(): number {
    return this.items[this.items.length - 1][0];
  }
  getMin(): number {
    return this.items[this.items.length - 1][1];
  }
}`, [[[["MinStack", "push", "push", "push", "getMin", "pop", "top", "getMin"], [[], [-2], [0], [-3], [], [], [], []]], [null, null, null, null, -3, null, 0, -2]]], { judge: { design: true } }),

  P("evaluate-reverse-polish-notation", "Evaluate Reverse Polish Notation", "M", 1, T, "stack",
    "Evaluate an arithmetic expression given in postfix form. Division truncates toward zero.",
    "1 ≤ tokens ≤ 10^4 | operators + - * / | valid expression",
    "Single number | Negative operands | Negative division",
    ["Operators apply to the two most recent values.", "A stack of numbers.", "The first pop is the right operand."],
    "Stack evaluation.", ["O(n)", "O(n)"],
    "Swapping operand order for - and / | Using floor instead of trunc",
    "valid-parentheses",
`function evalRPN(tokens: string[]): number {
  const st: number[] = [];
  const ops: Record<string, (a: number, b: number) => number> = {
    "+": (a, b) => a + b,
    "-": (a, b) => a - b,
    "*": (a, b) => a * b,
    "/": (a, b) => Math.trunc(a / b),
  };
  for (const t of tokens) {
    if (t in ops) {
      const b = st.pop()!;
      const a = st.pop()!;
      st.push(ops[t](a, b) || 0);
    } else st.push(Number(t));
  }
  return st[0];
}`, [[[["2", "1", "+", "3", "*"]], 9], [[["4", "13", "5", "/", "+"]], 6], [[["10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+"]], 22]]),

  P("daily-temperatures", "Daily Temperatures", "M", 0, T, "stack",
    "For each day, return how many days until a warmer temperature, or 0 if none.",
    "1 ≤ n ≤ 10^5",
    "Strictly decreasing | Equal temperatures are not warmer",
    ["Unresolved days form a decreasing sequence.", "Keep a stack of indices.", "While today is warmer than the top, pop and record the distance."],
    "Monotonic decreasing stack.", ["O(n)", "O(n)"],
    "Storing temperatures instead of indices | Using ≥ for warmer",
    "next-greater-element-i largest-rectangle-in-histogram",
`function dailyTemperatures(temps: number[]): number[] {
  const out = new Array<number>(temps.length).fill(0);
  const st: number[] = [];
  for (let i = 0; i < temps.length; i++) {
    while (st.length && temps[i] > temps[st[st.length - 1]]) {
      const j = st.pop()!;
      out[j] = i - j;
    }
    st.push(i);
  }
  return out;
}`, [[[[73, 74, 75, 71, 69, 72, 76, 73]], [1, 1, 4, 2, 1, 1, 0, 0]], [[[30, 20, 10]], [0, 0, 0]]]),

  P("next-greater-element-i", "Next Greater Element I", "E", 1, T, "stack",
    "nums1 is a subset of nums2 (distinct values). For each value of nums1 return the first larger value to its right in nums2, or -1.",
    "1 ≤ |nums1| ≤ |nums2| ≤ 1000 | distinct values",
    "No greater element | Last element",
    ["Precompute the answer for every value of nums2.", "Monotonic stack plus map.", "When a larger value arrives, it answers everything smaller on the stack."],
    "Monotonic stack with a lookup map.", ["O(n + m)", "O(n)"],
    "Nested scanning | Returning the index instead of the value",
    "daily-temperatures",
`function nextGreaterElement(nums1: number[], nums2: number[]): number[] {
  const next = new Map<number, number>();
  const st: number[] = [];
  for (const x of nums2) {
    while (st.length && st[st.length - 1] < x) next.set(st.pop()!, x);
    st.push(x);
  }
  return nums1.map((x) => next.get(x) ?? -1);
}`, [[[[4, 1, 2], [1, 3, 4, 2]], [-1, 3, -1]], [[[2, 4], [1, 2, 3, 4]], [3, -1]]]),

  P("largest-rectangle-in-histogram", "Largest Rectangle in Histogram", "H", 2, T, "stack",
    "Given bar heights of width 1, return the area of the largest rectangle inside the histogram.",
    "1 ≤ n ≤ 10^5 | 0 ≤ height ≤ 10^4",
    "Increasing heights | Zeroes split the histogram",
    ["Each bar defines a rectangle bounded by the first shorter bar on each side.", "Keep an increasing stack of indices.", "When popping, width runs from the new top + 1 to i - 1; append a sentinel 0."],
    "Monotonic increasing stack.", ["O(n)", "O(n)"],
    "Forgetting to flush the stack | Wrong width when the stack is empty",
    "trapping-rain-water daily-temperatures",
`function largestRectangleArea(heights: number[]): number {
  const st: number[] = [];
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const h = i === heights.length ? 0 : heights[i];
    while (st.length && heights[st[st.length - 1]] >= h) {
      const top = heights[st.pop()!];
      const width = st.length ? i - st[st.length - 1] - 1 : i;
      best = Math.max(best, top * width);
    }
    st.push(i);
  }
  return best;
}`, [[[[2, 1, 5, 6, 2, 3]], 10], [[[2, 4]], 4], [[[1, 1, 1]], 3]]),

  P("sliding-window-maximum", "Sliding Window Maximum", "H", 1, T, "queue",
    "Return the maximum of every contiguous window of size k.",
    "1 ≤ k ≤ n ≤ 10^5",
    "k = 1 | k = n | Repeated maxima",
    ["A smaller, older value can never be a future maximum.", "A deque of indices with decreasing values.", "Pop smaller values from the back, expired indices from the front."],
    "Monotonic deque.", ["O(n)", "O(k)"],
    "Using Array.shift on a long deque, which is O(n); keep a head index | Storing values so expiry is undetectable",
    "min-stack daily-temperatures",
`function maxSlidingWindow(nums: number[], k: number): number[] {
  const q: number[] = [];
  let head = 0;
  const out: number[] = [];
  for (let i = 0; i < nums.length; i++) {
    while (q.length > head && nums[q[q.length - 1]] <= nums[i]) q.pop();
    q.push(i);
    if (q[head] <= i - k) head++;
    if (i >= k - 1) out.push(nums[q[head]]);
  }
  return out;
}`, [[[[1, 3, -1, -3, 5, 3, 6, 7], 3], [3, 3, 5, 5, 6, 7]], [[[1], 1], [1]], [[[9, 8, 7], 2], [9, 8]]]),

  P("implement-queue-using-stacks", "Implement Queue Using Stacks", "E", 1, T, "queue",
    "Build a FIFO queue using only stack operations.",
    "up to 100 operations | pop and peek are only called on a non-empty queue",
    "Interleaved push and pop",
    ["Reversing a stack reverses the order.", "One inbox and one outbox.", "Move everything only when the outbox is empty."],
    "Two stacks with lazy transfer.", ["O(1) amortised", "O(n)"],
    "Transferring on every operation",
    "implement-stack-using-queues",
`class MyQueue {
  private input: number[] = [];
  private output: number[] = [];
  push(x: number): void {
    this.input.push(x);
  }
  pop(): number {
    this.peek();
    return this.output.pop()!;
  }
  peek(): number {
    if (!this.output.length) while (this.input.length) this.output.push(this.input.pop()!);
    return this.output[this.output.length - 1];
  }
  empty(): boolean {
    return !this.input.length && !this.output.length;
  }
}`, [[[["MyQueue", "push", "push", "peek", "pop", "empty"], [[], [1], [2], [], [], []]], [null, null, null, 1, 1, false]]], { judge: { design: true } }),

  P("implement-stack-using-queues", "Implement Stack Using Queues", "E", 2, T, "queue",
    "Build a LIFO stack using only queue operations.",
    "up to 100 operations | pop and top are only called on a non-empty stack",
    "Alternating push and pop",
    ["Make the newest element sit at the front.", "A single queue suffices.", "After pushing, rotate the earlier elements behind it."],
    "Rotate on push.", ["O(n) push, O(1) pop", "O(n)"],
    "Using array pop, which is not a queue operation",
    "implement-queue-using-stacks",
`class MyStack {
  private q: number[] = [];
  push(x: number): void {
    this.q.push(x);
    for (let i = 1; i < this.q.length; i++) this.q.push(this.q.shift()!);
  }
  pop(): number {
    return this.q.shift()!;
  }
  top(): number {
    return this.q[0];
  }
  empty(): boolean {
    return this.q.length === 0;
  }
}`, [[[["MyStack", "push", "push", "top", "pop", "empty"], [[], [1], [2], [], [], []]], [null, null, null, 2, 2, false]]], { judge: { design: true } }),
];
