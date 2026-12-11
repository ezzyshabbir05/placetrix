import type { LocalQuestion, LocalSection, SettingsForm } from "./actions"

export type TestSaveActionResult = { error?: string } | void

export type TestValidationTarget = "title" | "dates" | "cohorts" | "sections"

export type TestValidationError = {
  target: TestValidationTarget
  message: string
}

export function findEmptySections(
  sections: readonly LocalSection[],
  questions: readonly Pick<LocalQuestion, "section_id">[]
): LocalSection[] {
  const counts = new Map<string, number>()
  for (const q of questions) {
    if (q.section_id) {
      counts.set(q.section_id, (counts.get(q.section_id) ?? 0) + 1)
    }
  }
  return sections.filter((s) => (counts.get(s.id) ?? 0) === 0)
}

export function hasInvalidDateRange(availableFrom?: string, availableUntil?: string): boolean {
  if (!availableFrom || !availableUntil) return false
  const fromTime = Date.parse(availableFrom)
  const untilTime = Date.parse(availableUntil)
  if (!Number.isNaN(fromTime) && !Number.isNaN(untilTime)) {
    return fromTime >= untilTime
  }
  return availableFrom >= availableUntil
}

export function validateTestSubmission(
  mode: "draft" | "publish",
  settings: Pick<SettingsForm, "title" | "available_from" | "available_until" | "cohort_ids">,
  questions: readonly LocalQuestion[],
  sections: readonly LocalSection[]
): TestValidationError | null {
  if (!settings.title.trim()) {
    return {
      target: "title",
      message:
        mode === "draft"
          ? "Please enter a test title before saving the draft."
          : "Please enter a test title before publishing.",
    }
  }

  if (hasInvalidDateRange(settings.available_from, settings.available_until)) {
    return {
      target: "dates",
      message: '"Available Until" must be later than "Available From".',
    }
  }

  for (const s of sections) {
    if (!s.name.trim()) {
      return {
        target: "sections",
        message: "Every section must have a name.",
      }
    }
    const mins = parseFloat(s.time_limit_minutes)
    const passPct = parseFloat(s.pass_percentage)
    if (isNaN(mins) || mins <= 0 || isNaN(passPct) || passPct < 0 || passPct > 100) {
      return {
        target: "sections",
        message: `Please provide a valid duration (> 0 mins) and pass percentage (0-100%) for "${s.name}".`,
      }
    }
  }

  if (questions.length === 0) {
    return {
      target: "sections",
      message:
        mode === "draft"
          ? "Cannot save an empty test. Please add at least one question before saving."
          : "Cannot publish an empty test. Please add at least one question before publishing.",
    }
  }

  if (mode === "publish") {
    if (!settings.cohort_ids || settings.cohort_ids.length === 0) {
      return {
        target: "cohorts",
        message: "Please select at least one target cohort before publishing this test.",
      }
    }

    const emptySections = findEmptySections(sections, questions)
    if (emptySections.length > 0) {
      return {
        target: "sections",
        message: `Section "${emptySections[0].name}" has no questions. Add at least one question or remove the empty section before publishing.`,
      }
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i]
      if (q.question_type === "essay") continue
      const hasCorrect = q.options.some((o) => o.is_correct)
      if (!hasCorrect) {
        const cleanText = q.question_text.trim().replace(/\s+/g, " ")
        const snippet = cleanText.length > 40 ? `${cleanText.slice(0, 40)}...` : cleanText
        return {
          target: "sections",
          message: `Question ${i + 1}${snippet ? ` ("${snippet}")` : ""} has no correct option marked. Please select at least one correct answer.`,
        }
      }
    }
  }

  return null
}

/**
 * Picks which section a question-adding sheet should default to.
 * Uses an explicit section ID when triggered from inside a section card;
 * otherwise targets the first empty section so adding Section B and clicking
 * "Reuse Past Questions" from the top toolbar targets Section B instead of Section A.
 */
export function resolveDefaultTargetSectionId(
  sections: readonly Pick<LocalSection, "id">[],
  questions: readonly Pick<LocalQuestion, "section_id">[],
  explicitSectionId?: string
): string | null {
  if (explicitSectionId && sections.some((s) => s.id === explicitSectionId)) {
    return explicitSectionId
  }
  const firstEmpty = sections.find(
    (s) => !questions.some((q) => q.section_id === s.id)
  )
  return firstEmpty?.id ?? sections[0]?.id ?? null
}
