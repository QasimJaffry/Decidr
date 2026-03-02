import Link from "next/link";
import { getDecisionsByUserId, getDecisionCountByUserId } from "@/lib/repositories/decisions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import type { RiskLevel } from "@/types";
import dynamic from "next/dynamic";
import { getCurrentUser } from "@/lib/demo";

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

export default async function DashboardPage() {
  const { data: { user } } = await getCurrentUser();
  if (!user) return null;

  const [decisions, totalCount] = await Promise.all([
    getDecisionsByUserId(user.id, 12),
    getDecisionCountByUserId(user.id),
  ]);

  const recentDecisions = decisions.slice(0, 10);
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
    <div className="space-y-8">
      {/* Header + CTA */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-primary/90">
            Dashboard
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Decision intelligence
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {totalCount === 0
              ? "Create your first decision to get started."
              : "Overview of your decisions, confidence, and usage."}
          </p>
        </div>
        <Button asChild className="gap-2 w-full shrink-0 sm:w-auto" size="lg">
          <Link href="/decisions/new">
            <Plus className="h-4 w-4" />
            New decision
          </Link>
        </Button>
      </div>

      {/* Stat tiles */}
      <section className="grid grid-cols-2 gap-4">
        <Card className="border-border/60 overflow-hidden transition-all hover:border-border/80">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Total decisions
                </p>
                <p className="font-display mt-1.5 text-2xl font-bold tabular-nums text-foreground sm:text-3xl">
                  {totalCount}
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <LayoutGrid className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/60 overflow-hidden transition-all hover:border-border/80">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Avg. confidence
                </p>
                <p className="font-display mt-1.5 text-2xl font-bold tabular-nums text-foreground sm:text-3xl">
                  {Math.round(avgConfidence * 100)}%
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Gauge className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <div className="flex flex-col gap-6 sm:gap-8 lg:flex-row lg:gap-10">
        {/* Main: recent decisions */}
        <div className="min-w-0 flex-1 space-y-6">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-foreground">
                Recent decisions
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {recentDecisions.length === 0
                  ? "Your decision analyses will appear here."
                  : "Click a card to view the full matrix and AI reasoning."}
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
            <Card className="border-border/60 border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Sparkles className="h-8 w-8" />
                </div>
                <h2 className="font-display text-lg font-semibold text-foreground">
                  No decisions yet
                </h2>
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                  Create your first decision to get weighted matrices, AI reasoning, and a clear recommendation.
                </p>
                <Button asChild size="lg" className="mt-6 gap-2">
                  <Link href="/decisions/new">
                    <Plus className="h-4 w-4" />
                    New decision
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <ul className="grid gap-3 sm:gap-4 sm:grid-cols-2">
              {recentDecisions.map((d) => {
                const confidence = (d.result?.confidence ?? 0) * 100;
                const risk = (d.result?.riskLevel ?? "medium") as string;
                const recommended = d.result?.ranking?.[0]?.optionName;
                return (
                  <li key={d.id}>
                    <Link
                      href={`/decisions/${d.id}`}
                      className="group block rounded-xl border border-border/60 bg-card p-5 transition-all hover:border-border hover:shadow-lg hover:shadow-black/5"
                    >
                      <div className="flex flex-col gap-3">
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
                            {formatDate(d.created_at)}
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
                            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full rounded-full bg-primary transition-all"
                                style={{ width: `${confidence}%` }}
                              />
                            </div>
                            <span className="mt-1.5 block text-xs text-muted-foreground">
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
        <aside className="w-full shrink-0 space-y-4 sm:space-y-6 lg:w-80">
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
