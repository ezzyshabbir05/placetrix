import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { CreateTestClient } from "./CreateTestClient"
import {
  saveDraftAction,
  publishTestAction,
  generateQuestionsAction,
  loadTestAction,
  type InitialTestData,
} from "./actions"
import { getCohortOptionsAction } from "@/app/(dashboard)/(licensed)/cohorts/actions"

interface Props {
  params: Promise<{ testId: string }>
  searchParams?: Promise<{ folderId?: string; cloneFrom?: string }>
}

function cloneInitialTestData(source: InitialTestData): InitialTestData {
  const sectionIdMap = new Map<string, string>()
  const clonedSections = source.sections.map((sec) => {
    const newId = crypto.randomUUID()
    sectionIdMap.set(sec.id, newId)
    return {
      ...sec,
      id: newId,
    }
  })

  const clonedQuestions = source.questions.map((q) => ({
    ...q,
    id: crypto.randomUUID(),
    section_id: q.section_id ? (sectionIdMap.get(q.section_id) ?? clonedSections[0]?.id ?? null) : (clonedSections[0]?.id ?? null),
    options: q.options.map((opt) => ({
      ...opt,
      _key: crypto.randomUUID(),
    })),
  }))

  return {
    ...source,
    status: "draft",
    settings: {
      ...source.settings,
      title: source.settings.title ? `${source.settings.title} (Copy)` : "Cloned Test",
      available_from: "",
      available_until: "",
    },
    sections: clonedSections,
    questions: clonedQuestions,
  }
}

export default async function TestEditorPage({ params, searchParams }: Props) {
  const { testId } = await params
  const resolvedSearchParams = await searchParams
  const folderId = resolvedSearchParams?.folderId
  const cloneFrom = resolvedSearchParams?.cloneFrom
  const supabase = await createClient()

  // ── Auth guard ──────────────────────────────────────────────────────────────
  const { data } = await supabase.auth.getClaims()
  const user = data?.claims
  if (!user) redirect("/auth/login")

  // ── Account-type guard (must resolve before parallel fetches) ───────────────
  const { data: profile } = await (supabase as any)
    .from("profiles")
    .select("account_type")
    .eq("id", user.sub)
    .maybeSingle()

  if (profile?.account_type !== "institute_staff" && profile?.account_type !== "institute_placement_officer" && profile?.account_type !== "institute_primary") redirect("/tests")

  // ── Parallel fetches: tags + test data are independent of each other ─────────
  const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  const isNew = testId === "new"
  const rawSourceId = isNew ? cloneFrom : testId
  const validSourceId = rawSourceId && UUID_REGEX.test(rawSourceId) ? rawSourceId : undefined

  const [{ data: tags }, loadedData, cohortOptions] = await Promise.all([
    (supabase as any).from("test_question_tags").select("id, name").order("name"),
    validSourceId ? loadTestAction(validSourceId).catch(() => null) : Promise.resolve(null),
    getCohortOptionsAction(),
  ])

  // Bounce if editing a test that doesn't exist or belongs to someone else
  if (!isNew && !loadedData) redirect("/tests")

  const initialData = isNew
    ? (loadedData ? cloneInitialTestData(loadedData) : undefined)
    : (loadedData ?? undefined)

  const clonedFromTitle = isNew && loadedData ? loadedData.settings.title : undefined
  const effectiveFolderId = folderId || loadedData?.folder_id || undefined

  return (
    <CreateTestClient
      testId={isNew ? undefined : testId}
      initialData={initialData}
      availableTags={tags ?? []}
      generateQuestionsAction={generateQuestionsAction}
      onSaveDraft={saveDraftAction}
      onPublish={publishTestAction}
      cohortOptions={cohortOptions}
      initialFolderId={effectiveFolderId}
      clonedFromTitle={clonedFromTitle}
    />
  )
}

