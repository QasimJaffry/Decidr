import { notFound } from "next/navigation";
import Link from "next/link";
import { getDecisionByShareToken } from "@/lib/repositories/decisions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export default async function PublicDecisionPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const decision = await getDecisionByShareToken(token);
  if (!decision) notFound();

  const result = decision.result;
  const ranking = result?.ranking ?? [];
  const optionScores = result?.optionScores ?? [];
  const criteriaUsed = result?.criteriaUsed ?? [];
  const riskColor =
    result?.riskLevel === "low"
      ? "bg-emerald-500/15 text-emerald-400"
      : result?.riskLevel === "high"
        ? "bg-red-500/15 text-red-400"
        : "bg-primary/15 text-primary";

  return (
    <div className="min-h-screen bg-background">
      <div className="fixed inset-0 bg-hero hero-gradient pointer-events-none z-0" aria-hidden />
      <div className="relative z-10 mx-auto max-w-2xl space-y-6 sm:space-y-8 px-3 py-10 sm:px-4 sm:py-12 md:py-16">
        <div className="hidden print:flex items-center justify-between border-b border-border/40 pb-3 mb-4 text-xs text-muted-foreground">
          <span className="font-display text-sm text-foreground">
            Decidr — Auditable decision workspace
          </span>
          <span>
            Exported {formatDate(new Date().toISOString())}
          </span>
        </div>
        <p className="text-center text-xs font-medium uppercase tracking-widest text-muted-foreground">
          Decidr — Shared decision (read-only)
        </p>

        <Card className="border-border/60 shadow-xl shadow-black/10">
          <CardHeader className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="font-display text-xl font-semibold">
                {decision.problem_statement}
              </CardTitle>
              <Badge variant="secondary" className={riskColor}>
                {(result?.riskLevel ?? "—").toUpperCase()}
              </Badge>
            </div>
            <CardDescription>
              Created {formatDate(decision.created_at)} · Updated {formatDate(decision.updated_at)} · {decision.domain} · Confidence:{" "}
              {Math.round((result?.confidence ?? 0) * 100)}%
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="font-display text-base">Ranking</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto rounded-lg border border-border/50">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Rank</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Option</th>
                    <th className="text-right py-3 px-4 font-medium text-muted-foreground">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {ranking.map((r) => (
                    <tr key={r.optionId} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                      <td className="py-3 px-4">{r.rank}</td>
                      <td className="py-3 px-4 font-medium">{r.optionName}</td>
                      <td className="text-right py-3 px-4 font-mono tabular-nums">{r.weightedScore.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="font-display text-base">Weighted matrix</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto rounded-lg border border-border/50">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Option</th>
                    {criteriaUsed.map((c) => (
                      <th key={c.id} className="text-right py-3 px-4 font-medium text-muted-foreground">
                        {c.name}
                      </th>
                    ))}
                    <th className="text-right py-3 px-4 font-medium text-muted-foreground">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {optionScores.map((o) => (
                    <tr key={o.optionId} className="border-b border-border/50 last:border-0">
                      <td className="py-3 px-4 font-medium">{o.optionName}</td>
                      {criteriaUsed.map((c) => {
                        const s = o.scores.find((x) => x.criterionId === c.id);
                        return (
                          <td key={c.id} className="text-right py-3 px-4 tabular-nums">
                            {s?.score ?? "—"}
                          </td>
                        );
                      })}
                      <td className="text-right py-3 px-4 font-mono tabular-nums">{o.weightedTotal.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col items-center gap-4 pt-4">
          <Button asChild variant="outline" size="lg" className="gap-2">
            <Link href="/">Create your own decision →</Link>
          </Button>
          <p className="text-xs text-muted-foreground">
            Powered by <span className="font-display font-semibold text-foreground/80">Decidr</span>
          </p>
        </div>
      </div>
    </div>
  );
}
