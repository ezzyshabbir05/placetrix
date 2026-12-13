import { createClient } from "@/lib/supabase/client"
import { computeStreaksFromDates, getISTDateString, getISTTodayAndYesterday, shiftISTDateStr } from "@/lib/logiclab/streak"
import { COMPANY_CATALOG, getCompanyByTag, isProblemAskedAtCompany } from "@/app/(dashboard)/(licensed)/logiclab/_constants/companies"
import { PREP_TRACKS, resolveTrackProblemNumbers } from "@/app/(dashboard)/(licensed)/logiclab/_constants/tracks"
import type { CalendarCell } from "@/app/(dashboard)/(licensed)/logiclab/_components/LogicLabStatsCards"

export interface Problem {
  id: string
  number?: number | null
  title: string
  difficulty: "Easy" | "Medium" | "Hard"
  tags: string[]
  created_at: string
  solved_status: string | null
  acceptance_rate: number | null
  total_submissions: number
  total_count?: number
}

export interface LogicLabDashboardData {
  problems: Problem[]
  hasMore: boolean
  totalCount: number
  globalStats: {
    total: number
    solved: number
    easy: { total: number; solved: number }
    medium: { total: number; solved: number }
    hard: { total: number; solved: number }
  }
  allTags: string[]
  tagCounts: Record<string, number>
  companyCounts?: Record<string, number>
  trackProblemNumbers?: Record<string, number[]>
  streakStats: {
    currentStreak: number
    maxStreak: number
  }
  activityCalendar: CalendarCell[]
  initialPotd: any | null
  fullPotdProblem: any | null
}

/**
 * Direct Client Fetcher: Paginated and Filtered Problems List
 * Calls RPC `get_paginated_problems` directly from the browser SDK.
 * 0 Cloud Run vCPU time.
 */
export async function fetchProblemsDirectClient({
  userId,
  offset = 0,
  limit = 20,
  search = "",
  tab = "all",
  difficulty = "All",
  tag = "All",
  company = "All",
  trackNumbers,
  sortBy = "number-asc",
}: {
  userId: string
  offset?: number
  limit?: number
  search?: string
  tab?: string
  difficulty?: string
  tag?: string
  company?: string
  trackNumbers?: number[]
  sortBy?: string
}): Promise<{ problems: Problem[]; hasMore: boolean; totalCount: number }> {
  const supabase = createClient() as any
  if (Array.isArray(trackNumbers) && trackNumbers.length === 0) {
    return { problems: [], hasMore: false, totalCount: 0 }
  }
  const hasCompanyFilter = Boolean(company && company !== "All")
  const hasTrackFilter = Boolean(trackNumbers && trackNumbers.length > 0)

  // Fast RPC path (used whenever neither a curated Track nor curated Company filter is active)
  if (!hasTrackFilter && !hasCompanyFilter) {
    const { data, error } = await supabase.rpc("get_paginated_problems", {
      p_user_id: userId || null,
      p_limit: limit,
      p_offset: offset,
      p_search: search,
      p_tab: tab,
      p_difficulty: difficulty,
      p_tag: tag !== "All" ? tag : "All",
      p_sort_by: sortBy,
    })

    if (!error && data) {
      const totalCount = data.length > 0 ? Number(data[0].total_count) : 0
      const hasMore = offset + limit < totalCount
      return { problems: data as Problem[], hasMore, totalCount }
    }
  }

  // Fallback / unified query for tracks, curated company sets, or combined filters
  let query = supabase
    .from("logiclab_problems")
    .select("id, number, title, difficulty, tags, created_at")

  if (trackNumbers && trackNumbers.length > 0) {
    query = query.in("number", trackNumbers)
  }
  if (difficulty && difficulty !== "All") {
    query = query.eq("difficulty", difficulty)
  }
  if (tag && tag !== "All") {
    query = query.contains("tags", [tag])
  }

  query = query.order("number", { ascending: sortBy !== "number-desc" })

  const [{ data: rawProblems, error: fallErr }, solvedRes, attemptedRes, dailyAttemptedRes, statsRes] = await Promise.all([
    query,
    userId
      ? supabase.from("logiclab_user_solved_problems").select("problem_id").eq("user_id", userId)
      : Promise.resolve({ data: [] }),
    userId
      ? supabase.from("logiclab_problem_submissions").select("problem_id").eq("user_id", userId)
      : Promise.resolve({ data: [] }),
    userId
      ? supabase.from("logiclab_daily_challenge_submissions").select("problem_id").eq("user_id", userId)
      : Promise.resolve({ data: [] }),
    supabase.from("logiclab_problem_stats").select("problem_id, accepted_submissions, total_submissions"),
  ])

  if (fallErr || !rawProblems) {
    console.error("[fetchProblemsDirectClient] Fallback error:", fallErr)
    return { problems: [], hasMore: false, totalCount: 0 }
  }

  let filteredProblems = rawProblems

  const cleanSearch = search.trim().toLowerCase().replace(/^#\s*/, "").replace(/\.$/, "")
  if (cleanSearch) {
    filteredProblems = filteredProblems.filter((p: any) => {
      const matchesTitle = (p.title || "").toLowerCase().includes(cleanSearch)
      const matchesNumber = p.number != null && String(p.number).includes(cleanSearch)
      return matchesTitle || matchesNumber
    })
  }

  if (hasCompanyFilter) {
    const resolvedComp =
      COMPANY_CATALOG.find(
        (c) =>
          c.id === company ||
          c.slug === company.toLowerCase() ||
          c.name.toLowerCase() === company.toLowerCase()
      ) || getCompanyByTag(company)

    if (resolvedComp) {
      filteredProblems = filteredProblems.filter((p: any) =>
        isProblemAskedAtCompany(p, resolvedComp.id)
      )
    } else {
      filteredProblems = filteredProblems.filter(
        (p: any) =>
          Array.isArray(p.tags) &&
          p.tags.some((t: string) => t.toLowerCase() === company.toLowerCase())
      )
    }
  }

  const solvedIds = new Set<string>((solvedRes?.data || []).map((s: any) => s.problem_id))
  const attemptedIds = new Set<string>([
    ...(attemptedRes?.data || []).map((a: any) => a.problem_id),
    ...(dailyAttemptedRes?.data || []).map((a: any) => a.problem_id),
  ])
  const statsByProblem = new Map<string, { accepted: number; total: number }>()
  for (const row of statsRes?.data || []) {
    statsByProblem.set(row.problem_id, {
      accepted: Number(row.accepted_submissions || 0),
      total: Number(row.total_submissions || 0),
    })
  }

  if (tab !== "all" && userId) {
    if (tab === "solved") {
      filteredProblems = filteredProblems.filter((p: any) => solvedIds.has(p.id))
    } else if (tab === "unsolved") {
      filteredProblems = filteredProblems.filter((p: any) => !solvedIds.has(p.id))
    } else if (tab === "attempted") {
      filteredProblems = filteredProblems.filter(
        (p: any) => attemptedIds.has(p.id) && !solvedIds.has(p.id)
      )
    }
  }

  const enriched: Problem[] = filteredProblems.map((p: any) => {
    const st = statsByProblem.get(p.id)
    const totalSubs = st?.total || 0
    const acceptanceRate = st && totalSubs > 0 ? Math.round((st.accepted / totalSubs) * 100) : null
    const solvedStatus = solvedIds.has(p.id)
      ? "Accepted"
      : attemptedIds.has(p.id)
      ? "Attempted"
      : null

    return {
      ...p,
      solved_status: solvedStatus,
      acceptance_rate: acceptanceRate,
      total_submissions: totalSubs,
    }
  })

  const diffRank: Record<string, number> = { Easy: 0, Medium: 1, Hard: 2 }
  enriched.sort((a, b) => {
    switch (sortBy) {
      case "number-desc":
        return (b.number || 0) - (a.number || 0)
      case "difficulty-asc":
        return (diffRank[a.difficulty] ?? 9) - (diffRank[b.difficulty] ?? 9) || (a.number || 0) - (b.number || 0)
      case "difficulty-desc":
        return (diffRank[b.difficulty] ?? -1) - (diffRank[a.difficulty] ?? -1) || (a.number || 0) - (b.number || 0)
      case "title-asc":
        return a.title.localeCompare(b.title)
      case "title-desc":
        return b.title.localeCompare(a.title)
      case "acceptance-desc":
        return (b.acceptance_rate ?? -1) - (a.acceptance_rate ?? -1) || (a.number || 0) - (b.number || 0)
      case "acceptance-asc":
        return (a.acceptance_rate ?? 999) - (b.acceptance_rate ?? 999) || (a.number || 0) - (b.number || 0)
      case "submissions-desc":
        return (b.total_submissions || 0) - (a.total_submissions || 0) || (a.number || 0) - (b.number || 0)
      case "submissions-asc":
        return (a.total_submissions || 0) - (b.total_submissions || 0) || (a.number || 0) - (b.number || 0)
      case "number-asc":
      default:
        return (a.number || 0) - (b.number || 0)
    }
  })

  const totalCount = enriched.length
  const paginated = enriched.slice(offset, offset + limit)
  const hasMore = offset + limit < totalCount

  return {
    problems: paginated,
    hasMore,
    totalCount,
  }
}

/**
 * Direct Client Fetcher: Complete LogicLab Dashboard Data
 * Executes in parallel directly from the browser to Supabase Postgres.
 * 0 Cloud Run vCPU time.
 */
export async function fetchLogicLabDashboardData(userId: string): Promise<LogicLabDashboardData> {
  const supabase = createClient() as any
  const today = new Date()
  const { todayStr, yesterdayStr } = getISTTodayAndYesterday()
  const cutOffStr20Weeks = shiftISTDateStr(todayStr, -140)

  const [
    problemsRes,
    tagsRes,
    statsRes,
    potdRes,
    userStatsRes,
    activityRes,
    overridesRes,
    metaProblemsRes,
  ] = await Promise.all([
    fetchProblemsDirectClient({
      userId,
      limit: 20,
      offset: 0,
      search: "",
      tab: "all",
      difficulty: "All",
      tag: "All",
      sortBy: "number-asc",
    }),
    supabase.rpc("get_global_tags_count"),
    supabase.rpc("get_user_global_stats", { p_user_id: userId }),
    supabase
      .from("logiclab_daily_challenges")
      .select("id, date, problem_id, logiclab_problems(id, number, title, difficulty, tags)")
      .eq("date", todayStr)
      .maybeSingle(),
    supabase
      .from("logiclab_user_stats")
      .select("current_streak, longest_streak, last_solve_date")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("logiclab_daily_challenge_user_activity")
      .select("activity_date, submission_count, solved, easy_solved, medium_solved, hard_solved, easy_attempted, medium_attempted, hard_attempted")
      .eq("user_id", userId)
      .gte("activity_date", cutOffStr20Weeks)
      .order("activity_date", { ascending: true }),
    supabase
      .from("user_streak_overrides")
      .select("activity_date")
      .eq("user_id", userId)
      .gte("activity_date", cutOffStr20Weeks),
    supabase
      .from("logiclab_problems")
      .select("id, number, title, difficulty, tags"),
  ])

  // Process Tags & Unified Company / Track Counts
  const tagCounts: Record<string, number> = tagsRes.data || {}
  const allTags = Object.keys(tagCounts).sort((a, b) => a.localeCompare(b))
  const metaProblems = (metaProblemsRes.data || []) as Array<{
    id: string
    number?: number | null
    title?: string
    difficulty?: string | null
    tags?: string[] | null
  }>

  const companyCounts: Record<string, number> = {}
  for (const comp of COMPANY_CATALOG) {
    const count = metaProblems.filter((p) => isProblemAskedAtCompany(p as any, comp.id)).length
    companyCounts[comp.name] = count
    companyCounts[comp.id] = count
  }

  const trackProblemNumbers: Record<string, number[]> = {}
  for (const track of PREP_TRACKS) {
    trackProblemNumbers[track.id] = resolveTrackProblemNumbers(track, metaProblems)
  }

  // Process Global Stats
  const globalStats = statsRes.data || {
    total: 0,
    solved: 0,
    easy: { total: 0, solved: 0 },
    medium: { total: 0, solved: 0 },
    hard: { total: 0, solved: 0 },
  }

  // Process POTD
  const initialPotd = potdRes.data || null
  let fullPotdProblem = null
  if (initialPotd?.problem_id) {
    const found = (problemsRes.problems || []).find((p) => p.id === initialPotd.problem_id)
    if (found) {
      fullPotdProblem = found
    } else if (initialPotd.logiclab_problems) {
      fullPotdProblem = initialPotd.logiclab_problems
    }
  }

  // Process Activity and Streaks
  const uniqueDatesWithStatus = new Map<string, any>()
  const allActiveDates = new Map<string, boolean>()

  for (const row of activityRes.data || []) {
    const dateStr = row.activity_date
    const isSolved = !!row.solved
    const count = Number(row.submission_count || 0)

    uniqueDatesWithStatus.set(dateStr, {
      solved: isSolved,
      attempted: !isSolved && count > 0,
      count,
      easy_solved: Number(row.easy_solved || 0),
      medium_solved: Number(row.medium_solved || 0),
      hard_solved: Number(row.hard_solved || 0),
      easy_attempted: Number(row.easy_attempted || 0),
      medium_attempted: Number(row.medium_attempted || 0),
      hard_attempted: Number(row.hard_attempted || 0),
    })

    if (isSolved || count > 0) {
      allActiveDates.set(dateStr, true)
    }
  }

  // Incorporate streak overrides
  for (const ov of overridesRes.data || []) {
    if (!ov.activity_date) continue
    const dateStr = String(ov.activity_date).split("T")[0]
    allActiveDates.set(dateStr, true)
    if (!uniqueDatesWithStatus.has(dateStr)) {
      uniqueDatesWithStatus.set(dateStr, {
        solved: true,
        attempted: true,
        count: 1,
        easy_solved: 0,
        medium_solved: 1,
        hard_solved: 0,
        easy_attempted: 0,
        medium_attempted: 1,
        hard_attempted: 0,
      })
    } else {
      const state = uniqueDatesWithStatus.get(dateStr)
      state.solved = true
      if (state.count === 0) state.count = 1
    }
  }

  // Calculate Streaks cleanly using IST calendar dates
  const activeDatesSet = new Set<string>(allActiveDates.keys())
  let { currentStreak, maxStreak } = computeStreaksFromDates(activeDatesSet, todayStr, yesterdayStr)

  const dbStats = userStatsRes.data
  if (dbStats) {
    const isDbStreakActive =
      dbStats.last_solve_date === todayStr || dbStats.last_solve_date === yesterdayStr
    if (
      isDbStreakActive &&
      typeof dbStats.current_streak === "number" &&
      dbStats.current_streak > currentStreak
    ) {
      currentStreak = dbStats.current_streak
    }
    if (typeof dbStats.longest_streak === "number" && dbStats.longest_streak > maxStreak) {
      maxStreak = dbStats.longest_streak
    }
  }

  // Generate 140-day Activity Calendar
  const activityCalendar: CalendarCell[] = []
  const daysToGenerate = 140
  for (let i = daysToGenerate - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 24 * 60 * 60 * 1000)
    const dateStr = getISTDateString(d)
    const activity = uniqueDatesWithStatus.get(dateStr)
    activityCalendar.push({
      date: dateStr,
      count: activity?.count || 0,
      status: activity?.solved ? "solved" : activity?.attempted ? "attempted" : "none",
      dayOfWeek: new Date(d.getTime() + 5.5 * 60 * 60 * 1000).getUTCDay(),
      easySolved: activity?.easy_solved || 0,
      mediumSolved: activity?.medium_solved || 0,
      hardSolved: activity?.hard_solved || 0,
      easyAttempted: activity?.easy_attempted || 0,
      mediumAttempted: activity?.medium_attempted || 0,
      hardAttempted: activity?.hard_attempted || 0,
    })
  }

  return {
    problems: problemsRes.problems,
    hasMore: problemsRes.hasMore,
    totalCount: problemsRes.totalCount,
    globalStats,
    allTags,
    tagCounts,
    companyCounts,
    trackProblemNumbers,
    streakStats: { currentStreak, maxStreak },
    activityCalendar,
    initialPotd,
    fullPotdProblem,
  }
}
