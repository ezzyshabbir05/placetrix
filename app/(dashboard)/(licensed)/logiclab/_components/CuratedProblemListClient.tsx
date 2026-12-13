"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CircleCheck,
  CircleDot,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export interface CuratedProblemItem {
  id: string;
  number: number | null;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard" | string;
  status: "solved" | "attempted" | "unsolved";
  primaryTopic: string | null;
  topicTags: string[];
  stepIndex?: number;
  topCompanyName?: string | null;
  companyNames?: string[];
  frequency?: number;
}

interface CuratedProblemListClientProps {
  mode: "track" | "company";
  contextId: string;
  problems: CuratedProblemItem[];
}

type DifficultyFilter = "All" | "Easy" | "Medium" | "Hard";
type StatusFilter = "all" | "unsolved" | "attempted" | "solved";
type CompanySortOption =
  | "frequency-desc"
  | "difficulty-asc"
  | "difficulty-desc"
  | "number-asc";

const DIFFICULTY_RANK: Record<string, number> = {
  Easy: 0,
  Medium: 1,
  Hard: 2,
};

/**
 * Interactive filterable and searchable problem list shared across
 * Placement Preparation Tracks and Company Interview Sets.
 */
export function CuratedProblemListClient({
  mode,
  contextId,
  problems,
}: CuratedProblemListClientProps) {
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState<DifficultyFilter>("All");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [topic, setTopic] = useState<string>("All");
  const [company, setCompany] = useState<string>("All");
  const [sortBy, setSortBy] = useState<CompanySortOption>("frequency-desc");

  const difficultyCounts = useMemo(() => {
    const counts = { Easy: 0, Medium: 0, Hard: 0 };
    for (const p of problems) {
      if (p.difficulty === "Easy") counts.Easy++;
      else if (p.difficulty === "Medium") counts.Medium++;
      else if (p.difficulty === "Hard") counts.Hard++;
    }
    return counts;
  }, [problems]);

  const statusCounts = useMemo(() => {
    const counts = { solved: 0, attempted: 0, unsolved: 0 };
    for (const p of problems) {
      counts[p.status]++;
    }
    return counts;
  }, [problems]);

  const { topicOptions, companyOptions } = useMemo(() => {
    const topicMap = new Map<string, number>();
    const companyMap = new Map<string, number>();

    for (const p of problems) {
      for (const rawT of p.topicTags) {
        const t = rawT.trim();
        if (t) topicMap.set(t, (topicMap.get(t) || 0) + 1);
      }
      if (mode === "track" && p.companyNames) {
        for (const rawC of p.companyNames) {
          const c = rawC.trim();
          if (c) companyMap.set(c, (companyMap.get(c) || 0) + 1);
        }
      }
    }

    const sortedTopics = Array.from(topicMap.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));

    const sortedCompanies = Array.from(companyMap.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));

    return { topicOptions: sortedTopics, companyOptions: sortedCompanies };
  }, [problems, mode]);

  const filteredProblems = useMemo(() => {
    const cleanQuery = search.trim().toLowerCase().replace(/^#\s*/, "").replace(/\.$/, "");

    const matched = problems.filter((p) => {
      if (difficulty !== "All" && p.difficulty !== difficulty) return false;
      if (status !== "all" && p.status !== status) return false;
      if (topic !== "All" && !p.topicTags.includes(topic)) return false;
      if (mode === "track" && company !== "All" && !(p.companyNames || []).includes(company)) {
        return false;
      }

      if (cleanQuery) {
        const matchesTitle = p.title.toLowerCase().includes(cleanQuery);
        const matchesNumber = p.number != null && String(p.number).includes(cleanQuery);
        const matchesTopic = p.topicTags.some((t) => t.toLowerCase().includes(cleanQuery));
        if (!matchesTitle && !matchesNumber && !matchesTopic) return false;
      }

      return true;
    });

    if (mode !== "company" || sortBy === "frequency-desc") {
      return matched;
    }

    return [...matched].sort((a, b) => {
      if (sortBy === "difficulty-asc") {
        return (
          (DIFFICULTY_RANK[a.difficulty] ?? 9) - (DIFFICULTY_RANK[b.difficulty] ?? 9) ||
          (b.frequency || 0) - (a.frequency || 0) ||
          (a.number || 0) - (b.number || 0)
        );
      }
      if (sortBy === "difficulty-desc") {
        return (
          (DIFFICULTY_RANK[b.difficulty] ?? -1) - (DIFFICULTY_RANK[a.difficulty] ?? -1) ||
          (b.frequency || 0) - (a.frequency || 0) ||
          (a.number || 0) - (b.number || 0)
        );
      }
      return (a.number || 0) - (b.number || 0);
    });
  }, [problems, search, difficulty, status, topic, company, mode, sortBy]);

  const hasActiveFilters =
    search.trim().length > 0 ||
    difficulty !== "All" ||
    status !== "all" ||
    topic !== "All" ||
    (mode === "track" && company !== "All");

  const hasResettableState =
    hasActiveFilters || (mode === "company" && sortBy !== "frequency-desc");

  const clearFilters = () => {
    setSearch("");
    setDifficulty("All");
    setStatus("all");
    setTopic("All");
    setCompany("All");
    setSortBy("frequency-desc");
  };

  const queryKey = mode === "track" ? "track" : "company";
  const noun = mode === "track" ? "Problems in sequence" : "Problems";

  return (
    <div className="flex flex-col gap-3.5">
      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-border/60 bg-card/60 p-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
          {/* Search Input */}
          <div className="relative flex-1 min-w-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                mode === "track"
                  ? "Filter by title, #number, or topic..."
                  : "Search company problems by title, #number, or topic..."
              }
              aria-label="Filter curated problems"
              className="h-9 pl-8.5 pr-8 text-xs sm:text-sm bg-background"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Dropdown Filters: Status, Topic, Company/Sort */}
          <div className="flex flex-wrap items-center gap-2">
            <Select value={status} onValueChange={(v) => setStatus(v as StatusFilter)}>
              <SelectTrigger className="h-9 w-[140px] text-xs bg-background" aria-label="Filter by status">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status ({problems.length})</SelectItem>
                <SelectItem value="unsolved">Unsolved ({statusCounts.unsolved})</SelectItem>
                <SelectItem value="attempted">Attempted ({statusCounts.attempted})</SelectItem>
                <SelectItem value="solved">Solved ({statusCounts.solved})</SelectItem>
              </SelectContent>
            </Select>

            {topicOptions.length > 0 && (
              <Select value={topic} onValueChange={setTopic}>
                <SelectTrigger className="h-9 w-[165px] text-xs bg-background" aria-label="Filter by topic">
                  <SelectValue placeholder="All Topics" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Topics</SelectItem>
                  {topicOptions.map((opt) => (
                    <SelectItem key={opt.name} value={opt.name}>
                      {opt.name} ({opt.count})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {mode === "track" && companyOptions.length > 0 && (
              <Select value={company} onValueChange={setCompany}>
                <SelectTrigger className="h-9 w-[155px] text-xs bg-background" aria-label="Filter by company">
                  <SelectValue placeholder="All Companies" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Companies</SelectItem>
                  {companyOptions.map((opt) => (
                    <SelectItem key={opt.name} value={opt.name}>
                      {opt.name} ({opt.count})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {mode === "company" && (
              <Select value={sortBy} onValueChange={(v) => setSortBy(v as CompanySortOption)}>
                <SelectTrigger className="h-9 w-[155px] text-xs bg-background" aria-label="Sort problems">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="frequency-desc">Most Asked First</SelectItem>
                  <SelectItem value="difficulty-asc">Easy to Hard</SelectItem>
                  <SelectItem value="difficulty-desc">Hard to Easy</SelectItem>
                  <SelectItem value="number-asc">Problem # Asc</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        {/* Difficulty Chips & Meta Counter */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { value: "All", label: "All Levels", count: problems.length },
                { value: "Easy", label: "Easy", count: difficultyCounts.Easy },
                { value: "Medium", label: "Medium", count: difficultyCounts.Medium },
                { value: "Hard", label: "Hard", count: difficultyCounts.Hard },
              ] as const
            ).map((opt) => {
              const isSelected = difficulty === opt.value;
              const isEmpty = opt.value !== "All" && opt.count === 0;

              return (
                <button
                  key={opt.value}
                  type="button"
                  disabled={isEmpty}
                  onClick={() => setDifficulty(opt.value)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors select-none",
                    isEmpty && "opacity-40 cursor-not-allowed",
                    !isEmpty && "cursor-pointer",
                    isSelected
                      ? "bg-foreground text-background border-foreground font-semibold"
                      : opt.value === "Easy"
                      ? "bg-background hover:bg-muted text-emerald-600 dark:text-emerald-400 border-border/60"
                      : opt.value === "Medium"
                      ? "bg-background hover:bg-muted text-amber-600 dark:text-amber-400 border-border/60"
                      : opt.value === "Hard"
                      ? "bg-background hover:bg-muted text-rose-600 dark:text-rose-400 border-border/60"
                      : "bg-background hover:bg-muted text-muted-foreground border-border/60"
                  )}
                >
                  <span>{opt.label}</span>
                  <span
                    className={cn(
                      "text-[10px] font-mono",
                      isSelected ? "text-background/80" : "text-muted-foreground"
                    )}
                  >
                    {opt.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            {hasResettableState && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={clearFilters}
                className="h-7 gap-1 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <RotateCcw className="size-3" />
                <span>Reset</span>
              </Button>
            )}
            <span className="text-xs text-muted-foreground font-mono">
              {hasActiveFilters
                ? `${filteredProblems.length} of ${problems.length} matching`
                : `${problems.length} ${noun}`}
            </span>
          </div>
        </div>
      </div>

      {/* Problem Rows or Empty State */}
      {filteredProblems.length === 0 ? (
        <Empty className="border border-dashed border-border/70 py-12 rounded-xl">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BookOpen className="size-5 text-muted-foreground/70" />
            </EmptyMedia>
            <EmptyTitle>No problems match your filters</EmptyTitle>
            <EmptyDescription>
              Try adjusting your difficulty, status, topic, or search query inside this list.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" size="sm" onClick={clearFilters} className="cursor-pointer">
              Reset Filters
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="flex flex-col gap-1.5">
          {filteredProblems.map((problem) => {
            const isSolved = problem.status === "solved";
            const isAttempted = problem.status === "attempted";

            return (
              <Link
                key={problem.id}
                href={`/logiclab/problems/${problem.id}?${queryKey}=${contextId}`}
                className="group flex items-center justify-between gap-3 px-4 py-3 rounded-lg border border-border/60 bg-card hover:border-foreground/30 hover:bg-muted/30 transition-all select-none"
              >
                {/* Left: Optional Step Index, Status & Title */}
                <div className="flex items-center gap-3.5 min-w-0">
                  {mode === "track" && problem.stepIndex != null && (
                    <span
                      className="text-xs font-mono text-muted-foreground/60 w-5 text-center shrink-0"
                      title={`Track Step ${problem.stepIndex}`}
                    >
                      {problem.stepIndex}
                    </span>
                  )}

                  <div className="shrink-0 flex items-center justify-center w-5">
                    {isSolved ? (
                      <CircleCheck className="size-4 text-emerald-500" />
                    ) : isAttempted ? (
                      <CircleDot className="size-4 text-amber-500" />
                    ) : (
                      <div className="size-3.5 rounded-full border-2 border-muted-foreground/40" />
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 min-w-0">
                    {problem.number != null && (
                      <span className="text-xs font-mono text-muted-foreground shrink-0">
                        #{problem.number}
                      </span>
                    )}
                    <span className="text-xs sm:text-sm font-medium text-foreground group-hover:text-foreground truncate">
                      {problem.title}
                    </span>
                  </div>
                </div>

                {/* Right: Frequency / Context Pill, Difficulty & Action */}
                <div className="flex items-center gap-3 shrink-0">
                  {mode === "company" && (problem.frequency || 0) > 0 && (
                    <span className="hidden sm:inline-block text-[10px] font-mono text-muted-foreground bg-muted/40 border border-border/50 px-2 py-0.5 rounded">
                      ~{problem.frequency}x asked
                    </span>
                  )}

                  <span
                    className={
                      problem.difficulty === "Easy"
                        ? "text-xs font-semibold text-emerald-500"
                        : problem.difficulty === "Medium"
                        ? "text-xs font-semibold text-amber-500"
                        : "text-xs font-semibold text-rose-500"
                    }
                  >
                    {problem.difficulty}
                  </span>

                  {mode === "track" ? (
                    problem.topCompanyName ? (
                      <span className="hidden sm:inline-block text-[10px] font-mono text-muted-foreground bg-muted/40 border border-border/50 px-2 py-0.5 rounded">
                        {problem.topCompanyName}
                      </span>
                    ) : problem.primaryTopic ? (
                      <span className="hidden sm:inline-block text-[10px] font-mono text-muted-foreground/75 px-1.5 py-0.5">
                        {problem.primaryTopic}
                      </span>
                    ) : null
                  ) : (
                    problem.primaryTopic && (
                      <span className="hidden md:inline-block text-[10px] font-mono text-muted-foreground/75 px-1.5 py-0.5">
                        {problem.primaryTopic}
                      </span>
                    )
                  )}

                  <div className="flex items-center gap-1 text-xs text-muted-foreground group-hover:text-foreground pl-1">
                    <span className="hidden md:inline text-[11px] font-medium">
                      {isSolved ? "Review" : "Solve"}
                    </span>
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
