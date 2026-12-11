// app/(dashboard)/(licensed)/logiclab/page.tsx

import { getUserProfile } from "@/lib/supabase/profile"
import { Permissions } from "@/lib/permissions"
import { redirect } from "next/navigation"
import { LogicLabDashboardClient } from "./_components/LogicLabDashboardClient"

export const metadata = {
  title: "LogicLab",
  description: "Solve coding challenges, practice algorithms, and sharpen your programming skills.",
}

export default async function LogicLabPage() {
  const profile = await getUserProfile()
  if (!profile) redirect("/auth/login")

  if (Permissions.canAccessLogicLabAdmin(profile.account_type)) {
    redirect("/logiclab/admin")
  }

  if (profile.account_type !== "institute_candidate") {
    redirect("/home")
  }

  return (
    <LogicLabDashboardClient
      userId={profile.id}
      isAdmin={false}
    />
  )
}
