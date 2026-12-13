import { createClient as createServerClient } from "@/lib/supabase/server";
import { getUserProfile } from "@/lib/supabase/profile";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import {
  COMPANY_CATALOG,
  isCompanyTag,
  isProblemAskedAtCompany,
  sortCompanyProblems,
} from "../../_constants/companies";
import {
  ArrowLeft,
  CheckCircle2,
  Play,
} from "lucide-react";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import {
  CuratedProblemListClient,
  type CuratedProblemItem,
} from "../../_components/CuratedProblemListClient";

interface CompanyProblemRow {
  id: string;
  number: number | null;
  title: string;
  difficulty: string;
  tags?: string[] | null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const company = COMPANY_CATALOG.find((c) => c.id === companyId || c.slug === companyId);
  return {
    title: company ? `${company.name} Interview Questions — LogicLab` : "Company Practice — LogicLab",
    description: company ? `Practice coding interview questions asked at ${company.name}` : "Company questions",
  };
}

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const company = COMPANY_CATALOG.find((c) => c.id === companyId || c.slug === companyId);
  if (!company) notFound();

  const profile = await getUserProfile();
  if (!profile) redirect("/auth/login");

  if (profile.account_type !== "institute_candidate" && profile.account_type !== "admin") {
    redirect("/home");
  }

  const supabase = (await createServerClient()) as any;

  // 1. Fetch all problems and user's solved/attempted records
  const [{ data: allProblems }, { data: userSolvedData }, { data: subData }, { data: dailySubData }] =
    await Promise.all([
      supabase
        .from("logiclab_problems")
        .select("id, number, title, difficulty, tags")
        .order("number", { ascending: true }),
      supabase
        .from("logiclab_user_solved_problems")
        .select("problem_id")
        .eq("user_id", profile.id),
      supabase
        .from("logiclab_problem_submissions")
        .select("problem_id")
        .eq("user_id", profile.id),
      supabase
        .from("logiclab_daily_challenge_submissions")
        .select("problem_id")
        .eq("user_id", profile.id),
    ]);

  const solvedIdSet = new Set<string>((userSolvedData || []).map((r: any) => r.problem_id));
  const attemptedIdSet = new Set<string>();
  for (const r of [...(subData || []), ...(dailySubData || [])]) {
    if (r?.problem_id && !solvedIdSet.has(r.problem_id)) {
      attemptedIdSet.add(r.problem_id);
    }
  }

  // Filter and sort problems consistently for this company
  const typedProblems = ((allProblems || []) as CompanyProblemRow[]).filter((p) =>
    isProblemAskedAtCompany(
      { number: p.number, title: p.title, tags: p.tags || undefined },
      company.id
    )
  );
  const companyProblems = sortCompanyProblems(company.id, typedProblems);

  const total = companyProblems.length;
  const easyCount = companyProblems.filter((p) => p.difficulty === "Easy").length;
  const mediumCount = companyProblems.filter((p) => p.difficulty === "Medium").length;
  const hardCount = companyProblems.filter((p) => p.difficulty === "Hard").length;
  const solvedCount = companyProblems.filter((p) => solvedIdSet.has(p.id)).length;
  const progressPct = total > 0 ? Math.round((solvedCount / total) * 100) : 0;

  // Find next unsolved problem
  const nextUnsolvedProblem = companyProblems.find((p) => !solvedIdSet.has(p.id));

  return (
    <div className="flex flex-col gap-6 px-4 py-6 md:px-8 md:py-8 w-full">
      {/* Back link & breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Link
          href="/logiclab/companies"
          className="inline-flex items-center gap-1 hover:text-foreground transition-colors font-medium"
        >
          <ArrowLeft className="size-3.5" />
          <span>Company Sets</span>
        </Link>
        <span>/</span>
        <span className="text-foreground font-semibold truncate">{company.name}</span>
      </div>

      {/* Company Hero Card */}
      <Card className="p-6 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-muted text-muted-foreground">
                {company.category}
              </span>
              <span className="text-[11px] text-muted-foreground font-mono">
                {total} Problems • {easyCount}E / {mediumCount}M / {hardCount}H
              </span>
              <span className="text-[11px] text-muted-foreground font-mono">
                • ~{company.defaultFrequency}x Avg Recurrence
              </span>
            </div>

            <CardTitle className="text-2xl sm:text-3xl font-bold font-cirka tracking-tight text-foreground">
              {company.name} Interview Questions
            </CardTitle>

            <CardDescription className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Curated coding problems frequently asked in technical phone screens and on-site loops at {company.name}.
            </CardDescription>
          </div>

          {/* Progress Card & Action */}
          <Card className="flex flex-col justify-between gap-4 p-4 bg-muted/30 border-border/60 min-w-60 shrink-0 shadow-none">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-muted-foreground">Solved</span>
                <span className="font-semibold text-foreground">
                  {solvedCount}/{total} ({progressPct}%)
                </span>
              </div>
              <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-foreground/85 rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {nextUnsolvedProblem ? (
              <Link
                href={`/logiclab/problems/${nextUnsolvedProblem.id}?company=${company.id}`}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-foreground text-background text-xs font-semibold hover:bg-foreground/90 transition-colors shadow-2xs select-none"
              >
                <Play className="size-3.5 fill-current" />
                <span>{solvedCount > 0 ? "Resume Next Question" : "Start First Question"}</span>
              </Link>
            ) : total > 0 ? (
              <div className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold select-none">
                <CheckCircle2 className="size-4" />
                <span>All {company.name} Questions Solved!</span>
              </div>
            ) : null}
          </Card>
        </div>
      </Card>

      {/* Problem List Header */}
      <div className="flex items-center justify-between pt-2">
        <h2 className="text-sm font-semibold tracking-tight text-foreground">
          Questions Ranked by Interview Frequency
        </h2>
      </div>

      {/* Filterable Structured Problem List */}
      <CuratedProblemListClient
        mode="company"
        contextId={company.id}
        problems={companyProblems.map((problem): CuratedProblemItem => {
          const isSolved = solvedIdSet.has(problem.id);
          const isAttempted = attemptedIdSet.has(problem.id);
          const topicTags = (problem.tags || [])
            .map((t: string) => t.trim())
            .filter((t: string) => t.length > 0 && !isCompanyTag(t));

          return {
            id: problem.id,
            number: problem.number ?? null,
            title: problem.title,
            difficulty: problem.difficulty || "Medium",
            status: isSolved ? "solved" : isAttempted ? "attempted" : "unsolved",
            primaryTopic: topicTags[0] || null,
            topicTags,
            frequency: problem.frequency,
          };
        })}
      />
    </div>
  );
}
