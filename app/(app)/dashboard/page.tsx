import Link from "next/link";
import type { Metadata } from "next";
import { getDecisionsByUserId, getDecisionCountByUserId } from "@/lib/repositories/decisions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import type { RiskLevel, DecisionDomain } from "@/types";
import dynamic from "next/dynamic";
import { getCurrentUser } from "@/lib/auth";

const DashboardRiskChart = dynamic(
  () => import("@/components/dashboard-charts").then((m) => ({ default: m.DashboardRiskChart })),
  {
    loading: () => <div className="h-[180px] animate-pulse rounded-lg bg-muted" aria-hidden />,
    ssr: true,
  }
);
import {
  Plus,
  Gauge,
  ChevronRight,
  Sparkles,
  LayoutGrid,
  TrendingUp,
  Zap,
  GitCompare,
} from "lucide-react";
function riskBadgeClass(risk: string | undefined): string {
  if (risk === "low") return "bg-emerald-500/15 text-emerald-400 border-0";
  if (risk === "high") return "bg-red-500/15 text-red-400 border-0";
  return "bg-primary/15 text-primary border-0";
}

export const metadata: Metadata = {
  title: "Dashboard — Decidr decision workspace",
};

type DashboardPageProps = {
  searchParams?: Promise<{
    domain?: DecisionDomain | "all";
    sort?: "recent" | "confidence" | "risk";
  }>;
};

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const resolvedSearch = (await searchParams) ?? {};
  const activeDomain = (resolvedSearch.domain as DecisionDomain | "all") ?? "all";
  const sortBy = (resolvedSearch.sort as "recent" | "confidence" | "risk") ?? "recent";

  const { data: { user } } = await getCurrentUser();
  if (!user) return null;

  const [decisions, totalCount] = await Promise.all([
    getDecisionsByUserId(user.id, 12),
    getDecisionCountByUserId(user.id),
  ]);

  let filtered = decisions.slice();
  if (activeDomain !== "all") {
    filtered = filtered.filter((d) => d.domain === activeDomain);
  }

  filtered.sort((a, b) => {
    if (sortBy === "confidence") {
      const ca = a.result?.confidence ?? 0;
      const cb = b.result?.confidence ?? 0;
      return cb - ca;
    }
    if (sortBy === "risk") {
      const order: Record<RiskLevel, number> = { low: 1, medium: 2, high: 3 };
      const ra = order[(a.result?.riskLevel ?? "medium") as RiskLevel];
      const rb = order[(b.result?.riskLevel ?? "medium") as RiskLevel];
      return rb - ra;
    }
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
  });

  const recentDecisions = filtered.slice(0, 10);
  const avgConfidence =
    decisions.length > 0
      ? decisions.reduce((acc, d) => acc + (d.result?.confidence ?? 0), 0) / decisions.length
      : 0;
  const riskCounts: Record<RiskLevel, number> = { low: 0, medium: 0, high: 0 };
  decisions.forEach((d) => {
    const r = (d.result?.riskLevel ?? "medium") as RiskLevel;
    if (r in riskCounts) riskCounts[r]++;
  });
  const topPick = decisions[0]?.result?.ranking?.[0]?.optionName;

  return (
    <div className="space-y-6">
      {/* Header + CTA */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Dashboard
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {totalCount === 0
              ? "Create your first decision matrix to see confidence, risk, and recommendations over time."
              : "Track confidence, risk, and how your recommendations evolve across decisions."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <Button asChild className="gap-1.5 w-full shrink-0 sm:w-auto" size="sm">
            <Link href="/decisions/new">
              <Plus className="h-4 w-4" />
              New decision
            </Link>
          </Button>
          {totalCount > 0 && (
            <Button asChild variant="ghost" size="xs" className="gap-1 text-[11px] text-muted-foreground hover:text-foreground">
              <Link href="/compare">
                <GitCompare className="h-3.5 w-3.5" />
                Compare decisions
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Filters + stat tiles */}
      <section className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs min-w-0 overflow-x-auto pb-1 -mx-1 px-1 sm:overflow-visible sm:pb-0 sm:mx-0" style={{ WebkitOverflowScrolling: "touch" } as React.CSSProperties}>
            <span className="text-muted-foreground shrink-0">Filter</span>
            <div className="inline-flex items-center gap-1 rounded-full bg-muted/50 px-1 py-1 shrink-0">
              {[
                { label: "All", value: "all" },
                { label: "Engineering", value: "engineering" },
                { label: "Startup", value: "startup" },
                { label: "Hiring", value: "hiring" },
                { label: "General", value: "general" },
              ].map((d) => {
                const active = activeDomain === d.value;
                return (
                  <Button
                    key={d.value}
                    asChild
                    size="xs"
                    variant={active ? "default" : "ghost"}
                    className={`h-7 rounded-full px-3 text-[11px] ${
                      active ? "" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Link href={`/dashboard?domain=${d.value}&sort=${sortBy}`}>
                      {d.label}
                    </Link>
                  </Button>
                );
              })}
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-muted-foreground">Sort by</span>
            <div className="inline-flex items-center gap-1 rounded-full bg-muted/50 px-1 py-1">
              {[
                { label: "Most recent", value: "recent" },
                { label: "Confidence", value: "confidence" },
                { label: "Risk", value: "risk" },
              ].map((s) => {
                const active = sortBy === s.value;
                return (
                  <Button
                    key={s.value}
                    asChild
                    size="xs"
                    variant={active ? "default" : "ghost"}
                    className={`h-7 rounded-full px-3 text-[11px] ${
                      active ? "" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Link href={`/dashboard?domain=${activeDomain}&sort=${s.value}`}>
                      {s.label}
                    </Link>
                  </Button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Card className="border-border/60 overflow-hidden bg-card">
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground/90">
                  Total decisions
                </p>
                <p className="font-display mt-1 text-xl font-semibold tabular-nums text-foreground">
                  {totalCount}
                </p>
                {totalCount > 0 && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Each decision includes a full matrix, risk profile, and reasoning trace.
                  </p>
                )}
              </div>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                <LayoutGrid className="h-4 w-4" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/60 overflow-hidden bg-card">
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground/90">
                  Avg. confidence
                </p>
                <p className="font-display mt-1 text-xl font-semibold tabular-nums text-foreground">
                  {Math.round(avgConfidence * 100)}%
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Higher confidence means a clearer winner and more stable ranking.
                </p>
              </div>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                <Gauge className="h-4 w-4" />
              </div>
            </div>
          </CardContent>
        </Card>
        </div>
      </section>

      <div className="flex flex-col gap-5 sm:gap-6 lg:flex-row lg:gap-6">
        {/* Main: recent decisions */}
        <div className="min-w-0 flex-1 space-y-4">
          <div className="flex flex-col gap-0.5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-foreground">
                Recent decisions
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {recentDecisions.length === 0
                  ? "Once you run matrices, they’ll appear here with confidence, risk, and recommendations."
                  : "Click a card to view the full matrix, AI reasoning, and what-if scenarios."}
              </p>
            </div>
            {topPick && recentDecisions.length > 0 && (
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <TrendingUp className="h-3.5 w-3.5 text-primary" />
                Latest top pick: <span className="font-medium text-foreground">{topPick}</span>
              </p>
            )}
          </div>

          {recentDecisions.length === 0 ? (
            <Card className="border-border/60 border-dashed bg-surface/80">
              <CardContent className="flex flex-col items-center justify-center py-10 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h2 className="font-display text-base font-semibold text-foreground">
                  No decisions yet
                </h2>
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                  Create your first decision matrix to get weighted scores, AI reasoning, and a clear recommendation you can defend.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Button asChild size="sm" className="gap-1.5">
                    <Link href="/decisions/new">
                      <Plus className="h-4 w-4" />
                      New decision
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="outline" className="gap-1.5">
                    <Link href="/decisions/new?template=crm">
                      <Sparkles className="h-4 w-4" />
                      Start with CRM template
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {recentDecisions.map((d) => {
                const confidence = (d.result?.confidence ?? 0) * 100;
                const risk = (d.result?.riskLevel ?? "medium") as string;
                const recommended = d.result?.ranking?.[0]?.optionName;
                return (
                  <li key={d.id}>
                    <Link
                      href={`/decisions/${d.id}`}
                      className="group block rounded-lg border border-border/60 bg-card p-4 hover:border-border transition-colors min-w-0 touch-manipulation"
                    >
                      <div className="flex flex-col gap-2.5">
                        <p className="line-clamp-2 font-medium text-foreground group-hover:text-primary transition-colors">
                          {d.problem_statement}
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="secondary" className={riskBadgeClass(risk)}>
                            {risk}
                          </Badge>
                          <Badge variant="outline" className="border-border/60 text-xs font-normal capitalize text-muted-foreground">
                            {d.domain}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            Updated {formatDate(d.updated_at)}
                          </span>
                        </div>
                        {recommended && (
                          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Zap className="h-3.5 w-3.5 text-primary" />
                            <span className="truncate">Recommended: {recommended}</span>
                          </p>
                        )}
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <div className="flex-1 min-w-0">
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full rounded-full bg-primary transition-all"
                                style={{ width: `${confidence}%` }}
                              />
                            </div>
                            <span className="mt-1 block text-xs text-muted-foreground">
                              {Math.round(confidence)}% confidence
                            </span>
                          </div>
                          <span className="shrink-0 text-muted-foreground group-hover:text-primary transition-colors">
                            <ChevronRight className="h-5 w-5" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}

          {recentDecisions.length > 0 && (
            <div className="flex justify-center border-t border-border/50 pt-6">
              <Button variant="outline" size="sm" asChild className="gap-1.5">
                <Link href="/decisions/new">
                  <Plus className="h-4 w-4" />
                  New decision
                </Link>
              </Button>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="w-full shrink-0 space-y-4 sm:space-y-5 lg:w-72">
          <Card className="border-border/60">
            <CardHeader className="pb-2">
              <CardTitle className="font-display text-sm font-semibold">
                Risk distribution
              </CardTitle>
              <CardDescription>
                Low / medium / high across your decisions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DashboardRiskChart riskCounts={riskCounts} className="h-[180px]" />
            </CardContent>
          </Card>

          <Card className="border-border/60 bg-muted/20">
            <CardHeader className="pb-2">
              <CardTitle className="font-display text-sm font-semibold">
                Quick actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button asChild className="w-full justify-start gap-2" size="sm">
                <Link href="/decisions/new">
                  <Plus className="h-4 w-4" />
                  New decision
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start gap-2" size="sm">
                <Link href="/compare">
                  <GitCompare className="h-4 w-4" />
                  Compare decisions
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-border/60 border-primary/20 bg-primary/5">
            <CardHeader className="pb-2">
              <CardTitle className="font-display text-sm font-semibold text-foreground">
                Tip
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Use <strong className="text-foreground">Describe</strong> in New decision to paste your dilemma in plain English—we&apos;ll extract options and criteria for you.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
