import { P } from "./build";

export const designProblems = [
  P("lru-cache", "LRU Cache", "M", 0, "Linked Lists", "linked-list",
    "Design a cache with fixed capacity where get and put run in O(1) and the least recently used key is evicted.",
    "1 ≤ capacity ≤ 3000 | up to 2×10^5 operations | get returns -1 when absent", "Updating an existing key | Capacity 1",
    ["You need O(1) lookup and O(1) reordering.", "Hash map plus doubly linked list; a JS Map keeps insertion order.", "On access delete and reinsert; evict the first key."],
    "Map insertion order as recency list. Be ready to implement the linked list by hand.", ["O(1) per operation", "O(capacity)"],
    "Not refreshing recency on put of an existing key",
    "min-stack",
`class LRUCache {
  private map = new Map<number, number>();
  constructor(private capacity: number) {}
  get(key: number): number {
    const v = this.map.get(key);
    if (v === undefined) return -1;
    this.map.delete(key);
    this.map.set(key, v);
    return v;
  }
  put(key: number, value: number): void {
    this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) this.map.delete(this.map.keys().next().value!);
  }
}`, [[[["LRUCache", "put", "put", "get", "put", "get", "put", "get", "get", "get"], [[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]]], [null, null, null, 1, null, -1, null, -1, 3, 4]]], { judge: { design: true }, secondary: "Arrays and Hashing" }),
];
