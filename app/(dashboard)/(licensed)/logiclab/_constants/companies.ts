export interface CompanyInfo {
  id: string;
  name: string;
  slug: string;
  aliases: string[];
  category: "FAANG / Tier-1" | "Product" | "FinTech" | "Mass Recruiter / IT Services";
  badgeStyles: {
    bg: string;
    text: string;
    border: string;
    dot: string;
  };
  defaultFrequency: number;
}

export const COMPANY_CATALOG: CompanyInfo[] = [
  {
    id: "amazon",
    name: "Amazon",
    slug: "amazon",
    aliases: ["amazon", "amzn", "aws"],
    category: "FAANG / Tier-1",
    badgeStyles: {
      bg: "bg-amber-500/10 dark:bg-amber-500/15",
      text: "text-amber-700 dark:text-amber-400",
      border: "border-amber-500/30",
      dot: "bg-amber-500",
    },
    defaultFrequency: 36,
  },
  {
    id: "google",
    name: "Google",
    slug: "google",
    aliases: ["google", "goog", "alphabet"],
    category: "FAANG / Tier-1",
    badgeStyles: {
      bg: "bg-blue-500/10 dark:bg-blue-500/15",
      text: "text-blue-700 dark:text-blue-400",
      border: "border-blue-500/30",
      dot: "bg-blue-500",
    },
    defaultFrequency: 28,
  },
  {
    id: "microsoft",
    name: "Microsoft",
    slug: "microsoft",
    aliases: ["microsoft", "msft"],
    category: "FAANG / Tier-1",
    badgeStyles: {
      bg: "bg-sky-500/10 dark:bg-sky-500/15",
      text: "text-sky-700 dark:text-sky-400",
      border: "border-sky-500/30",
      dot: "bg-sky-500",
    },
    defaultFrequency: 30,
  },
  {
    id: "meta",
    name: "Meta",
    slug: "meta",
    aliases: ["meta", "facebook", "fb"],
    category: "FAANG / Tier-1",
    badgeStyles: {
      bg: "bg-indigo-500/10 dark:bg-indigo-500/15",
      text: "text-indigo-700 dark:text-indigo-400",
      border: "border-indigo-500/30",
      dot: "bg-indigo-500",
    },
    defaultFrequency: 24,
  },
  {
    id: "apple",
    name: "Apple",
    slug: "apple",
    aliases: ["apple", "aapl"],
    category: "FAANG / Tier-1",
    badgeStyles: {
      bg: "bg-zinc-500/10 dark:bg-zinc-500/15",
      text: "text-zinc-700 dark:text-zinc-300",
      border: "border-zinc-500/30",
      dot: "bg-zinc-400",
    },
    defaultFrequency: 18,
  },
  {
    id: "uber",
    name: "Uber",
    slug: "uber",
    aliases: ["uber"],
    category: "Product",
    badgeStyles: {
      bg: "bg-neutral-500/10 dark:bg-neutral-500/15",
      text: "text-neutral-800 dark:text-neutral-200",
      border: "border-neutral-500/30",
      dot: "bg-neutral-500",
    },
    defaultFrequency: 20,
  },
  {
    id: "flipkart",
    name: "Flipkart",
    slug: "flipkart",
    aliases: ["flipkart", "fk"],
    category: "Product",
    badgeStyles: {
      bg: "bg-yellow-500/10 dark:bg-yellow-500/15",
      text: "text-yellow-700 dark:text-yellow-400",
      border: "border-yellow-500/30",
      dot: "bg-yellow-500",
    },
    defaultFrequency: 22,
  },
  {
    id: "adobe",
    name: "Adobe",
    slug: "adobe",
    aliases: ["adobe"],
    category: "Product",
    badgeStyles: {
      bg: "bg-rose-500/10 dark:bg-rose-500/15",
      text: "text-rose-700 dark:text-rose-400",
      border: "border-rose-500/30",
      dot: "bg-rose-500",
    },
    defaultFrequency: 19,
  },
  {
    id: "goldman_sachs",
    name: "Goldman Sachs",
    slug: "goldman-sachs",
    aliases: ["goldman sachs", "goldman", "gs"],
    category: "FinTech",
    badgeStyles: {
      bg: "bg-orange-500/10 dark:bg-orange-500/15",
      text: "text-orange-700 dark:text-orange-400",
      border: "border-orange-500/30",
      dot: "bg-orange-500",
    },
    defaultFrequency: 25,
  },
  {
    id: "tcs",
    name: "TCS",
    slug: "tcs",
    aliases: ["tcs", "tata consultancy services", "tcs digital", "tcs nqt", "tcs ninja", "tcs prime"],
    category: "Mass Recruiter / IT Services",
    badgeStyles: {
      bg: "bg-purple-500/10 dark:bg-purple-500/15",
      text: "text-purple-700 dark:text-purple-400",
      border: "border-purple-500/30",
      dot: "bg-purple-500",
    },
    defaultFrequency: 45,
  },
  {
    id: "infosys",
    name: "Infosys",
    slug: "infosys",
    aliases: ["infosys", "infy", "infosys sp", "infosys dse"],
    category: "Mass Recruiter / IT Services",
    badgeStyles: {
      bg: "bg-cyan-500/10 dark:bg-cyan-500/15",
      text: "text-cyan-700 dark:text-cyan-400",
      border: "border-cyan-500/30",
      dot: "bg-cyan-500",
    },
    defaultFrequency: 38,
  },
  {
    id: "cognizant",
    name: "Cognizant",
    slug: "cognizant",
    aliases: ["cognizant", "cts", "genc", "genc elevate", "genc next"],
    category: "Mass Recruiter / IT Services",
    badgeStyles: {
      bg: "bg-teal-500/10 dark:bg-teal-500/15",
      text: "text-teal-700 dark:text-teal-400",
      border: "border-teal-500/30",
      dot: "bg-teal-500",
    },
    defaultFrequency: 32,
  },
  {
    id: "accenture",
    name: "Accenture",
    slug: "accenture",
    aliases: ["accenture", "ase", "fse"],
    category: "Mass Recruiter / IT Services",
    badgeStyles: {
      bg: "bg-violet-500/10 dark:bg-violet-500/15",
      text: "text-violet-700 dark:text-violet-400",
      border: "border-violet-500/30",
      dot: "bg-violet-500",
    },
    defaultFrequency: 40,
  },
  {
    id: "wipro",
    name: "Wipro",
    slug: "wipro",
    aliases: ["wipro", "turbo", "elite"],
    category: "Mass Recruiter / IT Services",
    badgeStyles: {
      bg: "bg-emerald-500/10 dark:bg-emerald-500/15",
      text: "text-emerald-700 dark:text-emerald-400",
      border: "border-emerald-500/30",
      dot: "bg-emerald-500",
    },
    defaultFrequency: 29,
  },
  {
    id: "capgemini",
    name: "Capgemini",
    slug: "capgemini",
    aliases: ["capgemini", "exceller"],
    category: "Mass Recruiter / IT Services",
    badgeStyles: {
      bg: "bg-blue-600/10 dark:bg-blue-600/15",
      text: "text-blue-700 dark:text-blue-400",
      border: "border-blue-600/30",
      dot: "bg-blue-600",
    },
    defaultFrequency: 26,
  },
];

// Specific known interview recurrence weights (roughly interviews / cycle)
// Curated strictly against active problems in public.logiclab_problems (#1..#125).
const PROBLEM_COMPANY_FREQUENCIES: Record<string, Record<string, number>> = {
  "missing-number": { tcs: 48, infosys: 44, accenture: 42, cognizant: 34, wipro: 32, capgemini: 30, amazon: 36 },
  "maximum-product-of-three-numbers": { tcs: 34, infosys: 30 },
  "longest-consecutive-sequence": { google: 44, amazon: 40, microsoft: 36, flipkart: 32 },
  "find-peak-element": { google: 38, meta: 35, amazon: 32, flipkart: 29 },
  "best-time-to-buy-and-sell-stock": { amazon: 48, google: 38, meta: 34, apple: 32, adobe: 35, goldman_sachs: 39, tcs: 50, infosys: 45, cognizant: 42 },
  "contains-duplicate": { amazon: 36, apple: 30, tcs: 46, infosys: 42, cognizant: 38, capgemini: 34 },
  "find-minimum-in-rotated-sorted-array": { amazon: 35, google: 32, microsoft: 29, flipkart: 30, goldman_sachs: 28 },
  "container-with-most-water": { amazon: 44, google: 38, uber: 35, goldman_sachs: 34, flipkart: 31 },
  "trapping-rain-water": { amazon: 50, google: 45, goldman_sachs: 42, uber: 36, meta: 35, apple: 30, flipkart: 38, adobe: 33 },
  "third-maximum-number": { tcs: 34, infosys: 30 },
  "binary-search": { google: 32, microsoft: 30, tcs: 48, infosys: 44, cognizant: 40, accenture: 38 },
  "find-first-and-last-position-of-element-in-sorted-array": { google: 37, amazon: 34, microsoft: 30, uber: 28 },
  "majority-element": { amazon: 35, microsoft: 31, adobe: 29, tcs: 44, accenture: 41, cognizant: 36, wipro: 34, capgemini: 32 },
  "single-number": { adobe: 26, tcs: 45, infosys: 40, cognizant: 38, wipro: 36, accenture: 35, capgemini: 31 },
  "valid-palindrome": { meta: 40, microsoft: 28, tcs: 42, cognizant: 36, accenture: 34, wipro: 33, capgemini: 32 },
  "maximum-subarray": { amazon: 47, microsoft: 41, google: 36, apple: 31, adobe: 37, goldman_sachs: 35, tcs: 50, infosys: 46, accenture: 42 },
  "length-of-last-word": { tcs: 36, infosys: 32 },
  "valid-parentheses": { amazon: 49, google: 42, microsoft: 41, meta: 36, apple: 33, goldman_sachs: 34, tcs: 52, infosys: 42, cognizant: 41 },
  "product-of-array-except-self": { amazon: 45, meta: 40, apple: 34, google: 35, microsoft: 33, adobe: 31, goldman_sachs: 30 },
  "single-element-in-a-sorted-array": { google: 32, amazon: 29, microsoft: 26 },
  "longest-substring-without-repeating-characters": { amazon: 47, google: 43, microsoft: 37, meta: 35, apple: 32, flipkart: 36, goldman_sachs: 33 },
  "climbing-stairs": { amazon: 38, microsoft: 32, adobe: 34, goldman_sachs: 31, tcs: 50, infosys: 46, cognizant: 38 },
  "two-sum-ii-input-array-is-sorted": { amazon: 31, google: 27, tcs: 34 },
  "move-zeroes": { amazon: 34, meta: 32, tcs: 45, infosys: 41, cognizant: 37, accenture: 39, capgemini: 35 },
  "valid-anagram": { amazon: 34, microsoft: 31, tcs: 44, infosys: 40, cognizant: 36, accenture: 38, wipro: 34, capgemini: 33 },
  "search-insert-position": { tcs: 40, infosys: 36 },
  "plus-one": { tcs: 44, infosys: 40, cognizant: 38, wipro: 36, accenture: 35 },
  "two-sum": { amazon: 54, google: 48, microsoft: 46, meta: 38, apple: 36, tcs: 54, infosys: 48, cognizant: 42, accenture: 44, wipro: 38, capgemini: 36 },
  "jump-game": { amazon: 36, google: 32, uber: 30, infosys: 34 },
  "search-in-rotated-sorted-array": { google: 43, microsoft: 39, amazon: 37, meta: 34, uber: 31, flipkart: 33 },
  "max-consecutive-ones": { wipro: 34, capgemini: 31, tcs: 38 },
  "palindrome-number": { tcs: 46, infosys: 43, cognizant: 40, wipro: 38, accenture: 39, capgemini: 36 },
  "3sum": { amazon: 42, google: 37, meta: 36, microsoft: 32, apple: 30, flipkart: 31 },
  "group-anagrams": { amazon: 42, microsoft: 36, google: 33, meta: 32, apple: 29, goldman_sachs: 30 },
  "merge-intervals": { google: 45, meta: 43, amazon: 40, microsoft: 35, apple: 31, uber: 36, flipkart: 33, adobe: 32, tcs: 34, infosys: 31 },
  "reverse-integer": { apple: 28, tcs: 42 },
  "rotate-image": { amazon: 37, microsoft: 33, apple: 29, adobe: 34 },
  "word-search": { amazon: 39, google: 35, apple: 28 },
  "search-a-2d-matrix": { amazon: 36, microsoft: 32, adobe: 30 },
  "number-of-islands": { amazon: 49, google: 43, microsoft: 39, meta: 38, apple: 33, uber: 37, flipkart: 34, goldman_sachs: 31 },
  "roman-to-integer": { amazon: 32, microsoft: 28, apple: 26, tcs: 44, accenture: 41, capgemini: 34 },
  "longest-common-prefix": { amazon: 30, microsoft: 27, tcs: 46, accenture: 43, capgemini: 36 },
  "permutations": { amazon: 36, google: 33 },
  "combination-sum": { amazon: 37, google: 34 },
  "set-matrix-zeroes": { amazon: 36, microsoft: 33, adobe: 31 },
  "median-of-two-sorted-arrays": { google: 46, amazon: 42, apple: 34, adobe: 32, goldman_sachs: 37 },
  "first-missing-positive": { amazon: 41, google: 38, flipkart: 32 },
  "subsets": { amazon: 38, google: 35, meta: 33, microsoft: 29 },
  "sort-colors": { amazon: 38, microsoft: 33, flipkart: 30, adobe: 31, tcs: 44, infosys: 40 },
  "counting-bits": { adobe: 28 },
  "coin-change": { amazon: 43, google: 37, microsoft: 34, apple: 29, uber: 31, flipkart: 36, adobe: 34, goldman_sachs: 33, infosys: 36, tcs: 35 },
  "longest-increasing-subsequence": { google: 41, amazon: 38, microsoft: 34, flipkart: 32, infosys: 33 },
  "edit-distance": { google: 39, amazon: 36, flipkart: 31, adobe: 33 },
  "unique-paths": { google: 34, amazon: 35, uber: 29, adobe: 31 },
  "decode-ways": { google: 33, meta: 31, adobe: 29 },
  "minimum-path-sum": { google: 31, flipkart: 30, goldman_sachs: 29, infosys: 32 },
  "house-robber": { amazon: 37, google: 32, uber: 29, flipkart: 33, adobe: 34, infosys: 34 },
  "jump-game-ii": { amazon: 32, google: 29, uber: 28 },
  "word-break": { amazon: 41, google: 37, meta: 35, microsoft: 32, uber: 31, goldman_sachs: 29 },
  "maximum-product-subarray": { amazon: 35, google: 31, adobe: 32 },
  "kth-largest-element-in-an-array": { amazon: 43, meta: 38, google: 34, uber: 31, flipkart: 33, goldman_sachs: 30 },
  "rotate-array": { amazon: 34, tcs: 40, infosys: 37 },
  "reverse-string": { accenture: 40, wipro: 38, capgemini: 36 },
  "remove-duplicates-from-sorted-array": { meta: 30, accenture: 39, wipro: 37, capgemini: 35 },
  "intersection-of-two-arrays": { meta: 32 },
  "ransom-note": { cognizant: 34, capgemini: 30 },
  "pascal-s-triangle": { goldman_sachs: 30, tcs: 38 },
  "add-binary": { meta: 33 },
  "contains-duplicate-ii": { adobe: 26 },
  "find-the-duplicate-number": { google: 32, amazon: 36 },
  "power-of-two": { tcs: 43, infosys: 39, cognizant: 36, wipro: 35, accenture: 37 },
  "valid-palindrome-ii": { meta: 37 },
  "valid-sudoku": { uber: 30, amazon: 31, google: 29 },
  "squares-of-a-sorted-array": { tcs: 40, infosys: 37, cognizant: 36, wipro: 35, accenture: 36 },
  "first-unique-character-in-a-string": { amazon: 38, microsoft: 30, goldman_sachs: 35, tcs: 41, cognizant: 36, wipro: 33, capgemini: 32 },
  "number-of-1-bits": { adobe: 27, wipro: 32 },
  "sliding-window-maximum": { amazon: 41, google: 37, uber: 33, flipkart: 35 },
  "letter-combinations-of-a-phone-number": { amazon: 35, meta: 32, uber: 29 },
  "n-queens": { google: 29 },
  "largest-rectangle-in-histogram": { google: 41, amazon: 37, flipkart: 34 },
  "generate-parentheses": { google: 33, amazon: 35 },
  "next-permutation": { google: 37, meta: 33, flipkart: 32 },
  "minimum-window-substring": { amazon: 44, google: 40, meta: 38, uber: 34 },
  "sudoku-solver": { google: 31, uber: 28 },
  "multiply-strings": { meta: 29 },
  "spiral-matrix-ii": { microsoft: 28, apple: 27, adobe: 29 },
  "string-to-integer-atoi": { microsoft: 27, goldman_sachs: 28 },
  "longest-valid-parentheses": { meta: 31, google: 36 },
  "longest-palindromic-substring": { amazon: 40, google: 35, apple: 30, adobe: 34 },
  "reverse-words-in-a-string": { microsoft: 28, adobe: 28 },
  "the-warehouse-robot": { tcs: 40, infosys: 36, wipro: 35, cognizant: 34, capgemini: 32 },
  "the-spy-s-caesar-cipher": { amazon: 30, tcs: 38, accenture: 35 },
  "the-spreading-wildfire": { google: 36, amazon: 34, microsoft: 31, uber: 33 },
  "the-midnight-heist": { amazon: 35, google: 34, microsoft: 31, meta: 30, goldman_sachs: 29 },
  "the-election-ballot-scanner": { tcs: 41, wipro: 36, cognizant: 35, accenture: 34, capgemini: 33 },
  "the-summit-trail": { tcs: 38, wipro: 34, cognizant: 33 },
  "the-sunset-view": { amazon: 33, microsoft: 29, google: 31, flipkart: 31 },
  "the-rolling-sales-window": { amazon: 36, google: 35, microsoft: 31, meta: 33, apple: 28, uber: 32 },
  "the-broken-calculator": { amazon: 34, google: 32, microsoft: 29, uber: 29 },
  "the-treasure-hunt-grid": { amazon: 37, google: 36, microsoft: 32, meta: 30, goldman_sachs: 30 },
  "the-library-book-sorter": { tcs: 39, wipro: 35, infosys: 36, cognizant: 33, capgemini: 31 },
  "the-drone-delivery-range": { tcs: 37, infosys: 34, wipro: 32, accenture: 33 },
  "the-coffee-shop-queue": { amazon: 34, apple: 27, flipkart: 30, tcs: 39, accenture: 36, infosys: 35 },
  "the-fruit-picker": { amazon: 36, google: 34, meta: 32, uber: 31 },
  "the-rogue-robot": { amazon: 32, google: 31, microsoft: 28 },
  "the-ticket-booth": { tcs: 38, wipro: 34, infosys: 35, accenture: 34, cognizant: 32 },
  "the-scoreboard-replay": { amazon: 31, google: 29, tcs: 37 },
  "the-house-painter": { amazon: 36, google: 34, microsoft: 31, meta: 30, flipkart: 31 },
  "the-maze-navigator": { amazon: 35, google: 33, microsoft: 30, uber: 32 },
  "the-alien-signal": { tcs: 38, wipro: 34, infosys: 35, accenture: 31, capgemini: 30 },
  "the-coin-collector": { amazon: 38, google: 36, microsoft: 33, goldman_sachs: 35, uber: 30, flipkart: 33 },
  "the-smuggler-s-bag": { amazon: 39, google: 37, microsoft: 34, goldman_sachs: 36, flipkart: 34 },
  "the-ancient-inscription": { amazon: 37, google: 36, microsoft: 32, meta: 31, adobe: 32 },
  "the-sequence-decoder": { amazon: 35, google: 34, microsoft: 31, meta: 32 },
  "the-space-station": { amazon: 38, google: 37, microsoft: 34, goldman_sachs: 35 },
};

/**
 * Normalizes title or tag for lookup (e.g. "Two Sum" -> "two-sum")
 */
function normalizeKey(str: string): string {
  return str.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/**
 * Matches tag string against company names and aliases
 */
export function getCompanyByTag(tag: string): CompanyInfo | undefined {
  if (!tag) return undefined;
  const clean = tag.toLowerCase().trim();
  return COMPANY_CATALOG.find(
    (c) =>
      c.id.toLowerCase() === clean ||
      c.name.toLowerCase() === clean ||
      c.slug === clean ||
      c.aliases.some((a) => a.toLowerCase() === clean)
  );
}

/**
 * Checks whether a given tag is a company tag
 */
export function isCompanyTag(tag: string): boolean {
  return !!getCompanyByTag(tag);
}

/**
 * Computes frequency for a given company and problem
 */
export function getCompanyFrequency(companyId: string, problemTitle?: string): number {
  if (problemTitle) {
    const key = normalizeKey(problemTitle);
    if (PROBLEM_COMPANY_FREQUENCIES[key]?.[companyId]) {
      return PROBLEM_COMPANY_FREQUENCIES[key][companyId];
    }
  }
  const company = COMPANY_CATALOG.find((c) => c.id === companyId);
  return company ? company.defaultFrequency : 15;
}

export interface ProblemCompanyBadge {
  company: CompanyInfo;
  frequency: number;
}

/**
 * Extracts all company badges with interview recurrence frequencies for a problem.
 * Matches both explicit company tags and known company frequency entries for the problem title.
 */
export function getProblemCompanyBadges(problem: {
  title?: string;
  tags?: string[];
}): ProblemCompanyBadge[] {
  const matched = new Map<string, ProblemCompanyBadge>();

  // 1. Check explicit tags on the problem
  if (Array.isArray(problem.tags)) {
    for (const tag of problem.tags) {
      const company = getCompanyByTag(tag);
      if (company && !matched.has(company.id)) {
        const freq = getCompanyFrequency(company.id, problem.title);
        matched.set(company.id, { company, frequency: freq });
      }
    }
  }

  // 2. Check title-based frequency mapping if title is available
  if (problem.title) {
    const key = normalizeKey(problem.title);
    const specificFrequencies = PROBLEM_COMPANY_FREQUENCIES[key];
    if (specificFrequencies) {
      for (const [companyId, freq] of Object.entries(specificFrequencies)) {
        if (!matched.has(companyId)) {
          const company = COMPANY_CATALOG.find((c) => c.id === companyId);
          if (company) {
            matched.set(companyId, { company, frequency: freq });
          }
        }
      }
    }
  }

  // Return sorted by highest interview frequency first
  return Array.from(matched.values()).sort((a, b) => b.frequency - a.frequency);
}

/**
 * Checks if a problem was asked at a given company (via tags or known title frequency mapping)
 */
export function isProblemAskedAtCompany(
  problem: { title?: string; tags?: string[] },
  companyId: string
): boolean {
  if (Array.isArray(problem.tags)) {
    for (const tag of problem.tags) {
      const company = getCompanyByTag(tag);
      if (company?.id === companyId) return true;
    }
  }
  if (problem.title) {
    const key = normalizeKey(problem.title);
    if (PROBLEM_COMPANY_FREQUENCIES[key]?.[companyId]) return true;
  }
  return false;
}

/**
 * Sorts a company's problems consistently by interview frequency descending,
 * then problem number ascending. Used across company detail lists and workspace Next/Prev.
 */
export function sortCompanyProblems<T extends { title?: string; number?: number | null }>(
  companyId: string,
  problems: T[]
): Array<T & { frequency: number }> {
  return problems
    .map((p) => ({
      ...p,
      frequency: getCompanyFrequency(companyId, p.title),
    }))
    .sort((a, b) => b.frequency - a.frequency || (a.number || 0) - (b.number || 0));
}
