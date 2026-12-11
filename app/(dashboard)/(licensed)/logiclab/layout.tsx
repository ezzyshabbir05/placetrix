import { getUserProfile } from "@/lib/supabase/profile"
import { redirect } from "next/navigation"

export default async function LogicLabLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const profile = await getUserProfile()
  if (!profile) redirect("/auth/login")

  // Block institute primary from LogicLab; TPO, staff, candidate, and admin can access
  if (profile.account_type === "institute_primary") {
    redirect("/home")
  }

  return <>{children}</>
}
