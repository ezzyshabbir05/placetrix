export type AttemptStatus =
  | "in_progress"
  | "submitted"
  | "auto_submitted"
  | "abandoned"
  | (string & {})

export function isSubmittedAttemptStatus(status: string | null | undefined): boolean {
  return status === "submitted" || status === "auto_submitted"
}

export function isAutoSubmittedAttemptStatus(status: string | null | undefined): boolean {
  return status === "auto_submitted"
}

export function formatAttemptStatusLabel(status: string | null | undefined): string {
  if (status === "auto_submitted") return "Auto Submitted"
  if (status === "submitted") return "Submitted"
  if (status === "abandoned") return "Abandoned"
  return "In Progress"
}
