import { P } from "./build";

const T = "Strings";
const W = "Sliding Window";

export const strings = [
  P("valid-anagram", "Valid Anagram", "E", 0, T, "hash",
    "Return true if the second string is a rearrangement of the first.",
    "1 ≤ length ≤ 5×10^4 | lowercase English letters",
    "Different lengths | Same letters, different counts",
    ["Anagrams have identical letter counts.", "One count map is enough.", "Increment for s, decrement for t, fail when a count goes missing."],
    "Character frequency comparison.", ["O(n)", "O(k) for k distinct characters"],
    "Comparing sets instead of counts | Skipping the length check",
    "group-anagrams find-all-anagrams permutation-in-string",
`function isAnagram(s: string, t: string): boolean {
  if (s.length !== t.length) return false;
  const count = new Map<string, number>();
  for (const c of s) count.set(c, (count.get(c) ?? 0) + 1);
  for (const c of t) {
    const n = count.get(c);
    if (!n) return false;
    count.set(c, n - 1);
  }
  return true;
}`, [[["anagram", "nagaram"], true], [["rat", "car"], false], [["a", "ab"], false]]),

  P("group-anagrams", "Group Anagrams", "M", 0, T, "hash",
    "Group the words that are anagrams of one another. Group and word order do not matter.",
    "1 ≤ words ≤ 10^4 | 0 ≤ length ≤ 100 | lowercase letters",
    "Empty string | All words in one group | Duplicate words",
    ["Anagrams share a canonical form.", "Map from canonical key to list of words.", "Key by sorted letters, or by a 26-count signature."],
    "Hash by canonical key.", ["O(n·k log k)", "O(n·k)"],
    "Building a count key without a separator so counts run together",
    "valid-anagram top-k-frequent-elements",
`function groupAnagrams(strs: string[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const s of strs) {
    const key = [...s].sort().join("");
    const group = groups.get(key);
    if (group) group.push(s);
    else groups.set(key, [s]);
  }
  return [...groups.values()];
}`, [[[["eat", "tea", "tan", "ate", "nat", "bat"]], [["bat"], ["nat", "tan"], ["ate", "eat", "tea"]]], [[[""]], [[""]]], [[["a"]], [["a"]]]], { judge: { compare: "deepSet" } }),

  P("longest-substring-without-repeating-characters", "Longest Substring Without Repeating Characters", "M", 0, W, "sliding-window",
    "Return the length of the longest substring in which no character repeats.",
    "0 ≤ length ≤ 5×10^4 | letters, digits, symbols and spaces",
    "Empty string | All same character | Repeat outside the current window (abba)",
    ["Keep a window that is always valid and grow it rightward.", "A Map of last seen index lets the left edge jump.", "left = max(left, last[c] + 1) before measuring the window."],
    "Variable-size sliding window with last-seen indices.", ["O(n)", "O(min(n, alphabet))"],
    "Moving left backwards on an old occurrence (the abba case) | Confusing substring with subsequence",
    "minimum-window-substring permutation-in-string find-all-anagrams longest-repeating-character-replacement",
`function lengthOfLongestSubstring(s: string): number {
  const last = new Map<string, number>();
  let left = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    const seen = last.get(s[right]);
    if (seen !== undefined) left = Math.max(left, seen + 1);
    last.set(s[right], right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`, [[["abcabcbb"], 3], [["bbbbb"], 1], [["pwwkew"], 3], [["abba"], 2], [[""], 0]]),

  P("longest-repeating-character-replacement", "Longest Repeating Character Replacement", "M", 1, W, "sliding-window",
    "You may change at most k characters of an uppercase string. Return the longest substring of one repeated letter you can create.",
    "1 ≤ length ≤ 10^5 | 0 ≤ k ≤ length | uppercase letters",
    "k = 0 | k ≥ length",
    ["A window works if length - count of its most common letter ≤ k.", "Keep a frequency table of the window.", "When invalid, slide the left edge one step; the best size never needs to shrink."],
    "Window bounded by replacements needed.", ["O(n)", "O(1)"],
    "Recomputing the maximum by scanning on every step is correct but unnecessary | Forgetting to decrement the outgoing letter",
    "longest-substring-without-repeating-characters minimum-window-substring",
`function characterReplacement(s: string, k: number): number {
  const count: Record<string, number> = {};
  let left = 0;
  let top = 0;
  for (let right = 0; right < s.length; right++) {
    count[s[right]] = (count[s[right]] ?? 0) + 1;
    top = Math.max(top, count[s[right]]);
    if (right - left + 1 - top > k) count[s[left++]]--;
  }
  return s.length - left;
}`, [[["ABAB", 2], 4], [["AABABBA", 1], 4], [["A", 0], 1]]),

  P("minimum-window-substring", "Minimum Window Substring", "H", 1, W, "sliding-window",
    "Return the shortest substring of s containing every character of t including multiplicity, or an empty string.",
    "1 ≤ |s|, |t| ≤ 10^5 | upper and lowercase letters",
    "t longer than s | Repeated characters in t | No valid window",
    ["Expand until the window is valid, then shrink while it stays valid.", "Track how many characters are still missing.", "need[c] > 0 means c is still required; negative means surplus."],
    "Sliding window with a need map and missing counter.", ["O(|s| + |t|)", "O(alphabet)"],
    "Ignoring multiplicity | Decrementing missing for surplus characters",
    "longest-substring-without-repeating-characters find-all-anagrams permutation-in-string",
`function minWindow(s: string, t: string): string {
  const need = new Map<string, number>();
  for (const c of t) need.set(c, (need.get(c) ?? 0) + 1);
  let missing = t.length;
  let left = 0;
  let start = 0;
  let size = Infinity;
  for (let right = 0; right < s.length; right++) {
    const c = s[right];
    const n = need.get(c) ?? 0;
    if (n > 0) missing--;
    need.set(c, n - 1);
    while (missing === 0) {
      if (right - left + 1 < size) {
        size = right - left + 1;
        start = left;
      }
      const out = s[left++];
      const m = need.get(out)! + 1;
      need.set(out, m);
      if (m > 0) missing++;
    }
  }
  return size === Infinity ? "" : s.slice(start, start + size);
}`, [[["ADOBECODEBANC", "ABC"], "BANC"], [["a", "a"], "a"], [["a", "aa"], ""]]),

  P("valid-palindrome", "Valid Palindrome", "E", 0, "Two Pointers", "two-pointers",
    "Ignoring case and non-alphanumeric characters, decide whether the text reads the same both ways.",
    "1 ≤ length ≤ 2×10^5 | printable ASCII",
    "Only punctuation | Digits mixed with letters",
    ["Compare from both ends inward.", "No new string is required.", "Skip non-alphanumerics on each side before comparing."],
    "Converging pointers.", ["O(n)", "O(1)"],
    "Treating digits as non-alphanumeric | Letting pointers cross inside the skip loops",
    "longest-palindromic-substring palindromic-substrings 3sum",
`function isPalindrome(s: string): boolean {
  const ok = (c: string) => /[a-z0-9]/i.test(c);
  let i = 0;
  let j = s.length - 1;
  while (i < j) {
    if (!ok(s[i])) i++;
    else if (!ok(s[j])) j--;
    else if (s[i++].toLowerCase() !== s[j--].toLowerCase()) return false;
  }
  return true;
}`, [[["A man, a plan, a canal: Panama"], true], [["race a car"], false], [[" "], true], [["0P"], false]]),

  P("longest-palindromic-substring", "Longest Palindromic Substring", "M", 1, T, "two-pointers",
    "Return a longest substring that is a palindrome.",
    "1 ≤ length ≤ 1000 | digits and letters",
    "Single character | Even-length palindromes | Several equally long answers",
    ["Every palindrome has a centre.", "There are 2n-1 centres: each character and each gap.", "Expand from each centre while ends match and keep the widest."],
    "Expand around centre.", ["O(n²)", "O(1)"],
    "Handling only odd lengths | Off-by-one when slicing after the expansion overshoots",
    "palindromic-substrings valid-palindrome",
`function longestPalindrome(s: string): string {
  let start = 0;
  let size = 0;
  const expand = (i: number, j: number) => {
    while (i >= 0 && j < s.length && s[i] === s[j]) {
      i--;
      j++;
    }
    if (j - i - 1 > size) {
      size = j - i - 1;
      start = i + 1;
    }
  };
  for (let c = 0; c < s.length; c++) {
    expand(c, c);
    expand(c, c + 1);
  }
  return s.slice(start, start + size);
}`, [[["babad"], "bab"], [["cbbd"], "bb"], [["a"], "a"]], { judge: { check: "palindrome" } }),

  P("palindromic-substrings", "Palindromic Substrings", "M", 2, T, "two-pointers",
    "Count the substrings that are palindromes, counting different positions separately.",
    "1 ≤ length ≤ 1000 | lowercase letters",
    "All identical characters | No repeats",
    ["Each successful centre expansion is one palindrome.", "Use both odd and even centres.", "Increment a counter inside the expansion loop."],
    "Expand around centre and count.", ["O(n²)", "O(1)"],
    "Counting distinct strings instead of positions",
    "longest-palindromic-substring",
`function countSubstrings(s: string): number {
  let total = 0;
  for (let c = 0; c < 2 * s.length - 1; c++) {
    let i = c >> 1;
    let j = i + (c % 2);
    while (i >= 0 && j < s.length && s[i] === s[j]) {
      total++;
      i--;
      j++;
    }
  }
  return total;
}`, [[["abc"], 3], [["aaa"], 6]]),

  P("string-to-integer-atoi", "String to Integer (atoi)", "M", 2, T, "recursion",
    "Parse an integer: skip leading spaces, read an optional sign, then digits until a non-digit. Clamp to the signed 32-bit range.",
    "0 ≤ length ≤ 200",
    "No digits | Sign without digits | Overflow in either direction",
    ["It is a small state machine: spaces, sign, digits.", "No data structure is needed.", "Accumulate digit by digit and clamp as soon as the limit is passed."],
    "Single left-to-right scan with clamping.", ["O(n)", "O(1)"],
    "Using parseInt or Number, which accept different formats | Allowing a second sign",
    "longest-common-prefix",
`function myAtoi(s: string): number {
  let i = 0;
  while (s[i] === " ") i++;
  let sign = 1;
  if (s[i] === "+" || s[i] === "-") sign = s[i++] === "-" ? -1 : 1;
  let n = 0;
  while (s[i] >= "0" && s[i] <= "9") {
    n = n * 10 + Number(s[i++]);
    if (sign * n >= 2147483647) return 2147483647;
    if (sign * n <= -2147483648) return -2147483648;
  }
  return sign * n || 0;
}`, [[["42"], 42], [["   -042"], -42], [["1337c0d3"], 1337], [["words 987"], 0], [["-91283472332"], -2147483648], [["+-12"], 0]]),

  P("encode-and-decode-strings", "Encode and Decode Strings", "M", 2, T, "hash",
    "Design a reversible encoding of a list of arbitrary strings into one string. Here the function round-trips: it encodes then decodes, and must return the original list.",
    "0 ≤ strings ≤ 200 | strings may contain any character, including delimiters",
    "Empty list vs list with one empty string | Strings containing digits and #",
    ["Any delimiter can also appear in the data.", "Prefix each string with its length.", "Encode as length#content; decode by reading the length then slicing exactly that many characters."],
    "Length-prefixed encoding.", ["O(total length)", "O(total length)"],
    "Splitting on a delimiter | Failing to distinguish [] from [\"\"]",
    "longest-common-prefix",
`function roundTrip(strs: string[]): string[] {
  const encoded = strs.map((s) => s.length + "#" + s).join("");
  const out: string[] = [];
  let i = 0;
  while (i < encoded.length) {
    const hash = encoded.indexOf("#", i);
    const end = hash + 1 + Number(encoded.slice(i, hash));
    out.push(encoded.slice(hash + 1, end));
    i = end;
  }
  return out;
}`, [[[["neet", "code", "love", "you"]], ["neet", "code", "love", "you"]], [[["a#b", "", "3#"]], ["a#b", "", "3#"]], [[[]], []], [[[""]], [""]]]),

  P("find-the-index-of-the-first-occurrence-in-a-string", "Find the Index of the First Occurrence in a String", "E", 2, T, "two-pointers",
    "Return the first index at which needle occurs inside haystack, or -1.",
    "1 ≤ lengths ≤ 10^4 | lowercase letters",
    "Needle longer than haystack | Overlapping partial matches",
    ["Brute force is acceptable; say so, then mention KMP.", "KMP precomputes the longest proper prefix that is also a suffix.", "On mismatch, fall back using that table instead of rewinding the haystack."],
    "KMP prefix function.", ["O(n + m)", "O(m)"],
    "Only calling indexOf in an interview that asks you to implement it",
    "longest-common-prefix",
`function strStr(haystack: string, needle: string): number {
  const lps = new Array<number>(needle.length).fill(0);
  for (let i = 1, k = 0; i < needle.length; i++) {
    while (k && needle[i] !== needle[k]) k = lps[k - 1];
    if (needle[i] === needle[k]) k++;
    lps[i] = k;
  }
  for (let i = 0, k = 0; i < haystack.length; i++) {
    while (k && haystack[i] !== needle[k]) k = lps[k - 1];
    if (haystack[i] === needle[k]) k++;
    if (k === needle.length) return i - k + 1;
  }
  return -1;
}`, [[["sadbutsad", "sad"], 0], [["leetcode", "leeto"], -1], [["mississippi", "issip"], 4]]),

  P("longest-common-prefix", "Longest Common Prefix", "E", 2, T, "two-pointers",
    "Return the longest prefix shared by all strings.",
    "1 ≤ strings ≤ 200 | 0 ≤ length ≤ 200",
    "One string | An empty string | No common prefix",
    ["The answer is no longer than the first string.", "Compare column by column.", "Stop at the first index where any string differs or ends."],
    "Vertical scanning.", ["O(total characters)", "O(1)"],
    "Not handling shorter strings",
    "encode-and-decode-strings",
`function longestCommonPrefix(strs: string[]): string {
  const first = strs[0];
  for (let i = 0; i < first.length; i++)
    if (strs.some((s) => s[i] !== first[i])) return first.slice(0, i);
  return first;
}`, [[[["flower", "flow", "flight"]], "fl"], [[["dog", "racecar", "car"]], ""], [[["a"]], "a"]]),
];
