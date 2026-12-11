import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getUserProfile } from "@/lib/supabase/profile"
import { Permissions } from "@/lib/permissions"
import { computeStreaksFromDates, getISTDateString, getISTTodayAndYesterday } from "@/lib/logiclab/streak"
import { buildStorageUrl } from "@/lib/storage"
import { redirect } from "next/navigation"
import { AdminDashboardClient } from "../_components/AdminDashboardClient"
import type { AdminTabKey } from "../_components/AdminTabSkeletons"

export const metadata = {
  title: "Admin Center — LogicLab",
  description: "LogicLab curriculum management, student progress logs, and execution diagnostics dashboard.",
}

async function fetchAllRows<T = any>(
  buildQuery: (from: number, to: number) => Promise<{ data: T[] | null; error: any }>
): Promise<T[]> {
  const pageSize = 1000
  const all: T[] = []
  let from = 0

  while (true) {
    const { data, error } = await buildQuery(from, from + pageSize - 1)
    if (error || !data || data.length === 0) break
    all.push(...data)
    if (data.length < pageSize) break
    from += pageSize
  }

  return all
}

const VALID_TABS = new Set<AdminTabKey>(["overview", "problems", "students", "daily", "create"])

export default async function AdminPage({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string }>
}) {
  const resolvedSearchParams = await searchParams
  const rawTab = resolvedSearchParams?.tab
  const initialTab: AdminTabKey =
    rawTab && VALID_TABS.has(rawTab as AdminTabKey) ? (rawTab as AdminTabKey) : "overview"
  const profile = await getUserProfile()
  if (!profile) redirect("/auth/login")

  if (!Permissions.canAccessLogicLabAdmin(profile.account_type)) {
    redirect("/logiclab")
  }

  const supabase = (await createClient()) as any
  const adminSupabase = createAdminClient() as any
  const isPlatformAdmin = Permissions.isAdmin(profile.account_type)
  if (!isPlatformAdmin && !profile.institute_id) {
    redirect("/home")
  }
  const scopedInstituteId = !isPlatformAdmin ? profile.institute_id : null

  const { todayStr, yesterdayStr } = getISTTodayAndYesterday()

  // ── 1. Fetch core catalog + scoped profiles + all LogicLab activity rows (paginated past 1,000-row cap) ──
  const [
    { data: adminProblemStats },
    rawProfiles,
    rawRegSubs,
    rawDailySubs,
    rawUserStats,
    rawStreakOverrides,
    { data: rawDailyChallenges },
  ] = await Promise.all([
    supabase.rpc("get_admin_problem_stats", { p_limit: 1000, p_offset: 0 }),
    fetchAllRows((from, to) => {
      let q = adminSupabase
        .from("profiles")
        .select("id, full_name, email, username, avatar_path, account_type, institute_id")
        .range(from, to)
      if (scopedInstituteId) {
        q = q.eq("institute_id", scopedInstituteId).eq("account_type", "institute_candidate")
      }
      return q
    }),
    fetchAllRows((from, to) =>
      adminSupabase
        .from("logiclab_problem_submissions")
        .select("id, status, language_id, problem_id, user_id, created_at")
        .order("created_at", { ascending: false })
        .range(from, to)
    ),
    fetchAllRows((from, to) =>
      adminSupabase
        .from("logiclab_daily_challenge_submissions")
        .select("id, daily_challenge_id, date, problem_id, user_id, status, created_at")
        .order("created_at", { ascending: false })
        .range(from, to)
    ),
    fetchAllRows((from, to) =>
      adminSupabase
        .from("logiclab_user_stats")
        .select("user_id, total_points, solved_count, easy_solved, medium_solved, hard_solved, current_streak, longest_streak, last_solve_date, potd_streak, last_potd_date")
        .range(from, to)
    ),
    fetchAllRows((from, to) =>
      adminSupabase
        .from("user_streak_overrides")
        .select("user_id, activity_date")
        .range(from, to)
    ),
    adminSupabase
      .from("logiclab_daily_challenges")
      .select("id, date, problem_id")
      .order("date", { ascending: false })
      .limit(180),
  ])

  const profileMap: Record<string, { full_name: string; email: string; username: string | null; avatar_url: string | null; account_type: string }> = {}
  rawProfiles.forEach((p: any) => {
    profileMap[p.id] = {
      full_name: p.full_name || "",
      email: p.email || "",
      username: p.username || null,
      avatar_url: buildStorageUrl("avatars", p.avatar_path),
      account_type: p.account_type || "institute_candidate",
    }
  })

  const allowedUserIds = scopedInstituteId
    ? new Set(rawProfiles.map((p: any) => p.id))
    : null

  const scopedRegSubs = allowedUserIds
    ? rawRegSubs.filter((s: any) => allowedUserIds.has(s.user_id))
    : rawRegSubs

  const scopedDailySubs = allowedUserIds
    ? rawDailySubs.filter((s: any) => allowedUserIds.has(s.user_id))
    : rawDailySubs

  const scopedUserStats = allowedUserIds
    ? rawUserStats.filter((s: any) => allowedUserIds.has(s.user_id))
    : rawUserStats

  const scopedOverrides = allowedUserIds
    ? rawStreakOverrides.filter((o: any) => allowedUserIds.has(o.user_id))
    : rawStreakOverrides

  // Build problem catalog & map
  const scopedProblemSubCounts: Record<string, { total: number; accepted: number }> = {}
  if (scopedInstituteId) {
    scopedRegSubs.forEach((s: any) => {
      if (!s.problem_id) return
      if (!scopedProblemSubCounts[s.problem_id]) {
        scopedProblemSubCounts[s.problem_id] = { total: 0, accepted: 0 }
      }
      scopedProblemSubCounts[s.problem_id].total += 1
      if (s.status === "Accepted") scopedProblemSubCounts[s.problem_id].accepted += 1
    })
  }

  const problemsList = (adminProblemStats || []).map((p: any) => {
    const total = scopedInstituteId
      ? (scopedProblemSubCounts[p.id]?.total ?? 0)
      : (Number(p.total_submissions) || 0)
    const accepted = scopedInstituteId
      ? (scopedProblemSubCounts[p.id]?.accepted ?? 0)
      : (Number(p.accepted_submissions) || 0)
    const rate = total > 0 ? Math.round((accepted / total) * 100) : null
    return {
      id: p.id,
      number: p.number,
      title: p.title,
      difficulty: p.difficulty,
      tags: Array.isArray(p.tags) ? p.tags : [],
      created_at: p.created_at,
      total_submissions: total,
      accepted_submissions: accepted,
      acceptance_rate: rate,
    }
  })

  const problemInfoMap: Record<string, { title: string; difficulty: string }> = {}
  problemsList.forEach((p: any) => {
    problemInfoMap[p.id] = { title: p.title, difficulty: p.difficulty }
  })

  // ── 2. Recent Submissions feed (top 8 lightweight rows derived in memory — zero extra API call) ──
  const recentSubmissions = scopedRegSubs.slice(0, 8).map((s: any) => {
    const prof = profileMap[s.user_id]
    const studentName = prof?.full_name?.trim() || (prof?.email ? prof.email.split("@")[0] : `Student ${s.user_id ? s.user_id.slice(0, 6) : ""}`)
    return {
      id: s.id,
      status: s.status,
      language_id: s.language_id,
      created_at: s.created_at,
      problem_title: problemInfoMap[s.problem_id]?.title || "Problem Challenge",
      student_name: studentName,
      student_email: prof?.email || "",
      avatar_url: prof?.avatar_url || null,
    }
  })

  // ── 3. Per-student live IST aggregation (mirrors /users/[username] computation) ──
  const dbStatsMap = new Map<string, any>()
  scopedUserStats.forEach((s: any) => {
    dbStatsMap.set(s.user_id, s)
  })

  const regSubsByUser = new Map<string, any[]>()
  scopedRegSubs.forEach((s: any) => {
    if (!s.user_id) return
    const list = regSubsByUser.get(s.user_id)
    if (list) list.push(s)
    else regSubsByUser.set(s.user_id, [s])
  })

  const dailySubsByUser = new Map<string, any[]>()
  scopedDailySubs.forEach((s: any) => {
    if (!s.user_id) return
    const list = dailySubsByUser.get(s.user_id)
    if (list) list.push(s)
    else dailySubsByUser.set(s.user_id, [s])
  })

  const overridesByUser = new Map<string, string[]>()
  scopedOverrides.forEach((o: any) => {
    if (!o.user_id || !o.activity_date) return
    const dStr = String(o.activity_date).split("T")[0]
    const list = overridesByUser.get(o.user_id)
    if (list) list.push(dStr)
    else overridesByUser.set(o.user_id, [dStr])
  })

  const participatingUserIds = Array.from(
    new Set([
      ...dbStatsMap.keys(),
      ...regSubsByUser.keys(),
      ...dailySubsByUser.keys(),
      ...overridesByUser.keys(),
    ])
  ).filter((uid) => (allowedUserIds ? allowedUserIds.has(uid) : true))

  const students = participatingUserIds
    .map((uid) => {
      const prof = profileMap[uid]
      if (!prof || prof.account_type !== "institute_candidate") return null

      const dbStats = dbStatsMap.get(uid)
      const userRegSubs = regSubsByUser.get(uid) || []
      const userDailySubs = dailySubsByUser.get(uid) || []
      const userOvDates = overridesByUser.get(uid) || []

      const activeDates = new Set<string>()
      const potdAcceptedDates = new Set<string>()
      const solvedProblemMap = new Map<string, string>()

      let lastActiveDate: string | null = null
      const considerDate = (dStr: string | null | undefined) => {
        if (!dStr) return
        if (!lastActiveDate || dStr > lastActiveDate) {
          lastActiveDate = dStr
        }
      }

      for (const s of userRegSubs) {
        if (s.created_at) {
          const dStr = getISTDateString(s.created_at)
          activeDates.add(dStr)
          considerDate(dStr)
        }
        if (s.status === "Accepted" && s.problem_id) {
          solvedProblemMap.set(String(s.problem_id), problemInfoMap[s.problem_id]?.difficulty || "Medium")
        }
      }

      for (const s of userDailySubs) {
        if (s.created_at) {
          const dStr = getISTDateString(s.created_at)
          activeDates.add(dStr)
          considerDate(dStr)
          if (s.status === "Accepted") {
            potdAcceptedDates.add(dStr)
          }
        }
        if (s.status === "Accepted" && s.problem_id) {
          solvedProblemMap.set(String(s.problem_id), problemInfoMap[s.problem_id]?.difficulty || "Medium")
        }
      }

      for (const dStr of userOvDates) {
        activeDates.add(dStr)
        considerDate(dStr)
      }

      // Only fall back to dbStats dates if no submission rows exist for the student
      if (!lastActiveDate) {
        considerDate(dbStats?.last_solve_date ? String(dbStats.last_solve_date).slice(0, 10) : null)
        considerDate(dbStats?.last_potd_date ? String(dbStats.last_potd_date).slice(0, 10) : null)
      }

      const { currentStreak: computedCurrentStreak, maxStreak: computedMaxStreak } = computeStreaksFromDates(
        activeDates,
        todayStr,
        yesterdayStr
      )

      const isDbStreakActive =
        dbStats?.last_solve_date === todayStr || dbStats?.last_solve_date === yesterdayStr
      const current_streak =
        isDbStreakActive && typeof dbStats?.current_streak === "number" && dbStats.current_streak > computedCurrentStreak
          ? dbStats.current_streak
          : computedCurrentStreak
      const longest_streak = Math.max(computedMaxStreak, Number(dbStats?.longest_streak) || 0)

      // Compute deduplicated solved counts matching /users/[username]
      let easy_solved = 0
      let medium_solved = 0
      let hard_solved = 0
      for (const diff of solvedProblemMap.values()) {
        if (diff === "Easy") easy_solved++
        else if (diff === "Medium") medium_solved++
        else if (diff === "Hard") hard_solved++
      }

      let solved_count = solvedProblemMap.size
      if (solved_count === 0 && (Number(dbStats?.solved_count) || 0) > 0) {
        solved_count = Number(dbStats.solved_count) || 0
        easy_solved = Number(dbStats.easy_solved) || 0
        medium_solved = Number(dbStats.medium_solved) || 0
        hard_solved = Number(dbStats.hard_solved) || 0
      }

      // Active POTD streak ending today or yesterday
      const { currentStreak: computedPotdStreak } = computeStreaksFromDates(
        potdAcceptedDates,
        todayStr,
        yesterdayStr
      )
      const isDbPotdActive =
        dbStats?.last_potd_date === todayStr || dbStats?.last_potd_date === yesterdayStr
      const potd_streak = isDbPotdActive
        ? Math.max(computedPotdStreak, Number(dbStats?.potd_streak) || 0)
        : computedPotdStreak

      const studentName =
        prof.full_name.trim() ||
        (prof.email ? prof.email.split("@")[0] : `Student ${uid.slice(0, 6)}`)

      return {
        user_id: uid,
        username: prof.username,
        avatar_url: prof.avatar_url,
        student_name: studentName,
        student_email: prof.email,
        solved_count,
        easy_solved,
        medium_solved,
        hard_solved,
        total_points: Number(dbStats?.total_points) || 0,
        current_streak,
        longest_streak,
        last_solve_date: lastActiveDate,
        attempt_count: userRegSubs.length,
        potd_streak,
      }
    })
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
    .sort((a, b) => b.solved_count - a.solved_count || b.total_points - a.total_points)

  // ── 4. Aggregate Overview Metrics ──
  const totalProblems = problemsList.length
  const totalSubmissions = scopedRegSubs.length
  const totalAccepted = scopedRegSubs.filter((s: any) => s.status === "Accepted").length

  const difficultyCounts = {
    Easy: problemsList.filter((p: any) => p.difficulty === "Easy").length,
    Medium: problemsList.filter((p: any) => p.difficulty === "Medium").length,
    Hard: problemsList.filter((p: any) => p.difficulty === "Hard").length,
  }

  const languageCounts: Record<string, number> = { "71": 0, "63": 0, "54": 0, "62": 0 }
  scopedRegSubs.forEach((s: any) => {
    if (s.language_id) {
      const lid = String(s.language_id)
      if (lid in languageCounts) {
        languageCounts[lid] += 1
      }
    }
  })

  // ── 5. Tag Statistics ──
  const tagMap: Record<string, { problemCount: number; total: number; accepted: number }> = {}
  problemsList.forEach((p: any) => {
    const pTags: string[] = p.tags || []
    pTags.forEach((tag: string) => {
      const trimmed = tag.trim()
      if (!trimmed) return
      if (!tagMap[trimmed]) tagMap[trimmed] = { problemCount: 0, total: 0, accepted: 0 }
      tagMap[trimmed].problemCount++
      tagMap[trimmed].total += p.total_submissions
      tagMap[trimmed].accepted += p.accepted_submissions
    })
  })

  const tagStats = Object.entries(tagMap)
    .map(([name, stats]) => ({
      name,
      problemCount: stats.problemCount,
      submissions: stats.total,
      accepted: stats.accepted,
      rate: stats.total ? Math.round((stats.accepted / stats.total) * 100) : 0,
    }))
    .sort((a, b) => b.submissions - a.submissions || b.problemCount - a.problemCount)

  const analytics = {
    totalProblems,
    totalSubmissions,
    totalAccepted,
    uniqueStudents: students.length,
    enrolledStudentsCount: rawProfiles.filter((p: any) => p.account_type === "institute_candidate").length,
    difficultyCounts,
    languageCounts,
    tagStats,
  }

  // ── 6. Daily Challenges with accurate submission stats ──
  const dailyStatsByDateOrId = new Map<string, { total: number; accepted: number }>()
  scopedDailySubs.forEach((s: any) => {
    const key = s.daily_challenge_id || s.date
    if (!key) return
    const cur = dailyStatsByDateOrId.get(key) || { total: 0, accepted: 0 }
    cur.total += 1
    if (s.status === "Accepted") cur.accepted += 1
    dailyStatsByDateOrId.set(key, cur)
  })

  const dailyChallenges = (rawDailyChallenges || []).map((d: any) => {
    const prob = problemInfoMap[d.problem_id]
    const stats = dailyStatsByDateOrId.get(d.id) || dailyStatsByDateOrId.get(d.date) || { total: 0, accepted: 0 }
    return {
      id: d.id,
      date: d.date,
      problem_id: d.problem_id,
      problem_title: prob?.title || "Unknown Problem",
      problem_difficulty: prob?.difficulty || "Medium",
      total_attempts: stats.total,
      total_solved: stats.accepted,
      acceptance_rate: stats.total > 0 ? Math.round((stats.accepted / stats.total) * 100) : 0,
    }
  })

  // ── 7. Active Current Streaks (reused in Overview & Daily Challenges) ──
  const dailyChallengeTopSolvers = [...students]
    .filter((s) => s.current_streak > 0 || s.potd_streak > 0)
    .sort((a, b) => b.current_streak - a.current_streak || b.longest_streak - a.longest_streak || b.solved_count - a.solved_count)
    .slice(0, 10)
    .map((s, i) => ({
      rank: i + 1,
      user_id: s.user_id,
      username: s.username,
      avatar_url: s.avatar_url,
      student_name: s.student_name,
      student_email: s.student_email,
      current_streak: s.current_streak,
      longest_streak: s.longest_streak,
      solved_count: s.solved_count,
      potd_streak: s.potd_streak,
      solved_today: s.last_solve_date === todayStr,
    }))

  return (
    <AdminDashboardClient
      problems={problemsList}
      analytics={analytics}
      recentSubmissions={recentSubmissions}
      students={students}
      dailyChallenges={dailyChallenges}
      dailyChallengeTopSolvers={dailyChallengeTopSolvers}
      initialTab={initialTab}
    />
  )
}
