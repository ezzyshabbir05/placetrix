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

// Specific interview recurrence weights synced from leetcode-company-wise-problems (5. All.csv, freq >= 50)
// across all 15 companies in COMPANY_CATALOG for matching problems in public.logiclab_problems.
const PROBLEM_COMPANY_FREQUENCIES: Record<string, Record<string, number>> = {
  "missing-number": { amazon: 54, tcs: 50 },
  "maximum-product-of-three-numbers": { tcs: 57 },
  "longest-consecutive-sequence": { amazon: 71, google: 71, microsoft: 63, meta: 56, apple: 53, tcs: 57 },
  "find-peak-element": { amazon: 60, google: 57, microsoft: 63, meta: 86, adobe: 55, infosys: 54, accenture: 54 },
  "best-time-to-buy-and-sell-stock": { amazon: 84, google: 72, microsoft: 78, meta: 84, apple: 80, uber: 74, flipkart: 52, adobe: 79, goldman_sachs: 56, tcs: 80, infosys: 78, cognizant: 73, accenture: 88, wipro: 73, capgemini: 62 },
  "contains-duplicate": { amazon: 58, google: 55, microsoft: 57, meta: 51, tcs: 65, accenture: 54, capgemini: 68 },
  "find-minimum-in-rotated-sorted-array": { microsoft: 51, goldman_sachs: 54 },
  "container-with-most-water": { amazon: 76, google: 68, microsoft: 71, meta: 65, flipkart: 85, goldman_sachs: 66, tcs: 82, infosys: 68, accenture: 71, capgemini: 52 },
  "trapping-rain-water": { amazon: 88, google: 74, microsoft: 78, meta: 64, apple: 63, flipkart: 68, adobe: 74, goldman_sachs: 100, tcs: 57, infosys: 66, accenture: 54, capgemini: 52 },
  "binary-search": { google: 52 },
  "find-first-and-last-position-of-element-in-sorted-array": { amazon: 62, google: 53, microsoft: 53, meta: 74, apple: 65, tcs: 57, capgemini: 62 },
  "majority-element": { amazon: 69, google: 67, microsoft: 70, meta: 59, adobe: 91, tcs: 72, infosys: 54, cognizant: 57, accenture: 81 },
  "single-number": { amazon: 59, google: 58, microsoft: 52, meta: 51, adobe: 55, tcs: 72, cognizant: 57 },
  "valid-palindrome": { amazon: 55, google: 52, microsoft: 59, meta: 84, apple: 70, tcs: 69, cognizant: 64 },
  "maximum-subarray": { amazon: 72, google: 65, microsoft: 75, meta: 63, apple: 65, goldman_sachs: 52, tcs: 85, infosys: 76, accenture: 75 },
  "length-of-last-word": { tcs: 50 },
  "valid-parentheses": { amazon: 74, google: 67, microsoft: 72, meta: 76, apple: 70, adobe: 74, tcs: 75, infosys: 68, cognizant: 73, wipro: 63 },
  "product-of-array-except-self": { amazon: 68, google: 53, microsoft: 64, meta: 54, apple: 67, uber: 72, adobe: 55 },
  "single-element-in-a-sorted-array": { amazon: 59, google: 53, microsoft: 61, tcs: 54 },
  "longest-substring-without-repeating-characters": { amazon: 84, google: 73, microsoft: 80, meta: 71, apple: 69, adobe: 98, goldman_sachs: 64, tcs: 73, infosys: 93, cognizant: 87, accenture: 81, wipro: 73, capgemini: 68 },
  "climbing-stairs": { amazon: 67, google: 63, microsoft: 66, meta: 58, apple: 55, adobe: 89, tcs: 59, infosys: 68, cognizant: 57, accenture: 75 },
  "two-sum-ii-input-array-is-sorted": { amazon: 56, tcs: 57 },
  "move-zeroes": { amazon: 61, google: 60, microsoft: 65, meta: 63, apple: 59, tcs: 80, infosys: 68, cognizant: 73, accenture: 75, capgemini: 73 },
  "valid-anagram": { amazon: 65, google: 58, microsoft: 63, meta: 56, uber: 57, tcs: 78, infosys: 68, cognizant: 69, accenture: 54, wipro: 73, capgemini: 68 },
  "search-insert-position": { amazon: 56, google: 55, microsoft: 57, accenture: 54 },
  "plus-one": { google: 56, meta: 55, tcs: 50, capgemini: 52 },
  "two-sum": { amazon: 100, google: 100, microsoft: 100, meta: 93, apple: 86, uber: 55, flipkart: 75, adobe: 100, goldman_sachs: 54, tcs: 100, infosys: 100, cognizant: 95, accenture: 100, wipro: 100, capgemini: 100 },
  "jump-game": { amazon: 66, google: 56, microsoft: 57, adobe: 69, infosys: 58 },
  "search-in-rotated-sorted-array": { amazon: 72, google: 57, microsoft: 69, meta: 59, uber: 57, flipkart: 59, adobe: 63, goldman_sachs: 58, tcs: 61, infosys: 50 },
  "max-consecutive-ones": { amazon: 50, google: 56, cognizant: 57, accenture: 61, wipro: 63 },
  "palindrome-number": { amazon: 70, google: 74, microsoft: 73, meta: 66, tcs: 89, infosys: 73, cognizant: 89, accenture: 84, wipro: 73, capgemini: 52 },
  "3sum": { amazon: 79, google: 73, microsoft: 75, meta: 72, apple: 59, flipkart: 52, adobe: 86, tcs: 73, infosys: 66, accenture: 66 },
  "group-anagrams": { amazon: 80, google: 58, microsoft: 70, meta: 61, apple: 74, uber: 62, adobe: 96, goldman_sachs: 57, tcs: 57, infosys: 66, wipro: 80, capgemini: 52 },
  "merge-intervals": { amazon: 76, google: 65, microsoft: 72, meta: 85, apple: 84, flipkart: 52, adobe: 91, goldman_sachs: 61, tcs: 57, infosys: 63, accenture: 61, wipro: 63 },
  "reverse-integer": { amazon: 63, google: 66, microsoft: 63, meta: 56, apple: 64, tcs: 67, cognizant: 57, accenture: 78, capgemini: 52 },
  "rotate-image": { amazon: 63, google: 56, microsoft: 66, meta: 54, apple: 65, infosys: 54 },
  "word-search": { amazon: 65, microsoft: 54, uber: 79 },
  "search-a-2d-matrix": { amazon: 58, microsoft: 53, adobe: 63 },
  "number-of-islands": { amazon: 85, google: 64, microsoft: 72, meta: 65, apple: 80, uber: 89, adobe: 69, goldman_sachs: 60, infosys: 61, accenture: 66 },
  "roman-to-integer": { amazon: 60, google: 65, microsoft: 69, meta: 63, uber: 55, adobe: 55, tcs: 73, capgemini: 52 },
  "longest-common-prefix": { amazon: 74, google: 74, microsoft: 72, meta: 71, apple: 76, adobe: 69, tcs: 73, infosys: 63, wipro: 85, capgemini: 68 },
  "permutations": { amazon: 57, microsoft: 55, infosys: 54 },
  "combination-sum": { amazon: 53, uber: 52 },
  "set-matrix-zeroes": { amazon: 55, google: 51, microsoft: 56, meta: 57 },
  "median-of-two-sorted-arrays": { amazon: 77, google: 74, microsoft: 75, meta: 70, apple: 63, adobe: 86, goldman_sachs: 80, tcs: 63, cognizant: 69, accenture: 61, capgemini: 62 },
  "first-missing-positive": { amazon: 61, tcs: 73, cognizant: 57 },
  "subsets": { amazon: 65, google: 52, microsoft: 59, meta: 64, uber: 52 },
  "sort-colors": { amazon: 62, google: 54, microsoft: 65, meta: 57, adobe: 55, tcs: 73, capgemini: 52 },
  "coin-change": { amazon: 63, microsoft: 53, uber: 57, adobe: 55, infosys: 54 },
  "longest-increasing-subsequence": { amazon: 52, google: 52, microsoft: 56, infosys: 58 },
  "edit-distance": { amazon: 53, flipkart: 52, infosys: 61 },
  "unique-paths": { amazon: 61, meta: 52, flipkart: 59 },
  "decode-ways": { uber: 52, goldman_sachs: 52 },
  "minimum-path-sum": { microsoft: 54, goldman_sachs: 70, infosys: 54 },
  "house-robber": { amazon: 67, google: 57, microsoft: 60, tcs: 50, infosys: 70 },
  "jump-game-ii": { amazon: 59, microsoft: 53, flipkart: 52 },
  "word-break": { amazon: 59, microsoft: 51, meta: 54, apple: 59, uber: 62 },
  "maximum-product-subarray": { amazon: 53, google: 51, adobe: 74, tcs: 63, infosys: 50 },
  "kth-largest-element-in-an-array": { amazon: 63, google: 55, microsoft: 61, meta: 94, apple: 68, flipkart: 59, accenture: 54 },
  "rotate-array": { amazon: 58, google: 56, microsoft: 62, apple: 78, tcs: 67, infosys: 54, accenture: 71, capgemini: 62 },
  "reverse-string": { tcs: 70, wipro: 63 },
  "remove-duplicates-from-sorted-array": { amazon: 64, google: 66, microsoft: 72, meta: 69, tcs: 70, infosys: 50, cognizant: 57, accenture: 66, capgemini: 68 },
  "intersection-of-two-arrays": { google: 51, accenture: 66 },
  "remove-element": { amazon: 55, google: 58, microsoft: 55 },
  "ransom-note": { apple: 53 },
  "sqrt-x": { amazon: 59, google: 52, apple: 51, tcs: 50 },
  "pascal-s-triangle": { amazon: 61, google: 58, microsoft: 55, meta: 51, apple: 51, accenture: 54, wipro: 63 },
  "add-binary": { amazon: 50, google: 53, meta: 52, tcs: 50, wipro: 63, capgemini: 52 },
  "isomorphic-strings": { accenture: 54 },
  "contains-duplicate-ii": { meta: 61, adobe: 55, tcs: 59, accenture: 61 },
  "find-the-duplicate-number": { amazon: 57 },
  "power-of-two": { google: 53 },
  "valid-palindrome-ii": { meta: 96 },
  "valid-sudoku": { amazon: 59, apple: 75, uber: 63 },
  "squares-of-a-sorted-array": { meta: 55, uber: 89, tcs: 54 },
  "first-unique-character-in-a-string": { amazon: 55, apple: 53, goldman_sachs: 78, tcs: 65 },
  "number-of-1-bits": { apple: 55 },
  "sliding-window-maximum": { amazon: 66, google: 55, microsoft: 56, meta: 55 },
  "3sum-closest": { amazon: 52, google: 51 },
  "4sum": { amazon: 60, google: 57, microsoft: 53, meta: 52, infosys: 50, accenture: 61, capgemini: 62 },
  "letter-combinations-of-a-phone-number": { amazon: 66, google: 58, microsoft: 59, meta: 55, uber: 63, tcs: 54, accenture: 66 },
  "n-queens": { amazon: 61, google: 59, microsoft: 60, adobe: 55 },
  "largest-rectangle-in-histogram": { amazon: 61, google: 57, microsoft: 57, flipkart: 68, tcs: 57, accenture: 54 },
  "generate-parentheses": { amazon: 70, google: 62, microsoft: 65, meta: 61, uber: 52, flipkart: 52, adobe: 55, infosys: 61 },
  "integer-to-roman": { amazon: 53, microsoft: 51, adobe: 74, tcs: 70 },
  "next-permutation": { amazon: 64, google: 61, microsoft: 67, meta: 80, flipkart: 52, adobe: 69, tcs: 50, infosys: 63, accenture: 61 },
  "minimum-window-substring": { amazon: 62, microsoft: 55, meta: 73, uber: 57, adobe: 79, infosys: 54 },
  "sudoku-solver": { uber: 55 },
  "string-to-integer-atoi": { amazon: 55, microsoft: 52, meta: 57, uber: 52, adobe: 63 },
  "longest-valid-parentheses": { amazon: 51, meta: 55 },
  "zigzag-conversion": { amazon: 58, google: 54 },
  "longest-palindromic-substring": { amazon: 79, google: 69, microsoft: 80, meta: 68, flipkart: 52, adobe: 82, tcs: 92, infosys: 70, cognizant: 85, accenture: 54 },
  "reverse-words-in-a-string": { amazon: 51, microsoft: 57, apple: 65, infosys: 54, capgemini: 52 },
  "find-the-index-of-the-first-occurrence-in-a-string": { amazon: 56, google: 56, microsoft: 58, meta: 51, apple: 53, tcs: 67, cognizant: 57, capgemini: 62 },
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

export const CURATED_COMPANY_CATALOG_MAX_NUMBER = 125;

/**
 * Problems #1..#125 are strictly matched against CSV-confirmed PROBLEM_COMPANY_FREQUENCIES.
 * Tag-based matching applies to newly added problems (#126+) or unnumbered test objects.
 */
function shouldUseCompanyTagFallback(problem: { number?: number | null }): boolean {
  if (typeof problem.number === "number") {
    return problem.number > CURATED_COMPANY_CATALOG_MAX_NUMBER;
  }
  return true;
}

/**
 * Extracts all company badges with interview recurrence frequencies for a problem.
 * Uses confirmed CSV frequency mappings for #1..#125, and also supports tags for #126+.
 */
export function getProblemCompanyBadges(problem: {
  number?: number | null;
  title?: string;
  tags?: string[];
}): ProblemCompanyBadge[] {
  const matched = new Map<string, ProblemCompanyBadge>();

  // 1. Check explicit tags (for newly added problems #126+ not yet in static frequencies)
  if (shouldUseCompanyTagFallback(problem) && Array.isArray(problem.tags)) {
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
 * Checks if a problem was asked at a given company (strictly CSV-confirmed for #1..#125,
 * plus explicit tag fallback for #126+).
 */
export function isProblemAskedAtCompany(
  problem: { number?: number | null; title?: string; tags?: string[] },
  companyId: string
): boolean {
  if (shouldUseCompanyTagFallback(problem) && Array.isArray(problem.tags)) {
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
