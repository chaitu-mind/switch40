import { P } from "./build";

const T = "Linked Lists";
const list = { args: ["list" as const], output: "list" as const };

export const lists = [
  P("reverse-linked-list", "Reverse Linked List", "E", 0, T, "linked-list",
    "Reverse a singly linked list and return the new head.",
    "0 ≤ nodes ≤ 5000",
    "Empty list | One node",
    ["Each node's next must point to its predecessor.", "Three references: previous, current, next.", "Save next, rewire, advance."],
    "Iterative pointer reversal.", ["O(n)", "O(1)"],
    "Losing the rest of the list by rewiring before saving next",
    "reverse-nodes-in-k-group reorder-list",
`function reverseList(head: ListNode | null): ListNode | null {
  let prev: ListNode | null = null;
  while (head) {
    const next = head.next;
    head.next = prev;
    prev = head;
    head = next;
  }
  return prev;
}`, [[[[1, 2, 3, 4, 5]], [5, 4, 3, 2, 1]], [[[]], []]], { judge: list }),

  P("merge-two-sorted-lists", "Merge Two Sorted Lists", "E", 0, T, "linked-list",
    "Splice two sorted linked lists into one sorted list.",
    "0 ≤ nodes each ≤ 50 | sorted ascending",
    "One or both empty | Equal values",
    ["Always take the smaller head.", "A dummy node removes head special cases.", "Attach the non-empty remainder at the end."],
    "Dummy head merge.", ["O(m + n)", "O(1)"],
    "Forgetting the remainder",
    "merge-k-sorted-lists add-two-numbers",
`function mergeTwoLists(a: ListNode | null, b: ListNode | null): ListNode | null {
  const dummy = new ListNode();
  let tail = dummy;
  while (a && b) {
    if (a.val <= b.val) {
      tail.next = a;
      a = a.next;
    } else {
      tail.next = b;
      b = b.next;
    }
    tail = tail.next;
  }
  tail.next = a ?? b;
  return dummy.next;
}`, [[[[1, 2, 4], [1, 3, 4]], [1, 1, 2, 3, 4, 4]], [[[], []], []], [[[], [0]], [0]]], { judge: { args: ["list", "list"], output: "list" } }),

  P("linked-list-cycle", "Linked List Cycle", "E", 0, T, "fast-slow",
    "Decide whether a linked list contains a cycle. Test input is [values, index the tail links back to, or -1].",
    "0 ≤ nodes ≤ 10^4",
    "Empty list | Self loop | No cycle",
    ["A faster runner laps a slower one only on a loop.", "Two pointers, speeds 1 and 2.", "Return true if they ever reference the same node."],
    "Floyd's tortoise and hare.", ["O(n)", "O(1)"],
    "Comparing values instead of node references | Missing fast.next null check",
    "linked-list-cycle-ii",
`function hasCycle(head: ListNode | null): boolean {
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = slow!.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}`, [[[[[3, 2, 0, -4], 1]], true], [[[[1, 2], 0]], true], [[[[1], -1]], false]], { judge: { args: ["cycle"] } }),

  P("linked-list-cycle-ii", "Linked List Cycle II", "M", 1, T, "fast-slow",
    "Return the node where the cycle begins, or null. Test input is [values, cycle index]; the expected value is that index.",
    "0 ≤ nodes ≤ 10^4",
    "No cycle | Cycle starts at head",
    ["First detect the meeting point.", "Distance from head to entry equals distance from meeting point to entry, modulo the loop.", "Restart one pointer at head and step both by one until they meet."],
    "Floyd detection plus entry finding.", ["O(n)", "O(1)"],
    "Returning the meeting point instead of the entry",
    "linked-list-cycle",
`function detectCycle(head: ListNode | null): ListNode | null {
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = slow!.next;
    fast = fast.next.next;
    if (slow === fast) {
      let a = head;
      while (a !== slow) {
        a = a!.next;
        slow = slow!.next;
      }
      return a;
    }
  }
  return null;
}`, [[[[[3, 2, 0, -4], 1]], 1], [[[[1, 2], 0]], 0], [[[[1], -1]], -1]], { judge: { args: ["cycle"], output: "cycleIndex" } }),

  P("remove-nth-node-from-end", "Remove Nth Node From End", "M", 0, T, "fast-slow",
    "Remove the n-th node counting from the end and return the head.",
    "1 ≤ n ≤ length ≤ 30",
    "Removing the head | Single node",
    ["A fixed gap between two pointers locates the node in one pass.", "Use a dummy before the head.", "Advance fast n steps, then move both until fast is last; skip slow.next."],
    "Two pointers with a gap.", ["O(n)", "O(1)"],
    "No dummy node, so removing the head breaks",
    "reorder-list linked-list-cycle",
`function removeNthFromEnd(head: ListNode | null, n: number): ListNode | null {
  const dummy = new ListNode(0, head);
  let slow = dummy;
  let fast = dummy;
  for (let i = 0; i < n; i++) fast = fast.next!;
  while (fast.next) {
    fast = fast.next;
    slow = slow.next!;
  }
  slow.next = slow.next!.next;
  return dummy.next;
}`, [[[[1, 2, 3, 4, 5], 2], [1, 2, 3, 5]], [[[1], 1], []], [[[1, 2], 2], [2]]], { judge: list }),

  P("reorder-list", "Reorder List", "M", 1, T, "linked-list",
    "Reorder L0, L1, …, Ln into L0, Ln, L1, Ln-1, … by relinking nodes in place.",
    "1 ≤ nodes ≤ 5×10^4",
    "Odd and even lengths | One or two nodes",
    ["It interleaves the first half with the reversed second half.", "Find the middle with fast and slow pointers.", "Split, reverse the second half, then weave."],
    "Middle, reverse, merge.", ["O(n)", "O(1)"],
    "Not cutting the first half, which creates a cycle",
    "reverse-linked-list remove-nth-node-from-end",
`function reorderList(head: ListNode | null): void {
  let slow = head;
  let fast = head?.next ?? null;
  while (fast && fast.next) {
    slow = slow!.next;
    fast = fast.next.next;
  }
  let second = slow?.next ?? null;
  if (slow) slow.next = null;
  let prev: ListNode | null = null;
  while (second) {
    const next: ListNode | null = second.next;
    second.next = prev;
    prev = second;
    second = next;
  }
  let first = head;
  while (prev) {
    const a: ListNode | null = first!.next;
    const b: ListNode | null = prev.next;
    first!.next = prev;
    prev.next = a;
    first = a;
    prev = b;
  }
}`, [[[[1, 2, 3, 4]], [1, 4, 2, 3]], [[[1, 2, 3, 4, 5]], [1, 5, 2, 4, 3]], [[[1]], [1]]], { judge: { args: ["list"], inPlace: 0 } }),

  P("add-two-numbers", "Add Two Numbers", "M", 1, T, "linked-list",
    "Two numbers are stored as digit lists, least significant first. Return their sum in the same form.",
    "1 ≤ nodes ≤ 100 | digits 0-9 | no leading zeros",
    "Different lengths | Final carry",
    ["Add column by column with a carry.", "Dummy head for the result.", "Loop while either list or the carry remains."],
    "Digit-wise addition.", ["O(max(m,n))", "O(max(m,n))"],
    "Dropping the last carry | Converting to Number and losing precision",
    "merge-two-sorted-lists",
`function addTwoNumbers(a: ListNode | null, b: ListNode | null): ListNode | null {
  const dummy = new ListNode();
  let tail = dummy;
  let carry = 0;
  while (a || b || carry) {
    const sum = (a?.val ?? 0) + (b?.val ?? 0) + carry;
    carry = sum > 9 ? 1 : 0;
    tail = tail.next = new ListNode(sum % 10);
    a = a?.next ?? null;
    b = b?.next ?? null;
  }
  return dummy.next;
}`, [[[[2, 4, 3], [5, 6, 4]], [7, 0, 8]], [[[9, 9, 9], [1]], [0, 0, 0, 1]]], { judge: { args: ["list", "list"], output: "list" } }),

  P("copy-list-with-random-pointer", "Copy List with Random Pointer", "M", 1, T, "linked-list",
    "Deep copy a list whose nodes also have a random pointer. Test input is [value, random index] pairs. Construct nodes with new RandomNode(val).",
    "0 ≤ nodes ≤ 1000",
    "Empty list | random pointing to itself or null",
    ["Random targets may not exist yet when first visited.", "Map each original node to its copy.", "First pass creates copies, second pass wires next and random."],
    "Two passes with a node map.", ["O(n)", "O(n)"],
    "Pointing copies back at original nodes",
    "clone-graph",
`function copyRandomList(head: RandomNode | null): RandomNode | null {
  const map = new Map<RandomNode, RandomNode>();
  for (let n = head; n; n = n.next) map.set(n, new RandomNode(n.val));
  for (let n = head; n; n = n.next) {
    const copy = map.get(n)!;
    copy.next = n.next ? map.get(n.next)! : null;
    copy.random = n.random ? map.get(n.random)! : null;
  }
  return head ? map.get(head)! : null;
}`, [[[[[7, null], [13, 0], [11, 4], [10, 2], [1, 0]]], [[7, null], [13, 0], [11, 4], [10, 2], [1, 0]]], [[[[1, 0]]], [[1, 0]]], [[[]], []]], { judge: { args: ["randomList"], output: "randomList" } }),

  P("reverse-nodes-in-k-group", "Reverse Nodes in k-Group", "H", 2, T, "linked-list",
    "Reverse the list k nodes at a time. A final group shorter than k stays as it is.",
    "1 ≤ k ≤ nodes ≤ 5000",
    "k = 1 | Length not divisible by k",
    ["Check a full group exists before reversing.", "Remember the node before the group.", "Reverse the group so its tail links to the following node, then advance."],
    "Iterative group reversal with a dummy head.", ["O(n)", "O(1)"],
    "Reversing the short tail | Losing the connection between groups",
    "reverse-linked-list",
`function reverseKGroup(head: ListNode | null, k: number): ListNode | null {
  const dummy = new ListNode(0, head);
  let before = dummy;
  while (true) {
    let end: ListNode | null = before;
    for (let i = 0; i < k && end; i++) end = end.next;
    if (!end) return dummy.next;
    const start = before.next!;
    let prev: ListNode | null = end.next;
    let cur: ListNode | null = start;
    for (let i = 0; i < k; i++) {
      const next: ListNode | null = cur!.next;
      cur!.next = prev;
      prev = cur;
      cur = next;
    }
    before.next = end;
    before = start;
  }
}`, [[[[1, 2, 3, 4, 5], 2], [2, 1, 4, 3, 5]], [[[1, 2, 3, 4, 5], 3], [3, 2, 1, 4, 5]], [[[1], 1], [1]]], { judge: list }),
];
