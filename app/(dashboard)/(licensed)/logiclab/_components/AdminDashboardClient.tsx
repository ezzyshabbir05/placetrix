"use client"

import { deleteProblemAction, seedProblemsAction } from "../actions"
import React, { useState, useCallback, useMemo, useEffect, useTransition, Suspense, lazy } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { startNavigationProgress } from "@/components/ui/navigation-progress"
import {
  Plus,
  Trash2,
  Search,
  AlertTriangle,
  BookOpen,
  Upload,
  Sparkles,
  Loader2,
  Pencil,
  X,
  Code2,
  Users,
  CheckCircle2,
  Calendar,
  Trophy,
  ArrowRight,
} from "lucide-react"
import { toast } from "sonner"
import type { StudentAdminRow } from "./AdminStudentsTab"
import type { DailyChallenge, DailyChallengeTopSolver } from "./AdminDailyChallengesTab"
import { TablePaginationBar } from "./TablePaginationBar"
import {
  OverviewTabSkeleton,
  ProblemsTabSkeleton,
  StudentsTabSkeleton,
  DailyChallengesTabSkeleton,
  CreateImportTabSkeleton,
  type AdminTabKey,
} from "./AdminTabSkeletons"

const AdminStudentsTab = lazy(() =>
  import("./AdminStudentsTab").then((m) => ({ default: m.AdminStudentsTab }))
)
const AdminDailyChallengesTab = lazy(() =>
  import("./AdminDailyChallengesTab").then((m) => ({ default: m.AdminDailyChallengesTab }))
)
const AdminProblemEditorClient = lazy(() =>
  import("./AdminProblemEditorClient").then((m) => ({ default: m.AdminProblemEditorClient }))
)

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"

interface Problem {
  id: string
  number?: number | null
  title: string
  difficulty: "Easy" | "Medium" | "Hard"
  tags: string[]
  created_at: string
  acceptance_rate: number | null
  total_submissions: number
}

interface SubmissionLog {
  id: string
  status: string
  language_id: number
  created_at: string
  problem_title: string
  student_name: string
  student_email: string
  avatar_url?: string | null
}

interface TagStat {
  name: string
  problemCount: number
  submissions: number
  accepted: number
  rate: number
}

interface AnalyticsData {
  totalProblems: number
  totalSubmissions: number
  totalAccepted: number
  uniqueStudents: number
  enrolledStudentsCount?: number
  difficultyCounts: {
    Easy: number
    Medium: number
    Hard: number
  }
  languageCounts: Record<string, number>
  tagStats?: TagStat[]
}

const DIFFICULTY_STYLES: Record<string, string> = {
  Easy: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  Medium: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  Hard: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
}

const LANG_NAMES: Record<number, string> = {
  71: "Python",
  63: "JavaScript",
  74: "TypeScript",
  54: "C++",
  62: "Java",
}

function OnboardingBanner({
  onImport,
  onSeed,
  isSeeding,
}: {
  onImport: () => void
  onSeed: () => void
  isSeeding: boolean
}) {
  return (
    <Card className="shadow-none border-emerald-500/25 bg-emerald-500/5">
      <CardContent className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="size-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <Sparkles className="size-5 text-emerald-500" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-foreground">Your curriculum library is empty</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Load starter challenges instantly from <code>problems_import.json</code>, or create problems manually.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button onClick={onSeed} disabled={isSeeding} size="sm" className="gap-1.5">
            {isSeeding ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
            {isSeeding ? "Seeding..." : "Quick Seed"}
          </Button>
          <Button variant="outline" size="sm" onClick={onImport} className="gap-1.5">
            <Upload className="size-3.5" />
            Import
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export function AdminDashboardClient({
  problems: initialProblems,
  analytics,
  recentSubmissions,
  students,
  dailyChallenges,
  dailyChallengeTopSolvers,
  initialTab = "overview",
}: {
  problems: Problem[]
  analytics: AnalyticsData
  recentSubmissions: SubmissionLog[]
  students: StudentAdminRow[]
  dailyChallenges: DailyChallenge[]
  dailyChallengeTopSolvers: DailyChallengeTopSolver[]
  initialTab?: AdminTabKey
}) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<AdminTabKey>(initialTab)
  const [isRefreshing, startRefreshTransition] = useTransition()
  const [localProblems, setLocalProblems] = useState<Problem[]>(initialProblems)

  useEffect(() => {
    setLocalProblems(initialProblems)
  }, [initialProblems])

  const [problemSearch, setProblemSearch] = useState("")
  const [difficultyFilter, setDifficultyFilter] = useState("All")
  const [problemPage, setProblemPage] = useState(0)
  const [problemPageSize, setProblemPageSize] = useState(12)

  const [deletingProblemId, setDeletingProblemId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isSeeding, setIsSeeding] = useState(false)

  const isEmpty = analytics.totalProblems === 0

  const handleQuickSeed = useCallback(async () => {
    setIsSeeding(true)
    const tId = toast.loading("Loading problems_import.json...")
    try {
      const fileRes = await fetch("/problems_import.json")
      if (!fileRes.ok) throw new Error("Could not fetch problems_import.json")
      const problems = await fileRes.json()
      const result = await seedProblemsAction(problems)
      toast.success(`Seeded ${result.inserted} problems!`, { id: tId })
      startRefreshTransition(() => {
        router.refresh()
      })
    } catch (err: any) {
      toast.error(err.message || "Failed to seed problems", { id: tId })
    } finally {
      setIsSeeding(false)
    }
  }, [router])

  const handleConfirmDelete = async () => {
    if (!deletingProblemId) return
    setIsDeleting(true)
    const tId = toast.loading("Deleting problem...")
    try {
      await deleteProblemAction(deletingProblemId)
      toast.success("Problem deleted", { id: tId })
      setLocalProblems((prev) => prev.filter((p) => p.id !== deletingProblemId))
      setDeletingProblemId(null)
      startRefreshTransition(() => {
        router.refresh()
      })
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete problem.", { id: tId })
    } finally {
      setIsDeleting(false)
    }
  }

  const filteredProblems = useMemo(() => {
    const q = problemSearch.trim().toLowerCase()
    return localProblems.filter((p) => {
      const matchesSearch =
        !q ||
        (p.title || "").toLowerCase().includes(q) ||
        p.tags?.some((t) => (t || "").toLowerCase().includes(q))
      const matchesDifficulty = difficultyFilter === "All" || p.difficulty === difficultyFilter
      return matchesSearch && matchesDifficulty
    })
  }, [localProblems, problemSearch, difficultyFilter])

  useEffect(() => {
    setProblemPage(0)
  }, [problemSearch, difficultyFilter])

  useEffect(() => {
    const maxPage = Math.max(0, Math.ceil(filteredProblems.length / problemPageSize) - 1)
    if (problemPage > maxPage) {
      setProblemPage(maxPage)
    }
  }, [filteredProblems.length, problemPage, problemPageSize])

  const paginatedProblems = useMemo(() => {
    const start = problemPage * problemPageSize
    return filteredProblems.slice(start, start + problemPageSize)
  }, [filteredProblems, problemPage, problemPageSize])

  const acceptanceRate = analytics.totalSubmissions > 0
    ? ((analytics.totalAccepted / analytics.totalSubmissions) * 100).toFixed(1)
    : "0.0"

  const activeStudentsCount = useMemo(
    () => students.filter((s) => s.solved_count > 0).length,
    [students]
  )

  const languageTotal = useMemo(
    () => Object.values(analytics.languageCounts || {}).reduce((sum, n) => sum + n, 0),
    [analytics.languageCounts]
  )

  const topPerformers = useMemo(
    () =>
      [...students]
        .filter((s) => s.solved_count > 0)
        .sort((a, b) => b.solved_count - a.solved_count || b.total_points - a.total_points)
        .slice(0, 7),
    [students]
  )

  const handleTabChange = useCallback((value: string) => {
    const nextTab = value as AdminTabKey
    setActiveTab(nextTab)
    if (typeof window !== "undefined") {
      const url = nextTab === "overview" ? "/logiclab/admin" : `/logiclab/admin?tab=${nextTab}`
      window.history.replaceState(null, "", url)
    }
  }, [])

  const getInitials = (name: string) =>
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "S"

  const tabConfig = [
    { value: "overview", label: "Overview" },
    { value: "problems", label: "Problems" },
    { value: "students", label: "Students" },
    { value: "daily", label: "Daily Challenges" },
    { value: "create", label: "Create / Import" },
  ] as const

  return (
    <div className="flex flex-col gap-6 px-4 py-6 md:px-8 md:py-8 w-full">
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full space-y-6">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b pb-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">LogicLab</h1>
            <p className="text-sm text-muted-foreground">
              Manage coding problems, student progress, and daily challenges.
            </p>
          </div>

          <div className="overflow-x-auto">
            <TabsList className="h-9">
              {tabConfig.map(({ value, label }) => (
                <TabsTrigger key={value} value={value} className="text-xs px-3.5">
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </div>

        {/* ── TAB 1: OVERVIEW ── */}
        <TabsContent value="overview" className="mt-0 space-y-6">
          {isSeeding || isRefreshing ? (
            <OverviewTabSkeleton />
          ) : (
            <>
              {isEmpty && (
                <OnboardingBanner
                  onImport={() => handleTabChange("create")}
                  onSeed={handleQuickSeed}
                  isSeeding={isSeeding}
                />
              )}

          {/* 4 Balanced KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="px-4 py-3.5 shadow-none gap-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-medium">Problems</span>
                <BookOpen className="size-4" />
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xl font-semibold font-mono tabular-nums">{analytics.totalProblems}</span>
                <span className="text-xs text-muted-foreground font-mono truncate">
                  {analytics.difficultyCounts.Easy}E · {analytics.difficultyCounts.Medium}M · {analytics.difficultyCounts.Hard}H
                </span>
              </div>
            </Card>

            <Card className="px-4 py-3.5 shadow-none gap-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-medium">Submissions</span>
                <CheckCircle2 className="size-4" />
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xl font-semibold font-mono tabular-nums">{analytics.totalSubmissions.toLocaleString()}</span>
                <span className="text-xs text-muted-foreground font-mono truncate">
                  {acceptanceRate}% accepted
                </span>
              </div>
            </Card>

            <Card className="px-4 py-3.5 shadow-none gap-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-medium">Active Students</span>
                <Users className="size-4" />
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xl font-semibold font-mono tabular-nums">{activeStudentsCount}</span>
                <span className="text-xs text-muted-foreground font-mono truncate">
                  of {(analytics.enrolledStudentsCount ?? students.length).toLocaleString()}
                </span>
              </div>
            </Card>

            <Card className="px-4 py-3.5 shadow-none gap-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-medium">Daily Challenges</span>
                <Calendar className="size-4" />
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xl font-semibold font-mono tabular-nums">{dailyChallenges.length}</span>
                <span className="text-xs text-muted-foreground font-mono truncate">
                  scheduled
                </span>
              </div>
            </Card>
          </div>

          {/* 2-Column Redesigned Overview Grid (Equal-height aligned) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:items-stretch">
            {/* Left: Top Performers (by Problems Solved) */}
            <div className="lg:col-span-5 flex flex-col">
              <Card className="shadow-none flex-1 flex flex-col">
                <CardHeader className="px-5 py-4 pb-3 flex flex-row items-center justify-between space-y-0">
                  <div>
                    <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                      <Trophy className="size-4 text-amber-500" />
                      Top Performers
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Students leading by problems solved
                    </CardDescription>
                  </div>
                  {topPerformers.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setActiveTab("students")}
                      className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground gap-1"
                    >
                      All <ArrowRight className="size-3" />
                    </Button>
                  )}
                </CardHeader>

                <CardContent className="px-5 pb-5 pt-0 flex-1">
                  {topPerformers.length === 0 ? (
                    <Empty className="py-10 border-0">
                      <EmptyHeader>
                        <EmptyMedia variant="icon">
                          <Users className="size-4 text-muted-foreground" />
                        </EmptyMedia>
                        <EmptyTitle className="text-sm">No activity yet</EmptyTitle>
                        <EmptyDescription className="text-xs">
                          Top student problem solvers will appear here.
                        </EmptyDescription>
                      </EmptyHeader>
                    </Empty>
                  ) : (
                    <div className="divide-y divide-border/50">
                      {topPerformers.map((s, idx) => {
                        const rank = idx + 1
                        const href = `/users/${s.username || s.user_id}`
                        return (
                          <div
                            key={s.user_id}
                            className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={cn(
                                  "size-5 rounded-full text-[11px] font-mono font-semibold flex items-center justify-center shrink-0",
                                  rank === 1
                                    ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                                    : rank <= 3
                                    ? "bg-muted text-foreground"
                                    : "text-muted-foreground"
                                )}
                              >
                                {rank}
                              </span>

                              <Avatar className="size-8 shrink-0">
                                <AvatarImage src={s.avatar_url ?? undefined} alt={s.student_name} className="object-cover" />
                                <AvatarFallback className="text-xs font-medium bg-primary/10 text-primary">
                                  {getInitials(s.student_name)}
                                </AvatarFallback>
                              </Avatar>

                              <div className="min-w-0">
                                <Link
                                  href={href}
                                  className="text-sm font-medium text-foreground hover:underline truncate block max-w-44 sm:max-w-56"
                                >
                                  {s.student_name}
                                </Link>
                                <p className="text-[11px] text-muted-foreground font-mono">
                                  <span className="text-emerald-600 dark:text-emerald-400">{s.easy_solved}E</span>
                                  {" · "}
                                  <span className="text-amber-600 dark:text-amber-400">{s.medium_solved}M</span>
                                  {" · "}
                                  <span className="text-rose-600 dark:text-rose-400">{s.hard_solved}H</span>
                                  {" · "}
                                  {s.total_points.toLocaleString()} pts
                                </p>
                              </div>
                            </div>

                            <Badge variant="secondary" className="font-mono text-xs shrink-0">
                              {s.solved_count} solved
                            </Badge>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Right: Recent Submissions & Languages */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              <Card className="py-0 shadow-none overflow-hidden flex-1 flex flex-col">
                <CardHeader className="px-5 py-4 border-b flex flex-row items-center justify-between space-y-0">
                  <div>
                    <CardTitle className="text-sm font-semibold">Recent Submissions</CardTitle>
                    <CardDescription className="text-xs">Latest 6 challenge attempts</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="p-0 flex-1 flex flex-col">
                  {recentSubmissions.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/40 hover:bg-muted/40">
                          <TableHead className="pl-5">Student</TableHead>
                          <TableHead>Problem</TableHead>
                          <TableHead className="hidden sm:table-cell w-24">Lang</TableHead>
                          <TableHead className="pr-5 text-right w-28">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {recentSubmissions.slice(0, 6).map((log) => {
                          const isAc = log.status === "Accepted"
                          const isWa = log.status === "Wrong Answer"
                          return (
                            <TableRow key={log.id}>
                              <TableCell className="pl-5 py-2.5 font-medium text-xs max-w-48">
                                <div className="flex items-center gap-2 min-w-0">
                                  <Avatar size="sm" className="shrink-0">
                                    <AvatarImage src={log.avatar_url ?? undefined} alt={log.student_name} className="object-cover" />
                                    <AvatarFallback className="text-[10px] font-medium bg-primary/10 text-primary">
                                      {getInitials(log.student_name)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="truncate">{log.student_name}</span>
                                </div>
                              </TableCell>
                              <TableCell className="py-2.5 text-xs text-muted-foreground max-w-64 truncate">
                                {log.problem_title}
                              </TableCell>
                              <TableCell className="hidden sm:table-cell py-2.5 text-xs text-muted-foreground">
                                {LANG_NAMES[log.language_id] || "Code"}
                              </TableCell>
                              <TableCell className="pr-5 py-2.5 text-right">
                                <Badge
                                  variant="outline"
                                  className={cn(
                                    "text-[10px]",
                                    isAc
                                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                                      : isWa
                                      ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
                                      : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                                  )}
                                >
                                  {isAc ? "Accepted" : isWa ? "Wrong Answer" : (log.status?.slice(0, 14) || "Pending")}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  ) : (
                    <Empty className="py-10 border-0">
                      <EmptyHeader>
                        <EmptyMedia variant="icon">
                          <Code2 className="size-4" />
                        </EmptyMedia>
                        <EmptyTitle className="text-sm">No submissions yet</EmptyTitle>
                        <EmptyDescription className="text-xs">
                          Submissions will appear here once students solve problems.
                        </EmptyDescription>
                      </EmptyHeader>
                    </Empty>
                  )}
                </CardContent>
              </Card>

              <Card className="shadow-none px-5 py-4 gap-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">Languages</span>
                  <span className="text-xs font-mono text-muted-foreground">
                    {languageTotal.toLocaleString()} submissions
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-x-5 gap-y-2.5">
                  {[
                    { id: 71, label: "Python", bar: "[&>div]:bg-emerald-500" },
                    { id: 63, label: "JavaScript", bar: "[&>div]:bg-amber-400" },
                    { id: 54, label: "C++", bar: "[&>div]:bg-rose-500" },
                    { id: 62, label: "Java", bar: "[&>div]:bg-orange-500" },
                  ].map((lang) => {
                    const count = analytics.languageCounts[lang.id] || 0
                    const pct = languageTotal > 0 ? Math.round((count / languageTotal) * 100) : 0
                    return (
                      <div key={lang.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-foreground">{lang.label}</span>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <Progress value={pct} className={cn("h-1.5 bg-muted", lang.bar)} />
                      </div>
                    )
                  })}
                </div>
              </Card>
            </div>
          </div>
            </>
          )}
        </TabsContent>

        {/* ── TAB 2: PROBLEMS ── */}
        <TabsContent value="problems" className="mt-0 space-y-4">
          {isRefreshing ? (
            <ProblemsTabSkeleton />
          ) : (
            <>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <InputGroup className="flex-1 max-w-sm h-9 bg-background">
              <InputGroupAddon align="inline-start">
                <Search className="size-4 text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                placeholder="Search problems or tags..."
                value={problemSearch}
                onChange={(e) => setProblemSearch(e.target.value)}
                className="h-full text-xs"
              />
              {problemSearch && (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton onClick={() => setProblemSearch("")} variant="ghost" size="icon-xs">
                    <X className="size-3.5" />
                  </InputGroupButton>
                </InputGroupAddon>
              )}
            </InputGroup>

            <div className="flex items-center gap-2">
              <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
                <SelectTrigger className="h-9 w-36 text-xs bg-background">
                  <SelectValue placeholder="All Difficulty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All" className="text-xs">All Difficulty</SelectItem>
                  <SelectItem value="Easy" className="text-xs">Easy</SelectItem>
                  <SelectItem value="Medium" className="text-xs">Medium</SelectItem>
                  <SelectItem value="Hard" className="text-xs">Hard</SelectItem>
                </SelectContent>
              </Select>

              <Button onClick={() => handleTabChange("create")} size="sm" className="h-9 gap-1.5 text-xs">
                <Plus className="size-3.5" /> Add Problem
              </Button>
            </div>
          </div>

          <Card className="py-0 shadow-none overflow-hidden">
            <CardContent className="p-0">
              {paginatedProblems.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40 hover:bg-muted/40">
                      <TableHead className="w-16 text-center">#</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead className="hidden md:table-cell w-28">Difficulty</TableHead>
                      <TableHead className="hidden md:table-cell w-32">Acceptance</TableHead>
                      <TableHead className="hidden sm:table-cell w-52">Tags</TableHead>
                      <TableHead className="w-24 text-right pr-4">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedProblems.map((problem, idx) => (
                      <TableRow
                        key={problem.id}
                        onClick={() => {
                          startNavigationProgress()
                          router.push(`/logiclab/admin/edit/${problem.id}`)
                        }}
                        className="cursor-pointer"
                      >
                        <TableCell className="text-center font-mono text-xs text-muted-foreground">
                          #{problem.number || problemPage * problemPageSize + idx + 1}
                        </TableCell>
                        <TableCell className="font-medium text-sm text-foreground">
                          {problem.title}
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <Badge
                            variant="outline"
                            className={cn("text-[11px]", DIFFICULTY_STYLES[problem.difficulty])}
                          >
                            {problem.difficulty}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden md:table-cell font-mono text-xs text-muted-foreground">
                          {problem.acceptance_rate !== null ? `${problem.acceptance_rate}%` : "—"}
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          {problem.tags && problem.tags.length > 0 ? (
                            <div className="flex flex-wrap items-center gap-1">
                              {problem.tags.slice(0, 2).map((tag) => (
                                <Badge key={tag} variant="secondary" className="text-[11px] font-normal max-w-24 truncate">
                                  {tag}
                                </Badge>
                              ))}
                              {problem.tags.length > 2 && (
                                <Badge variant="outline" className="text-[11px] font-normal">
                                  +{problem.tags.length - 2}
                                </Badge>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground/40">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right pr-4" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-foreground" asChild title="Edit Problem">
                              <Link href={`/logiclab/admin/edit/${problem.id}`}>
                                <Pencil className="size-3.5" />
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8 text-muted-foreground hover:text-destructive"
                              onClick={() => setDeletingProblemId(problem.id)}
                              title="Delete Problem"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <Empty className="py-16 border-0">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <BookOpen className="size-5" />
                    </EmptyMedia>
                    <EmptyTitle className="text-sm">No problems found</EmptyTitle>
                    <EmptyDescription className="text-xs">
                      No challenges match your current filters.
                    </EmptyDescription>
                  </EmptyHeader>
                  {(problemSearch || difficultyFilter !== "All") && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setProblemSearch("")
                        setDifficultyFilter("All")
                      }}
                    >
                      Reset filters
                    </Button>
                  )}
                </Empty>
              )}
            </CardContent>
            {filteredProblems.length > 0 && (
              <TablePaginationBar
                total={filteredProblems.length}
                page={problemPage}
                pageSize={problemPageSize}
                onPageChange={setProblemPage}
                onPageSizeChange={(newSize) => {
                  setProblemPageSize(newSize)
                  setProblemPage(0)
                }}
                itemName="problems"
                pageSizeOptions={[12, 24, 50]}
              />
            )}
          </Card>
            </>
          )}
        </TabsContent>

        {/* ── TAB 3: STUDENTS ── */}
        <TabsContent value="students" className="mt-0">
          {isRefreshing ? (
            <StudentsTabSkeleton />
          ) : (
            <Suspense fallback={<StudentsTabSkeleton />}>
              <AdminStudentsTab
                students={students}
                totalProblems={analytics.totalProblems}
                difficultyCounts={analytics.difficultyCounts}
              />
            </Suspense>
          )}
        </TabsContent>

        {/* ── TAB 4: DAILY CHALLENGES ── */}
        <TabsContent value="daily" className="mt-0">
          {isRefreshing ? (
            <DailyChallengesTabSkeleton />
          ) : (
            <Suspense fallback={<DailyChallengesTabSkeleton />}>
              <AdminDailyChallengesTab
                challenges={dailyChallenges}
                topSolvers={dailyChallengeTopSolvers}
              />
            </Suspense>
          )}
        </TabsContent>

        {/* ── TAB 5: CREATE / IMPORT ── */}
        <TabsContent value="create" className="mt-0">
          <Suspense fallback={<CreateImportTabSkeleton />}>
            <AdminProblemEditorClient
              embedded
              onSuccess={() => {
                handleTabChange("problems")
                startRefreshTransition(() => {
                  router.refresh()
                })
              }}
            />
          </Suspense>
        </TabsContent>
      </Tabs>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingProblemId} onOpenChange={(open) => { if (!open && !isDeleting) setDeletingProblemId(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="size-4" /> Delete Problem
            </AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This problem and all associated student submissions and daily challenge links will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault()
                handleConfirmDelete()
              }}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting && <Loader2 className="size-3.5 animate-spin mr-1.5" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
