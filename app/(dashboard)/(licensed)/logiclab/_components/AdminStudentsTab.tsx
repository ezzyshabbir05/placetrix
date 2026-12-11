"use client"

import React, { useState, useMemo, useEffect } from "react"
import Link from "next/link"
import { Users, Search, X, Flame, Trophy, Zap, Brain, ExternalLink } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupButton } from "@/components/ui/input-group"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty"
import { TablePaginationBar } from "./TablePaginationBar"
import { getDaysAgoIST } from "@/lib/logiclab/streak"
import { cn } from "@/lib/utils"

export interface StudentAdminRow {
  user_id: string
  username?: string | null
  avatar_url?: string | null
  student_name: string
  student_email: string
  solved_count: number
  easy_solved: number
  medium_solved: number
  hard_solved: number
  total_points: number
  current_streak: number
  longest_streak: number
  last_solve_date: string | null
  attempt_count: number
  potd_streak: number
}

interface DifficultyCounts {
  Easy: number
  Medium: number
  Hard: number
}

interface AdminStudentsTabProps {
  students: StudentAdminRow[]
  totalProblems: number
  difficultyCounts?: DifficultyCounts
}

const getDaysAgo = (dateStr: string | null) => getDaysAgoIST(dateStr)

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase() || "S"
}

function StudentDetailSheet({
  student,
  open,
  onClose,
  difficultyCounts,
}: {
  student: StudentAdminRow | null
  open: boolean
  onClose: () => void
  difficultyCounts: DifficultyCounts
}) {
  if (!student) return null
  const daysAgo = getDaysAgo(student.last_solve_date)
  const breakdown = [
    { label: "Easy", solved: student.easy_solved, total: difficultyCounts.Easy, barClass: "[&>div]:bg-emerald-500" },
    { label: "Medium", solved: student.medium_solved, total: difficultyCounts.Medium, barClass: "[&>div]:bg-amber-500" },
    { label: "Hard", solved: student.hard_solved, total: difficultyCounts.Hard, barClass: "[&>div]:bg-rose-500" },
  ]

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto p-0 flex flex-col gap-0">
        <SheetHeader className="p-6 border-b bg-muted/20">
          <div className="flex items-center gap-4">
            <Avatar className="size-11 shrink-0">
              <AvatarImage src={student.avatar_url ?? undefined} alt={student.student_name} className="object-cover" />
              <AvatarFallback className="text-sm font-semibold bg-primary/10 text-primary">
                {getInitials(student.student_name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <SheetTitle className="text-base font-semibold truncate">{student.student_name}</SheetTitle>
              <SheetDescription className="text-xs truncate">{student.student_email}</SheetDescription>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <Badge variant="secondary" className="text-[11px] font-normal">
                  {daysAgo === 0
                    ? "Active today"
                    : daysAgo === 1
                    ? "Active yesterday"
                    : daysAgo === 999
                    ? "No activity yet"
                    : `Active ${daysAgo}d ago`}
                </Badge>
                {student.current_streak > 0 && (
                  <Badge variant="outline" className="text-[11px] font-medium text-amber-600 dark:text-amber-400 border-amber-500/30">
                    <Flame className="size-3 mr-1" />
                    {student.current_streak}d streak
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <div className="pt-3">
            <Button variant="outline" size="sm" className="w-full text-xs gap-1.5" asChild>
              <Link href={`/users/${student.username || student.user_id}`}>
                View Full Profile
                <ExternalLink className="size-3.5" />
              </Link>
            </Button>
          </div>
        </SheetHeader>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Problems Solved", value: student.solved_count, icon: Brain },
              { label: "Total Points", value: student.total_points.toLocaleString(), icon: Trophy },
              { label: "Current Streak", value: `${student.current_streak}d`, icon: Flame },
              { label: "Best Streak", value: `${student.longest_streak}d`, icon: Zap },
            ].map(({ label, value, icon: Icon }) => (
              <Card key={label} className="p-3.5 shadow-none">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Icon className="size-3.5" />
                  <span>{label}</span>
                </div>
                <div className="text-xl font-semibold font-mono mt-1">{value}</div>
              </Card>
            ))}
          </div>

          <Separator />

          <div className="space-y-3">
            <h3 className="text-sm font-medium text-foreground">Difficulty Breakdown</h3>
            <div className="space-y-3">
              {breakdown.map(({ label, solved, total, barClass }) => (
                <div key={label} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-mono font-medium text-foreground">
                      {solved}
                      <span className="text-muted-foreground">/{total}</span>
                    </span>
                  </div>
                  <Progress
                    value={total > 0 ? Math.min((solved / total) * 100, 100) : 0}
                    className={cn("h-1.5 bg-muted", barClass)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export function AdminStudentsTab({
  students,
  difficultyCounts = { Easy: 0, Medium: 0, Hard: 0 },
}: AdminStudentsTabProps) {
  const [search, setSearch] = useState("")
  const [sortBy, setSortBy] = useState<"points" | "solved" | "streak" | "recent">("solved")
  const [filterTab, setFilterTab] = useState<"all" | "streak" | "active" | "inactive">("all")
  const [selectedStudent, setSelectedStudent] = useState<StudentAdminRow | null>(null)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(12)

  const streakCount = useMemo(
    () => students.filter((s) => s.current_streak > 0).length,
    [students]
  )
  const activeCount = useMemo(
    () => students.filter((s) => s.solved_count > 0 && getDaysAgo(s.last_solve_date) < 7).length,
    [students]
  )
  const inactiveCount = useMemo(
    () => students.filter((s) => getDaysAgo(s.last_solve_date) >= 7).length,
    [students]
  )

  const filtered = useMemo(() => {
    let base = students
    if (filterTab === "streak") {
      base = students.filter((s) => s.current_streak > 0)
    } else if (filterTab === "active") {
      base = students.filter((s) => s.solved_count > 0 && getDaysAgo(s.last_solve_date) < 7)
    } else if (filterTab === "inactive") {
      base = students.filter((s) => getDaysAgo(s.last_solve_date) >= 7)
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase()
      base = base.filter(
        (s) =>
          s.student_name.toLowerCase().includes(q) ||
          s.student_email.toLowerCase().includes(q)
      )
    }

    return [...base].sort((a, b) => {
      if (filterTab === "streak" && sortBy === "solved") {
        return b.current_streak - a.current_streak || b.solved_count - a.solved_count
      }
      if (sortBy === "solved") return b.solved_count - a.solved_count || b.total_points - a.total_points
      if (sortBy === "points") return b.total_points - a.total_points
      if (sortBy === "streak") return b.current_streak - a.current_streak || b.longest_streak - a.longest_streak
      return getDaysAgo(a.last_solve_date) - getDaysAgo(b.last_solve_date)
    })
  }, [students, filterTab, search, sortBy])

  useEffect(() => {
    setPage(0)
  }, [search, sortBy, filterTab])

  useEffect(() => {
    const maxPage = Math.max(0, Math.ceil(filtered.length / pageSize) - 1)
    if (page > maxPage) {
      setPage(maxPage)
    }
  }, [filtered.length, page, pageSize])

  const paginatedStudents = useMemo(() => {
    const start = page * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, page, pageSize])

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <Tabs value={filterTab} onValueChange={(v) => setFilterTab(v as any)}>
          <TabsList className="h-9">
            <TabsTrigger value="all" className="text-xs">
              All ({students.length})
            </TabsTrigger>
            <TabsTrigger value="streak" className="text-xs">
              Current Streak ({streakCount})
            </TabsTrigger>
            <TabsTrigger value="active" className="text-xs">
              Active ({activeCount})
            </TabsTrigger>
            <TabsTrigger value="inactive" className="text-xs">
              Inactive 7d+ ({inactiveCount})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2">
          <InputGroup className="h-9 w-full sm:w-56 bg-background">
            <InputGroupAddon align="inline-start">
              <Search className="size-4 text-muted-foreground" />
            </InputGroupAddon>
            <InputGroupInput
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-full text-xs"
            />
            {search && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton onClick={() => setSearch("")} variant="ghost" size="icon-xs">
                  <X className="size-3.5" />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>

          <Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
            <SelectTrigger className="h-9 w-36 text-xs bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="solved" className="text-xs">Most Solved</SelectItem>
              <SelectItem value="points" className="text-xs">Most Points</SelectItem>
              <SelectItem value="streak" className="text-xs">Current Streak</SelectItem>
              <SelectItem value="recent" className="text-xs">Recently Active</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <Card className="py-0 overflow-hidden shadow-none">
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <Empty className="py-16 border-0">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Users className="size-5" />
                </EmptyMedia>
                <EmptyTitle className="text-sm">No students found</EmptyTitle>
                <EmptyDescription className="text-xs">
                  {search ? "Try clearing your search filter." : "No student activity recorded yet."}
                </EmptyDescription>
              </EmptyHeader>
              {search && (
                <Button variant="outline" size="sm" onClick={() => setSearch("")}>
                  Clear search
                </Button>
              )}
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="pl-5">Student</TableHead>
                  <TableHead className="text-center w-24">Solved</TableHead>
                  <TableHead className="text-center w-32 hidden md:table-cell">E / M / H</TableHead>
                  <TableHead className="text-center w-24 hidden sm:table-cell">Points</TableHead>
                  <TableHead className="text-center w-28 hidden sm:table-cell">Current Streak</TableHead>
                  <TableHead className="text-right pr-5 w-28">Last Active</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedStudents.map((s) => {
                  const daysAgo = getDaysAgo(s.last_solve_date)
                  return (
                    <TableRow
                      key={s.user_id}
                      onClick={() => setSelectedStudent(s)}
                      className="cursor-pointer"
                    >
                      <TableCell className="pl-5 py-3.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar className="size-8 shrink-0">
                            <AvatarImage src={s.avatar_url ?? undefined} alt={s.student_name} className="object-cover" />
                            <AvatarFallback className="text-xs font-medium bg-primary/10 text-primary">
                              {getInitials(s.student_name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground truncate max-w-64">{s.student_name}</p>
                            <p className="text-xs text-muted-foreground truncate max-w-64">{s.student_email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-mono text-sm font-semibold">
                        {s.solved_count}
                      </TableCell>
                      <TableCell className="text-center hidden md:table-cell font-mono text-xs">
                        <span className="text-emerald-600 dark:text-emerald-400">{s.easy_solved}</span>
                        <span className="text-muted-foreground/40 mx-1">/</span>
                        <span className="text-amber-600 dark:text-amber-400">{s.medium_solved}</span>
                        <span className="text-muted-foreground/40 mx-1">/</span>
                        <span className="text-rose-600 dark:text-rose-400">{s.hard_solved}</span>
                      </TableCell>
                      <TableCell className="text-center hidden sm:table-cell font-mono text-xs text-muted-foreground">
                        {s.total_points.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-center hidden sm:table-cell font-mono text-xs">
                        {s.current_streak > 0 ? (
                          <Badge variant="secondary" className="font-mono text-[11px]">
                            {s.current_streak}d
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground/40">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right pr-5 text-xs">
                        {daysAgo === 999 ? (
                          <span className="text-muted-foreground/50">—</span>
                        ) : daysAgo === 0 ? (
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium">Today</span>
                        ) : daysAgo === 1 ? (
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium">Yesterday</span>
                        ) : (
                          <span className={cn(daysAgo >= 7 ? "text-muted-foreground" : "text-foreground")}>
                            {daysAgo}d ago
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
        {filtered.length > 0 && (
          <TablePaginationBar
            total={filtered.length}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize)
              setPage(0)
            }}
            itemName="students"
            pageSizeOptions={[12, 24, 50]}
          />
        )}
      </Card>

      <StudentDetailSheet
        student={selectedStudent}
        open={!!selectedStudent}
        onClose={() => setSelectedStudent(null)}
        difficultyCounts={difficultyCounts}
      />
    </div>
  )
}
