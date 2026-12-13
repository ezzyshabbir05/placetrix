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

export interface TrackProblemItem {
  id: string;
  number: number | null;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard" | string;
  stepIndex: number;
  status: "solved" | "attempted" | "unsolved";
  topCompanyName: string | null;
  primaryTopic: string | null;
  companyNames: string[];
  topicTags: string[];
}

interface TrackProblemListClientProps {
  trackId: string;
  problems: TrackProblemItem[];
}

type DifficultyFilter = "All" | "Easy" | "Medium" | "Hard";
type StatusFilter = "all" | "unsolved" | "attempted" | "solved";

/**
 * Interactive client filter toolbar and curriculum list for a Placement Prep Track.
 * Supports instant filtering by search query, difficulty, solve status, topic, and company.
 */
export function TrackProblemListClient({
  trackId,
  problems,
}: TrackProblemListClientProps) {
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState<DifficultyFilter>("All");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [topic, setTopic] = useState<string>("All");
  const [company, setCompany] = useState<string>("All");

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
      for (const t of p.topicTags) {
        topicMap.set(t, (topicMap.get(t) || 0) + 1);
      }
      for (const c of p.companyNames) {
        companyMap.set(c, (companyMap.get(c) || 0) + 1);
      }
    }

    const sortedTopics = Array.from(topicMap.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));

    const sortedCompanies = Array.from(companyMap.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));

    return { topicOptions: sortedTopics, companyOptions: sortedCompanies };
  }, [problems]);

  const filteredProblems = useMemo(() => {
    const cleanQuery = search.trim().toLowerCase().replace(/^#\s*/, "");

    return problems.filter((p) => {
      if (difficulty !== "All" && p.difficulty !== difficulty) return false;
      if (status !== "all" && p.status !== status) return false;
      if (topic !== "All" && !p.topicTags.includes(topic)) return false;
      if (company !== "All" && !p.companyNames.includes(company)) return false;

      if (cleanQuery) {
        const matchesTitle = p.title.toLowerCase().includes(cleanQuery);
        const matchesNumber = p.number != null && String(p.number).includes(cleanQuery);
        const matchesTopic = p.topicTags.some((t) => t.toLowerCase().includes(cleanQuery));
        if (!matchesTitle && !matchesNumber && !matchesTopic) return false;
      }

      return true;
    });
  }, [problems, search, difficulty, status, topic, company]);

  const hasActiveFilters =
    search.trim().length > 0 ||
    difficulty !== "All" ||
    status !== "all" ||
    topic !== "All" ||
    company !== "All";

  const clearFilters = () => {
    setSearch("");
    setDifficulty("All");
    setStatus("all");
    setTopic("All");
    setCompany("All");
  };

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
              placeholder="Filter by title, #number, or topic..."
              aria-label="Filter track problems"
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

          {/* Dropdown Filters: Status, Topic, Company */}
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

            {companyOptions.length > 0 && (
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
            {hasActiveFilters && (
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
                : `${problems.length} Problems in sequence`}
            </span>
          </div>
        </div>
      </div>

      {/* Curriculum List or Filtered Empty State */}
      {filteredProblems.length === 0 ? (
        <Empty className="border border-dashed border-border/70 py-12 rounded-xl">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BookOpen className="size-5 text-muted-foreground/70" />
            </EmptyMedia>
            <EmptyTitle>No problems match your filters</EmptyTitle>
            <EmptyDescription>
              Try adjusting your difficulty, status, topic, or search query inside this track.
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
                href={`/logiclab/problems/${problem.id}?track=${trackId}`}
                className="group flex items-center justify-between gap-3 px-4 py-3 rounded-lg border border-border/60 bg-card hover:border-foreground/30 hover:bg-muted/30 transition-all select-none"
              >
                {/* Left: Step Index, Status & Title */}
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className="text-xs font-mono text-muted-foreground/60 w-5 text-center shrink-0"
                    title={`Track Step ${problem.stepIndex}`}
                  >
                    {problem.stepIndex}
                  </span>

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

                {/* Right: Difficulty, Tag & Action */}
                <div className="flex items-center gap-3 shrink-0">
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

                  {problem.topCompanyName ? (
                    <span className="hidden sm:inline-block text-[10px] font-mono text-muted-foreground bg-muted/40 border border-border/50 px-2 py-0.5 rounded">
                      {problem.topCompanyName}
                    </span>
                  ) : problem.primaryTopic ? (
                    <span className="hidden sm:inline-block text-[10px] font-mono text-muted-foreground/75 px-1.5 py-0.5">
                      {problem.primaryTopic}
                    </span>
                  ) : null}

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
