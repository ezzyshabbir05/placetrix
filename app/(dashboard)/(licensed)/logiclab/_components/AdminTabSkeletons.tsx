import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export function OverviewTabSkeleton() {
  return (
    <div className="space-y-6">
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="px-4 py-3.5 shadow-none gap-2">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="size-4 rounded" />
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <Skeleton className="h-7 w-14" />
              <Skeleton className="h-3.5 w-20" />
            </div>
          </Card>
        ))}
      </div>

      {/* Aligned 5 / 7 Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:items-stretch">
        {/* Left: Top Performers Skeleton */}
        <div className="lg:col-span-5 flex flex-col">
          <Card className="shadow-none flex-1 flex flex-col">
            <CardHeader className="px-5 py-4 pb-3 flex flex-row items-center justify-between space-y-0">
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-48" />
              </div>
              <Skeleton className="h-7 w-12 rounded-md" />
            </CardHeader>
            <CardContent className="px-5 pb-5 pt-0 flex-1 divide-y divide-border/50">
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <Skeleton className="size-5 rounded-full shrink-0" />
                    <Skeleton className="size-8 rounded-full shrink-0" />
                    <div className="space-y-1.5 flex-1 max-w-48">
                      <Skeleton className="h-3.5 w-36" />
                      <Skeleton className="h-3 w-28" />
                    </div>
                  </div>
                  <Skeleton className="h-5 w-16 rounded-full shrink-0" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right: Recent Submissions + Languages Skeleton */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <Card className="py-0 shadow-none overflow-hidden flex-1 flex flex-col">
            <CardHeader className="px-5 py-4 border-b space-y-1.5">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-40" />
            </CardHeader>
            <CardContent className="p-0 flex-1">
              <div className="divide-y divide-border/50">
                <div className="grid grid-cols-4 gap-4 px-5 py-2.5 bg-muted/40">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-10 hidden sm:block" />
                  <Skeleton className="h-3 w-12 ml-auto" />
                </div>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="grid grid-cols-3 sm:grid-cols-4 items-center gap-4 px-5 py-3">
                    <div className="flex items-center gap-2">
                      <Skeleton className="size-6 rounded-full shrink-0" />
                      <Skeleton className="h-3.5 w-24" />
                    </div>
                    <Skeleton className="h-3.5 w-40" />
                    <Skeleton className="h-3.5 w-12 hidden sm:block" />
                    <Skeleton className="h-5 w-20 rounded-full ml-auto" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-none px-5 py-4 gap-3.5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-3.5 w-24" />
            </div>
            <div className="grid grid-cols-2 gap-x-5 gap-y-2.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-3 w-14" />
                  </div>
                  <Skeleton className="h-1.5 w-full rounded-full" />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

export function ProblemsTabSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <Skeleton className="h-9 w-full max-w-sm rounded-md" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-36 rounded-md" />
          <Skeleton className="h-9 w-28 rounded-md" />
        </div>
      </div>

      <Card className="py-0 shadow-none overflow-hidden">
        <CardContent className="p-0">
          <div className="divide-y divide-border/50">
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-4 px-5 py-3 bg-muted/40">
              <Skeleton className="h-3.5 w-8 mx-auto" />
              <Skeleton className="h-3.5 w-28 col-span-2" />
              <Skeleton className="h-3.5 w-16 hidden md:block" />
              <Skeleton className="h-3.5 w-16 hidden sm:block" />
              <Skeleton className="h-3.5 w-14 ml-auto" />
            </div>
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 items-center gap-4 px-5 py-3.5">
                <Skeleton className="h-3.5 w-8 mx-auto" />
                <Skeleton className="h-4 w-52 col-span-2" />
                <Skeleton className="h-5 w-16 rounded-full hidden md:block" />
                <div className="hidden sm:flex items-center gap-1.5">
                  <Skeleton className="h-5 w-14 rounded-full" />
                  <Skeleton className="h-5 w-14 rounded-full" />
                </div>
                <div className="flex items-center justify-end gap-1">
                  <Skeleton className="size-7 rounded-md" />
                  <Skeleton className="size-7 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
        <div className="flex items-center justify-between border-t px-5 py-3">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-8 w-52 rounded-md" />
        </div>
      </Card>
    </div>
  )
}

export function StudentsTabSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <Skeleton className="h-9 w-80 rounded-lg" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-full sm:w-56 rounded-md" />
          <Skeleton className="h-9 w-36 rounded-md" />
        </div>
      </div>

      <Card className="py-0 shadow-none overflow-hidden">
        <CardContent className="p-0">
          <div className="divide-y divide-border/50">
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-4 px-5 py-3 bg-muted/40">
              <Skeleton className="h-3.5 w-24 col-span-2" />
              <Skeleton className="h-3.5 w-12 mx-auto" />
              <Skeleton className="h-3.5 w-16 mx-auto hidden md:block" />
              <Skeleton className="h-3.5 w-14 mx-auto hidden sm:block" />
              <Skeleton className="h-3.5 w-16 ml-auto" />
            </div>
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 items-center gap-4 px-5 py-3.5">
                <div className="flex items-center gap-3 col-span-2">
                  <Skeleton className="size-8 rounded-full shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <Skeleton className="h-3.5 w-36" />
                    <Skeleton className="h-3 w-44" />
                  </div>
                </div>
                <Skeleton className="h-4 w-8 mx-auto" />
                <Skeleton className="h-3.5 w-20 mx-auto hidden md:block" />
                <Skeleton className="h-5 w-14 rounded-full mx-auto hidden sm:block" />
                <Skeleton className="h-3.5 w-16 ml-auto" />
              </div>
            ))}
          </div>
        </CardContent>
        <div className="flex items-center justify-between border-t px-5 py-3">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-8 w-52 rounded-md" />
        </div>
      </Card>
    </div>
  )
}

export function DailyChallengesTabSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:items-stretch">
      <div className="lg:col-span-8 flex flex-col">
        <Card className="py-0 shadow-none overflow-hidden flex-1 flex flex-col">
          <CardHeader className="px-5 py-4 border-b space-y-1.5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-48" />
          </CardHeader>
          <CardContent className="p-0 flex-1">
            <div className="divide-y divide-border/50">
              <div className="grid grid-cols-4 gap-4 px-5 py-2.5 bg-muted/40">
                <Skeleton className="h-3 w-14" />
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-3 w-16 mx-auto" />
                <Skeleton className="h-3 w-16 ml-auto" />
              </div>
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="grid grid-cols-4 items-center gap-4 px-5 py-3">
                  <Skeleton className="h-3.5 w-20" />
                  <Skeleton className="h-4 w-56" />
                  <Skeleton className="h-5 w-16 rounded-full mx-auto" />
                  <Skeleton className="h-3.5 w-10 ml-auto" />
                </div>
              ))}
            </div>
          </CardContent>
          <div className="flex items-center justify-between border-t px-5 py-3 mt-auto">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-8 w-44 rounded-md" />
          </div>
        </Card>
      </div>

      <div className="lg:col-span-4 flex flex-col gap-4">
        <Card className="shadow-none">
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <Skeleton className="size-7 rounded-md" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="size-7 rounded-md" />
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: 35 }).map((_, i) => (
                <Skeleton key={i} className="aspect-square rounded-md" />
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-none flex-1 flex flex-col">
          <CardHeader className="pb-3 space-y-1.5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-44" />
          </CardHeader>
          <CardContent className="pt-0 flex-1 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 flex-1">
                  <Skeleton className="size-5 rounded-full" />
                  <Skeleton className="size-7 rounded-full" />
                  <Skeleton className="h-3.5 w-32" />
                </div>
                <Skeleton className="h-5 w-12 rounded-full" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export function CreateImportTabSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3.5 w-64" />
        </div>
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-9 w-48 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-md" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:items-stretch">
        <div className="lg:col-span-6 flex flex-col gap-6">
          <Card className="shadow-none">
            <CardHeader className="pb-4 space-y-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-48" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-9 w-full rounded-md" />
              <div className="grid grid-cols-2 gap-3">
                <Skeleton className="h-9 w-full rounded-md" />
                <Skeleton className="h-9 w-full rounded-md" />
              </div>
              <Skeleton className="h-36 w-full rounded-md" />
            </CardContent>
          </Card>

          <Card className="shadow-none flex-1 flex flex-col">
            <CardHeader className="pb-4 space-y-1.5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-56" />
            </CardHeader>
            <CardContent className="space-y-3 flex-1">
              <Skeleton className="h-24 w-full rounded-lg" />
              <Skeleton className="h-24 w-full rounded-lg" />
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-6 flex flex-col">
          <Card className="shadow-none flex-1 flex flex-col">
            <CardHeader className="pb-3 space-y-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-56" />
            </CardHeader>
            <CardContent className="space-y-4 flex-1 flex flex-col">
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-8 w-56 rounded-lg" />
                <Skeleton className="h-8 w-36 rounded-lg" />
              </div>
              <Skeleton className="flex-1 min-h-[360px] w-full rounded-lg" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export type AdminTabKey = "overview" | "problems" | "students" | "daily" | "create"

export function AdminTabSkeleton({ tab }: { tab: AdminTabKey }) {
  switch (tab) {
    case "problems":
      return <ProblemsTabSkeleton />
    case "students":
      return <StudentsTabSkeleton />
    case "daily":
      return <DailyChallengesTabSkeleton />
    case "create":
      return <CreateImportTabSkeleton />
    case "overview":
    default:
      return <OverviewTabSkeleton />
  }
}

export function LogicLabAdminPageSkeleton({
  activeTab = "overview",
  className,
}: {
  activeTab?: AdminTabKey
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-6 px-4 py-6 md:px-8 md:py-8 w-full", className)}>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b pb-4">
        <div className="space-y-1.5">
          <Skeleton className="h-7 w-28" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-9 w-96 max-w-full rounded-lg" />
        </div>
      </div>

      <AdminTabSkeleton tab={activeTab} />
    </div>
  )
}
