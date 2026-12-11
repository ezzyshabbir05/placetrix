"use client"

import React, { useState, useMemo } from "react"
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty"
import { TablePaginationBar } from "./TablePaginationBar"
import { TopStreaksCard } from "./TopStreaksCard"
import { cn } from "@/lib/utils"

export interface DailyChallenge {
  id: string
  date: string
  problem_id: string
  problem_title: string
  problem_difficulty: string
  total_attempts: number
  total_solved: number
  acceptance_rate: number
}

export interface DailyChallengeTopSolver {
  rank: number
  user_id?: string
  username?: string | null
  avatar_url?: string | null
  student_name: string
  student_email: string
  current_streak: number
  longest_streak?: number
  solved_count?: number
  potd_streak: number
  solved_today: boolean
}

interface AdminDailyChallengesTabProps {
  challenges: DailyChallenge[]
  topSolvers: DailyChallengeTopSolver[]
}

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

const DIFFICULTY_STYLES: Record<string, string> = {
  Easy: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  Medium: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  Hard: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
}

function CalendarCard({ challenges }: { challenges: DailyChallenge[] }) {
  const today = new Date()
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())

  const challengeMap = useMemo(() => {
    const map: Record<string, DailyChallenge> = {}
    challenges.forEach((c) => {
      map[c.date.slice(0, 10)] = c
    })
    return map
  }, [challenges])

  const firstDay = new Date(viewYear, viewMonth, 1)
  const lastDay = new Date(viewYear, viewMonth + 1, 0)
  const startPad = firstDay.getDay()
  const daysInMonth = lastDay.getDate()

  const cells: (number | null)[] = [
    ...Array(startPad).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1) }
    else setViewMonth((m) => m - 1)
  }
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1) }
    else setViewMonth((m) => m + 1)
  }

  return (
    <Card className="shadow-none">
      <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
        <Button variant="ghost" size="icon" className="size-7" onClick={prevMonth}>
          <ChevronLeft className="size-4" />
        </Button>
        <CardTitle className="text-sm font-medium">
          {MONTHS[viewMonth]} {viewYear}
        </CardTitle>
        <Button variant="ghost" size="icon" className="size-7" onClick={nextMonth}>
          <ChevronRight className="size-4" />
        </Button>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-7 text-center text-[11px] font-medium text-muted-foreground pb-1">
          {DAYS_OF_WEEK.map((d) => <div key={d}>{d}</div>)}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, i) => {
            if (!day) return <div key={`pad-${i}`} />
            const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
            const challenge = challengeMap[dateStr]
            const isToday =
              viewYear === today.getFullYear() &&
              viewMonth === today.getMonth() &&
              day === today.getDate()

            return (
              <div
                key={dateStr}
                title={
                  challenge
                    ? `${challenge.problem_title} (${challenge.problem_difficulty})${
                        challenge.total_attempts > 0 ? ` — ${challenge.acceptance_rate}% acceptance` : ""
                      }`
                    : undefined
                }
                className={cn(
                  "flex items-center justify-center aspect-square rounded-md text-xs font-medium select-none",
                  isToday && "ring-1 ring-primary",
                  challenge
                    ? "bg-primary/15 text-primary font-semibold"
                    : "text-muted-foreground/60"
                )}
              >
                {day}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

export function AdminDailyChallengesTab({
  challenges,
  topSolvers,
}: AdminDailyChallengesTabProps) {
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)

  const sortedChallenges = useMemo(
    () => [...challenges].sort((a, b) => b.date.localeCompare(a.date)),
    [challenges]
  )

  const paginatedChallenges = useMemo(() => {
    const start = page * pageSize
    return sortedChallenges.slice(start, start + pageSize)
  }, [sortedChallenges, page, pageSize])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:items-stretch">
      {/* Left: Daily Challenges History Table */}
      <div className="lg:col-span-8 flex flex-col">
        <Card className="py-0 shadow-none overflow-hidden flex-1 flex flex-col">
          <CardHeader className="px-5 py-4 border-b">
            <CardTitle className="text-sm font-semibold">Daily Challenges</CardTitle>
            <CardDescription className="text-xs">
              Automatically rotated daily ({challenges.length} days)
            </CardDescription>
          </CardHeader>

          <CardContent className="p-0 flex-1 flex flex-col">
            {sortedChallenges.length === 0 ? (
              <Empty className="py-16 border-0">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <CalendarIcon className="size-5" />
                  </EmptyMedia>
                  <EmptyTitle className="text-sm">No daily challenges yet</EmptyTitle>
                  <EmptyDescription className="text-xs">
                    Challenges assigned by the daily cron job will appear here.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead className="pl-5 w-28">Date</TableHead>
                    <TableHead>Problem</TableHead>
                    <TableHead className="w-24 text-center">Difficulty</TableHead>
                    <TableHead className="w-28 pr-5 text-right">Acceptance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedChallenges.map((c) => {
                    const dateKey = c.date.slice(0, 10)
                    return (
                      <TableRow key={c.id || dateKey}>
                        <TableCell className="pl-5 py-3 font-mono text-xs text-muted-foreground">
                          {dateKey}
                        </TableCell>
                        <TableCell className="py-3 font-medium text-sm text-foreground">
                          <span className="truncate block max-w-md">{c.problem_title}</span>
                        </TableCell>
                        <TableCell className="py-3 text-center">
                          <Badge
                            variant="outline"
                            className={cn("text-[11px]", DIFFICULTY_STYLES[c.problem_difficulty])}
                          >
                            {c.problem_difficulty}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-3 pr-5 text-right font-mono text-xs text-muted-foreground">
                          {c.total_attempts > 0 ? `${c.acceptance_rate}%` : "—"}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>

          {sortedChallenges.length > 0 && (
            <TablePaginationBar
              total={sortedChallenges.length}
              page={page}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={(newSize) => {
                setPageSize(newSize)
                setPage(0)
              }}
              itemName="challenges"
              pageSizeOptions={[10, 20, 50]}
              className="mt-auto"
            />
          )}
        </Card>
      </div>

      {/* Right: Read-only Calendar + Current Streaks */}
      <div className="lg:col-span-4 flex flex-col gap-4">
        <CalendarCard challenges={challenges} />
        <TopStreaksCard items={topSolvers} limit={6} className="flex-1" />
      </div>
    </div>
  )
}
