/**
 * Shared IST (Asia/Kolkata, UTC+5:30) date and streak calculation helpers
 * for LogicLab dashboards, leaderboards, and student profiles.
 */

export function getISTDateString(dateObj: Date | string = new Date()): string {
  const d = new Date(dateObj)
  return new Date(d.getTime() + 5.5 * 60 * 60 * 1000).toISOString().split("T")[0]
}

export function getISTTodayAndYesterday(): { todayStr: string; yesterdayStr: string } {
  const nowMs = Date.now()
  return {
    todayStr: getISTDateString(new Date(nowMs)),
    yesterdayStr: getISTDateString(new Date(nowMs - 86_400_000)),
  }
}

export function getUTCTodayAndYesterday(): { todayStr: string; yesterdayStr: string } {
  const nowMs = Date.now()
  return {
    todayStr: new Date(nowMs).toISOString().split("T")[0],
    yesterdayStr: new Date(nowMs - 86_400_000).toISOString().split("T")[0],
  }
}

export function parseUTCDateMs(dateStr: string): number {
  const clean = dateStr.slice(0, 10)
  const parts = clean.split("-").map(Number)
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return NaN
  const [y, m, d] = parts
  return Date.UTC(y, m - 1, d)
}

export function shiftISTDateStr(dateStr: string, deltaDays: number): string {
  const baseMs = parseUTCDateMs(dateStr)
  if (!Number.isFinite(baseMs)) return dateStr
  const ms = baseMs + deltaDays * 86_400_000
  return new Date(ms).toISOString().split("T")[0]
}

export function getDaysAgoIST(dateStr: string | null | undefined, todayStr?: string): number {
  if (!dateStr) return 999
  const normalized =
    dateStr.includes("T") || dateStr.includes(" ")
      ? getISTDateString(dateStr)
      : dateStr
  const refToday = todayStr ?? getISTDateString(new Date())
  const todayMs = parseUTCDateMs(refToday)
  const targetMs = parseUTCDateMs(normalized)
  if (!Number.isFinite(todayMs) || !Number.isFinite(targetMs)) return 999
  return Math.max(0, Math.round((todayMs - targetMs) / 86_400_000))
}

export function computeStreaksFromDates(
  dates: Set<string>,
  todayStr?: string,
  yesterdayStr?: string
): { currentStreak: number; maxStreak: number } {
  if (dates.size === 0) return { currentStreak: 0, maxStreak: 0 }

  const ref = todayStr && yesterdayStr
    ? { todayStr, yesterdayStr }
    : getISTTodayAndYesterday()

  const ascDates = Array.from(dates).sort((a, b) => a.localeCompare(b))
  let maxStreak = 0
  let tempStreak = 0
  let prevMs: number | null = null

  for (const dStr of ascDates) {
    const curMs = parseUTCDateMs(dStr)
    if (prevMs === null) {
      tempStreak = 1
    } else {
      const diffDays = Math.round((curMs - prevMs) / 86_400_000)
      if (diffDays <= 1) {
        tempStreak += 1
      } else {
        if (tempStreak > maxStreak) maxStreak = tempStreak
        tempStreak = 1
      }
    }
    prevMs = curMs
  }
  if (tempStreak > maxStreak) maxStreak = tempStreak

  let currentStreak = 0
  if (dates.has(ref.todayStr) || dates.has(ref.yesterdayStr)) {
    let checkStr = dates.has(ref.todayStr) ? ref.todayStr : ref.yesterdayStr
    while (dates.has(checkStr)) {
      currentStreak += 1
      checkStr = shiftISTDateStr(checkStr, -1)
    }
  }
  if (currentStreak > maxStreak) maxStreak = currentStreak

  return { currentStreak, maxStreak }
}
