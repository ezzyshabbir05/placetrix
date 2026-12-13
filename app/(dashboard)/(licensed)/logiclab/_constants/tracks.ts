export interface PrepTrack {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  targetRole: string;
  targetCompanies: string[];
  difficultyFocus: "Easy-Heavy" | "Mixed" | "Medium-Hard";
  badgeText: string;
  estimatedHours: number;
  iconName: "Award" | "Briefcase" | "Cpu" | "Layers" | "Code2" | "Grid" | "ArrowLeftRight" | "Zap";
  problemNumbers: number[];
  /** Topic tags used to automatically include newly added problems (#126+) matching this track */
  topicTags?: string[];
  /** Maximum difficulty permitted when auto-including new problems beyond the curated catalog */
  autoSyncMaxDifficulty?: "Easy" | "Medium" | "Hard";
  /** Problem numbers explicitly kept out of topic auto-sync */
  excludeNumbers?: number[];
}

export const CURATED_MAX_PROBLEM_NUMBER = 125;

export const PREP_TRACKS: PrepTrack[] = [
  {
    id: "campus-recruitment-foundations",
    title: "Campus Placement Foundations",
    slug: "campus-recruitment-foundations",
    subtitle: "32 Essential Warmups & Service Drive Patterns",
    description:
      "Essential arrays, strings, hashing, bit basics, and real-world campus coding scenarios tailored for TCS NQT/Digital, Infosys, Cognizant, Wipro, and Accenture drives.",
    targetRole: "Campus Hiring • TCS NQT, Infosys & Service Drives",
    targetCompanies: ["TCS", "Infosys", "Wipro", "Cognizant", "Accenture"],
    difficultyFocus: "Easy-Heavy",
    badgeText: "Campus Starter",
    estimatedHours: 14,
    iconName: "Award",
    problemNumbers: [
      28, 1, 6, 24, 27, 32, 14, 13, 11, 26,
      77, 15, 25, 18, 41, 42, 78, 74, 5, 22,
      101, 105, 106, 111, 112, 116, 117, 120,
      16, 49, 102, 113,
    ],
    topicTags: ["Simulation", "TCS", "Infosys", "Wipro", "Cognizant", "Accenture"],
    autoSyncMaxDifficulty: "Easy",
  },
  {
    id: "product-sde1-core-interview",
    title: "Product SDE-1 Blind Essentials",
    slug: "product-sde1-core-interview",
    subtitle: "36 High-Yield Interview Classics in Progressive Order",
    description:
      "High-signal interview classics across Amazon, Google, Microsoft, Meta, and Flipkart — structured cleanly from foundational warmups through core patterns and Hard capstones.",
    targetRole: "Product SDE-1 • Tier-1 & Unicorn Rounds",
    targetCompanies: ["Amazon", "Google", "Microsoft", "Meta", "Flipkart"],
    difficultyFocus: "Mixed",
    badgeText: "Interview Standard",
    estimatedHours: 24,
    iconName: "Briefcase",
    problemNumbers: [
      28, 5, 18, 22,
      19, 3, 16, 35, 49, 61,
      8, 33, 21, 34, 97,
      30, 4, 39, 37, 40, 103, 29,
      43, 44, 48, 51, 52, 54, 57, 59,
      9, 46, 47, 81, 86, 90,
    ],
  },
  {
    id: "dynamic-programming-mastery",
    title: "Dynamic Programming Mastery",
    slug: "dynamic-programming-mastery",
    subtitle: "25 Pure State-Transition, Grid, Knapsack & String DP Problems",
    description:
      "Complete progression from 1D state transitions (Climbing Stairs, House Robber, Coin Change) to 2D grids, 0/1 Knapsack, string DP, and Hard optimization rounds.",
    targetRole: "Online Assessments & Product SDE-1/2",
    targetCompanies: ["Google", "Amazon", "Microsoft", "Goldman Sachs", "Flipkart"],
    difficultyFocus: "Medium-Hard",
    badgeText: "High Yield DP",
    estimatedHours: 22,
    iconName: "Cpu",
    problemNumbers: [
      22, 5, 50, 69,
      16, 57, 118, 51, 121, 52, 60, 55, 124, 59, 97,
      54, 56, 119,
      104, 110, 122, 123, 53, 125, 95,
    ],
    topicTags: ["Dynamic Programming", "Knapsack"],
    excludeNumbers: [29, 58, 87],
  },
  {
    id: "strings-sliding-window-deep-dive",
    title: "Strings & Sliding Window",
    slug: "strings-sliding-window-deep-dive",
    subtitle: "24 Substring, Anagram, Palindrome & Monotonic Window Problems",
    description:
      "Master character frequency maps, palindrome patterns, substring matching, and fixed/variable sliding windows — from basics to Minimum Window Substring.",
    targetRole: "Coding Screening & Technical Phone Screens",
    targetCompanies: ["Meta", "Amazon", "Google", "Uber", "Microsoft"],
    difficultyFocus: "Mixed",
    badgeText: "Pattern Focus",
    estimatedHours: 16,
    iconName: "Code2",
    problemNumbers: [
      63, 15, 75, 25, 67, 71, 80, 78, 42, 99, 120, 72,
      21, 114, 108, 34, 97, 98, 94, 96, 100, 102,
      81, 90,
    ],
    topicTags: ["Sliding Window", "String Matching", "String"],
    excludeNumbers: [18, 41],
  },
  {
    id: "binary-search-matrix-mastery",
    title: "Binary Search & Matrix",
    slug: "binary-search-matrix-mastery",
    subtitle: "22 Rotated Search, Answer-Space Binary Search & 2D Grid Problems",
    description:
      "Sharpen boundary precision on rotated arrays, search-on-answer problems, 2D matrix traversal, BFS grid flood-fills, and path navigation.",
    targetRole: "Algorithmic Speed & Grid Interviews",
    targetCompanies: ["Google", "Amazon", "Microsoft", "Uber", "Adobe"],
    difficultyFocus: "Mixed",
    badgeText: "O(log N) & 2D",
    estimatedHours: 15,
    iconName: "Grid",
    problemNumbers: [
      11, 26, 68, 65,
      23, 4, 12, 20, 7, 30, 39, 73,
      37, 45, 76, 93, 40, 103, 119,
      46, 110, 125,
    ],
    topicTags: ["Binary Search", "Matrix"],
    excludeNumbers: [35],
  },
  {
    id: "two-pointers-intervals-sorting",
    title: "Two Pointers, Arrays & Sorting",
    slug: "two-pointers-intervals-sorting",
    subtitle: "21 Partitioning, k-Sum, Intervals, Prefix Sum & Quickselect",
    description:
      "Partitioning, k-Sum narrowing, interval merging, prefix/suffix products, quickselect, and cyclic sorting tricks frequently tested in first coding rounds.",
    targetRole: "Screening Rounds & Core Problem Solving",
    targetCompanies: ["Amazon", "Google", "Meta", "Flipkart", "Adobe"],
    difficultyFocus: "Mixed",
    badgeText: "Core Patterns",
    estimatedHours: 15,
    iconName: "ArrowLeftRight",
    problemNumbers: [
      24, 64, 66, 63, 77, 10, 111,
      23, 8, 33, 82, 83, 49, 35, 19, 3, 61, 62, 89,
      9, 47,
    ],
    topicTags: ["Two Pointers", "Sorting", "Prefix Sum", "Union Find"],
  },
  {
    id: "backtracking-recursion-essentials",
    title: "Backtracking & Recursion",
    slug: "backtracking-recursion-essentials",
    subtitle: "9 Decision-Tree, Subset, Permutation & Constraint Pruning Problems",
    description:
      "Build clean recursive decision trees and state pruning for subsets, permutations, combination search, grid word matching, N-Queens, and Sudoku Solver.",
    targetRole: "Deep Algorithmic & Product Rounds",
    targetCompanies: ["Google", "Amazon", "Meta", "Uber", "Microsoft"],
    difficultyFocus: "Medium-Hard",
    badgeText: "State Space",
    estimatedHours: 10,
    iconName: "Layers",
    problemNumbers: [48, 43, 44, 87, 84, 38, 89, 85, 91],
    topicTags: ["Backtracking", "Recursion"],
    excludeNumbers: [40, 74],
  },
  {
    id: "stacks-queues-bit-greedy",
    title: "Stacks, Queues, Greedy & Bits",
    slug: "stacks-queues-bit-greedy",
    subtitle: "19 Monotonic Stacks, Deque Windows, Greedy & Bitwise Identities",
    description:
      "Monotonic stacks & deques, queue simulations, greedy jump decisions, and bitwise XOR/masking identities essential for time-constrained rounds.",
    targetRole: "Online Assessments & Fast Coding Rounds",
    targetCompanies: ["Amazon", "Google", "Microsoft", "Goldman Sachs", "TCS"],
    difficultyFocus: "Mixed",
    badgeText: "Toolkit Track",
    estimatedHours: 14,
    iconName: "Zap",
    problemNumbers: [
      18, 107, 117, 78, 1, 14, 50, 74, 79, 70, 116,
      29, 58, 109, 113,
      81, 86, 95, 115,
    ],
    topicTags: ["Stack", "Monotonic Stack", "Queue", "Monotonic Deque", "Greedy", "Bit Manipulation"],
  },
];

const DIFFICULTY_RANK: Record<string, number> = {
  easy: 0,
  medium: 1,
  hard: 2,
};

function getDifficultyRank(diff?: string | null): number {
  if (!diff) return 2;
  return DIFFICULTY_RANK[diff.trim().toLowerCase()] ?? 2;
}

export interface TrackProblemMinimal {
  id?: string;
  number?: number | null;
  title?: string;
  difficulty?: string | null;
  tags?: string[] | null;
}

export function getTrackById(id: string): PrepTrack | undefined {
  return PREP_TRACKS.find((t) => t.id === id || t.slug === id);
}

/**
 * Resolves the ordered list of problem numbers for a track.
 * Preserves the hand-curated sequence for catalog problems (#1..#125) and
 * automatically includes newly created problems (#126+) whose tags match the track.
 */
export function resolveTrackProblemNumbers(
  track: PrepTrack,
  allProblems?: TrackProblemMinimal[]
): number[] {
  if (!allProblems || allProblems.length === 0) {
    return track.problemNumbers;
  }

  const byNumber = new Map<number, TrackProblemMinimal>();
  for (const p of allProblems) {
    if (typeof p.number === "number") {
      byNumber.set(p.number, p);
    }
  }

  const curated = track.problemNumbers.filter((num) => byNumber.has(num));
  const seen = new Set<number>(curated);
  const excluded = new Set<number>(track.excludeNumbers || []);

  if (!track.topicTags || track.topicTags.length === 0) {
    return curated;
  }

  const normalizedTopics = new Set(track.topicTags.map((t) => t.trim().toLowerCase()));
  const maxRank =
    track.autoSyncMaxDifficulty != null ? getDifficultyRank(track.autoSyncMaxDifficulty) : 2;

  const extraProblems: TrackProblemMinimal[] = [];
  for (const p of allProblems) {
    const num = p.number;
    if (typeof num !== "number") continue;
    if (num <= CURATED_MAX_PROBLEM_NUMBER) continue;
    if (seen.has(num) || excluded.has(num)) continue;

    const diffRank = getDifficultyRank(p.difficulty);
    if (diffRank > maxRank) continue;

    const tags = p.tags || [];
    if (tags.some((t) => normalizedTopics.has(t.trim().toLowerCase()))) {
      extraProblems.push(p);
      seen.add(num);
    }
  }

  extraProblems.sort((a, b) => {
    const diffDiff = getDifficultyRank(a.difficulty) - getDifficultyRank(b.difficulty);
    if (diffDiff !== 0) return diffDiff;
    return (a.number || 0) - (b.number || 0);
  });

  return [...curated, ...extraProblems.map((p) => p.number as number)];
}

/**
 * Resolves ordered problem objects for a track from an arbitrary problem list.
 */
export function resolveTrackProblems<T extends TrackProblemMinimal>(
  track: PrepTrack,
  allProblems: T[]
): T[] {
  const byNumber = new Map<number, T>();
  for (const p of allProblems) {
    if (typeof p.number === "number") {
      byNumber.set(p.number, p);
    }
  }
  const numbers = resolveTrackProblemNumbers(track, allProblems);
  return numbers.map((n) => byNumber.get(n)).filter((p): p is T => !!p);
}

export function isProblemInTrack(
  problemNumber: number,
  trackId: string,
  allProblems?: TrackProblemMinimal[]
): boolean {
  const track = getTrackById(trackId);
  if (!track) return false;
  if (allProblems && allProblems.length > 0) {
    return resolveTrackProblemNumbers(track, allProblems).includes(problemNumber);
  }
  return track.problemNumbers.includes(problemNumber);
}
