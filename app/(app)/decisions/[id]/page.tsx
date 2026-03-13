import { notFound } from "next/navigation";
import Link from "next/link";
import { getDecisionById } from "@/lib/repositories/decisions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import dynamic from "next/dynamic";
import { ShareDecisionButton } from "@/components/share-decision-button";
import { ExportPdfButton } from "@/components/export-pdf-button";
import { WhatIfSection } from "@/components/what-if-section";

const DecisionResultsView = dynamic(() => import("./results-view").then((m) => ({ default: m.DecisionResultsView })), {
  loading: () => (
    <div className="space-y-6">
      <div className="h-[320px] animate-pulse rounded-xl bg-muted" />
      <div className="h-[360px] animate-pulse rounded-xl bg-muted" />
    </div>
  ),
  ssr: true,
});
import { DeleteDecisionButton } from "@/components/delete-decision-button";
import { getCurrentUser } from "@/lib/auth";

export default async function DecisionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [{ data: { user } }, decision] = await Promise.all([
    getCurrentUser(),
    getDecisionById(id),
  ]);
  if (!decision) notFound();

  const result = decision.result;
  const ranking = result?.ranking ?? [];
  const optionScores = result?.optionScores ?? [];
  const criteriaUsed = result?.criteriaUsed ?? [];

  const barData = optionScores.map((o) => ({
    name: o.optionName,
    score: o.weightedTotal,
    fullMark: 100,
  }));

  const radarData = criteriaUsed.map((c) => {
    const point: Record<string, string | number> = { criterion: c.name, fullMark: 100 };
    optionScores.forEach((o) => {
      const s = o.scores.find((s) => s.criterionId === c.id);
      point[o.optionName] = s?.score ?? 0;
    });
    return point;
  });

  const riskColor =
    result?.riskLevel === "low"
      ? "bg-emerald-500/15 text-emerald-400"
      : result?.riskLevel === "high"
        ? "bg-red-500/15 text-red-400"
        : "bg-primary/15 text-primary";

  return (
    <div className="space-y-5">
      <div className="hidden print:flex items-center justify-between border-b border-border/40 pb-3 mb-4 text-xs text-muted-foreground">
        <span className="font-display text-sm text-foreground">
          Decidr — Auditable decision workspace
        </span>
        <span>
          Exported {formatDate(new Date().toISOString())}
        </span>
      </div>
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1 min-w-0">
          <h1 className="font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl break-words">
            {decision.problem_statement}
          </h1>
          <p className="text-xs text-muted-foreground">
            Created {formatDate(decision.created_at)} · Updated {formatDate(decision.updated_at)} ·{" "}
            <span className="capitalize">{decision.domain}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 sm:gap-2 no-print shrink-0">
          <ShareDecisionButton decisionId={decision.id} />
          <ExportPdfButton />
          <Button variant="outline" size="sm" asChild className="gap-1.5">
            <Link href="/dashboard">Dashboard</Link>
          </Button>
          <Button variant="outline" size="sm" asChild className="gap-1.5">
            <Link href="/compare">Compare</Link>
          </Button>
          <DeleteDecisionButton
            decisionId={decision.id}
            problemStatement={decision.problem_statement}
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          />
        </div>
      </header>

      {ranking[0] && (
        <Card className="border-border/60 bg-surface/80">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-sm font-semibold">
              Current recommendation
            </CardTitle>
            <CardDescription className="text-xs">
              Based on your criteria, weights, and risk tolerance.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                Top option
              </p>
              <p className="mt-1 text-lg font-semibold text-foreground">
                {ranking[0].optionName}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Weighted score {ranking[0].weightedScore.toFixed(1)} / 100
              </p>
            </div>
            <div className="flex flex-col gap-1 text-xs text-muted-foreground sm:items-end">
              <span>
                Confidence:{" "}
                <span className="font-mono text-foreground">
                  {Math.round((result?.confidence ?? 0) * 100)}%
                </span>
              </span>
              <span>
                Risk level:{" "}
                <Badge variant="secondary" className={riskColor}>
                  {(result?.riskLevel ?? "—").toUpperCase()}
                </Badge>
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      <section className="grid gap-4 md:grid-cols-2">
        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="font-display text-base">Confidence</CardTitle>
            <CardDescription>How sure the model is about this ranking. Higher = clearer winner.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${(result?.confidence ?? 0) * 100}%` }}
                />
              </div>
              <span className="font-display text-2xl font-semibold tabular-nums">
                {Math.round((result?.confidence ?? 0) * 100)}%
              </span>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="font-display text-base">Risk level</CardTitle>
            <CardDescription>Based on score spread and your risk tolerance.</CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant="secondary" className={riskColor}>
              {(result?.riskLevel ?? "—").toUpperCase()}
            </Badge>
          </CardContent>
        </Card>
        {typeof result?.maturityScore === "number" && (
          <Card className="border-border/60 md:col-span-2">
            <CardHeader>
              <CardTitle className="font-display text-base">Maturity score</CardTitle>
              <CardDescription>Decision setup quality (0–100)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${result.maturityScore}%` }}
                  />
                </div>
                <span className="font-display text-2xl font-semibold tabular-nums">{result.maturityScore}</span>
              </div>
            </CardContent>
          </Card>
        )}
      </section>

      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="font-display text-base">Ranking</CardTitle>
          <CardDescription>Options by weighted score</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border border-border/50 -mx-1 px-1" style={{ WebkitOverflowScrolling: "touch" } as React.CSSProperties}>
            <table className="w-full min-w-[260px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left py-2.5 px-3 sm:py-3 sm:px-4 font-medium text-muted-foreground">Rank</th>
                  <th className="text-left py-2.5 px-3 sm:py-3 sm:px-4 font-medium text-muted-foreground">Option</th>
                  <th className="text-right py-2.5 px-3 sm:py-3 sm:px-4 font-medium text-muted-foreground">Score</th>
                </tr>
              </thead>
              <tbody>
                {ranking.map((r) => (
                  <tr key={r.optionId} className="border-b border-border/50 last:border-0 transition-colors hover:bg-muted/30">
                    <td className="py-2.5 px-3 sm:py-3 sm:px-4">{r.rank}</td>
                    <td className="py-2.5 px-3 sm:py-3 sm:px-4 font-medium max-w-[180px] sm:max-w-none">
                      <span className="block truncate" title={r.optionName}>{r.optionName}</span>
                    </td>
                    <td className="text-right py-2.5 px-3 sm:py-3 sm:px-4 font-mono tabular-nums">{r.weightedScore.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <DecisionResultsView
        optionScores={optionScores}
        criteriaUsed={criteriaUsed}
        barData={barData}
        radarData={radarData}
        reasoningTrace={result?.reasoningTrace ?? []}
      />

      <WhatIfSection
        optionScores={optionScores}
        criteriaUsed={criteriaUsed}
        originalRanking={ranking}
      />

      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="font-display text-base">Weighted matrix</CardTitle>
          <CardDescription>Score per criterion (0–100)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border border-border/50 -mx-1 px-1" style={{ WebkitOverflowScrolling: "touch" } as React.CSSProperties}>
            <table className="w-full min-w-[280px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left py-2.5 px-3 sm:py-3 sm:px-4 font-medium text-muted-foreground min-w-[100px]">Option</th>
                  {criteriaUsed.map((c) => (
                    <th key={c.id} className="text-right py-2.5 px-2 sm:py-3 sm:px-4 font-medium text-muted-foreground min-w-[56px]">
                      <span className="block truncate" title={`${c.name} (${c.weight}%)`}>{c.name} ({c.weight}%)</span>
                    </th>
                  ))}
                  <th className="text-right py-2.5 px-3 sm:py-3 sm:px-4 font-medium text-muted-foreground">Total</th>
                </tr>
              </thead>
              <tbody>
                {optionScores.map((o) => (
                  <tr key={o.optionId} className="border-b border-border/50 last:border-0 transition-colors hover:bg-muted/30">
                    <td className="py-2.5 px-3 sm:py-3 sm:px-4 font-medium max-w-[140px] sm:max-w-none">
                      <span className="block truncate" title={o.optionName}>{o.optionName}</span>
                    </td>
                    {criteriaUsed.map((c) => {
                      const s = o.scores.find((x) => x.criterionId === c.id);
                      return (
                        <td
                          key={c.id}
                          className="text-right py-2.5 px-2 sm:py-3 sm:px-4 cursor-help tabular-nums"
                          title={s?.reasoning ? `Why: ${s.reasoning}` : undefined}
                        >
                          {s?.score ?? "—"}
                        </td>
                      );
                    })}
                    <td className="text-right py-2.5 px-3 sm:py-3 sm:px-4 font-mono tabular-nums">{o.weightedTotal.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
