"use client"

import React from "react"
import Link from "next/link"
import { Flame, ArrowRight } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty"
import { cn } from "@/lib/utils"

export interface TopStreakItem {
  user_id?: string
  username?: string | null
  avatar_url?: string | null
  student_name: string
  student_email: string
  current_streak: number
  longest_streak?: number
  solved_count?: number
  solved_today?: boolean
}

function getInitials(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "S"
  )
}

export function TopStreaksCard({
  items,
  limit = 6,
  onViewAll,
  className,
}: {
  items: TopStreakItem[]
  limit?: number
  onViewAll?: () => void
  className?: string
}) {
  const visible = items.slice(0, limit)

  return (
    <Card className={cn("shadow-none flex flex-col", className)}>
      <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
            <Flame className="size-4 text-amber-500" />
            Current Streaks
          </CardTitle>
          <CardDescription className="text-xs">
            Students active today or yesterday
          </CardDescription>
        </div>
        {onViewAll && items.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onViewAll}
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground gap-1"
          >
            All <ArrowRight className="size-3" />
          </Button>
        )}
      </CardHeader>

      <CardContent className="pt-0 flex-1">
        {visible.length === 0 ? (
          <Empty className="py-10 border-0">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Flame className="size-4 text-muted-foreground" />
              </EmptyMedia>
              <EmptyTitle className="text-sm">No active streaks</EmptyTitle>
              <EmptyDescription className="text-xs">
                Students with consecutive daily activity appear here.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="divide-y divide-border/50">
            {visible.map((s, idx) => {
              const rank = idx + 1
              const href = s.username || s.user_id ? `/users/${s.username || s.user_id}` : null
              return (
                <div
                  key={s.user_id || s.student_email || idx}
                  className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1"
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
                      {href ? (
                        <Link
                          href={href}
                          className="text-sm font-medium text-foreground hover:underline truncate block max-w-44 sm:max-w-56"
                        >
                          {s.student_name}
                        </Link>
                      ) : (
                        <p className="text-sm font-medium text-foreground truncate max-w-44 sm:max-w-56">
                          {s.student_name}
                        </p>
                      )}
                      <p className="text-[11px] text-muted-foreground font-mono">
                        {typeof s.solved_count === "number" ? `${s.solved_count} solved` : s.student_email}
                        {typeof s.longest_streak === "number" && s.longest_streak > 0
                          ? ` · Best ${s.longest_streak}d`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {s.solved_today && (
                      <span
                        className="size-1.5 rounded-full bg-emerald-500"
                        title="Active today"
                      />
                    )}
                    <Badge
                      variant="outline"
                      className={cn(
                        "font-mono text-xs gap-1 px-2 py-0.5",
                        rank === 1
                          ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25"
                          : "bg-muted/50 text-foreground border-border"
                      )}
                    >
                      <Flame className="size-3 text-amber-500" />
                      {s.current_streak}d
                    </Badge>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
