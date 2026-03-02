"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { computeWeightedScoresClient, buildRankingClient } from "@/lib/scoring-client";
import type { Criterion } from "@/types";
import { RotateCcw, Sparkles } from "lucide-react";

interface OptionScoreRow {
  optionId: string;
  optionName: string;
  scores: Array<{ criterionId: string; criterionName: string; score: number }>;
}

interface WhatIfSectionProps {
  optionScores: OptionScoreRow[];
  criteriaUsed: Array<{ id: string; name: string; weight: number }>;
  originalRanking: Array<{ optionId: string; optionName: string; rank: number; weightedScore: number }>;
}

export function WhatIfSection({ optionScores, criteriaUsed, originalRanking }: WhatIfSectionProps) {
  const [weights, setWeights] = useState<Record<string, number>>(() =>
    Object.fromEntries(criteriaUsed.map((c) => [c.id, c.weight]))
  );
  const [open, setOpen] = useState(false);

  const criteria: Criterion[] = criteriaUsed.map((c) => ({
    id: c.id,
    name: c.name,
    weight: weights[c.id] ?? c.weight,
  }));

  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
  const normalizedCriteria: Criterion[] =
    totalWeight > 0
      ? criteria.map((c) => ({
          ...c,
          weight: Math.round(((weights[c.id] ?? 0) / totalWeight) * 100),
        }))
      : criteria;

  const { newScores, newRanking } = useMemo(() => {
    const scores = computeWeightedScoresClient(optionScores, normalizedCriteria);
    const ranking = buildRankingClient(scores);
    return { newScores: scores, newRanking: ranking };
  }, [optionScores, normalizedCriteria]);

  const updateWeight = (id: string, value: number) => {
    setWeights((w) => ({ ...w, [id]: value }));
  };

  const resetWeights = () => {
    setWeights(Object.fromEntries(criteriaUsed.map((c) => [c.id, c.weight])));
  };

  const topChangedFromOriginal = newRanking[0]?.optionName !== originalRanking[0]?.optionName;

  return (
    <Card className="border-border/60 overflow-hidden">
      <CardHeader>
        <button
          type="button"
          className="text-left w-full rounded-lg hover:bg-muted/50 -m-2 p-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          <CardTitle className="font-display text-base flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            What-if simulation
          </CardTitle>
          <CardDescription>
            {open
              ? "Adjust criterion weights and see how the ranking changes—no AI call."
              : "Adjust weights to see how the ranking would change"}
          </CardDescription>
        </button>
      </CardHeader>
      {open && (
        <CardContent className="pt-0 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                Total: {totalWeight.toFixed(0)}%
              </span>
              <Button variant="ghost" size="sm" onClick={resetWeights} className="gap-1.5 text-muted-foreground">
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            </div>
            {criteriaUsed.map((c) => (
              <div key={c.id} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <label className="font-medium text-foreground">{c.name}</label>
                  <span className="tabular-nums text-muted-foreground">{weights[c.id] ?? c.weight}%</span>
                </div>
                <Slider
                  value={[weights[c.id] ?? c.weight]}
                  onValueChange={([v]) => updateWeight(c.id, v)}
                  min={0}
                  max={100}
                  step={5}
                />
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-border/50 overflow-x-auto -mx-1 px-1" style={{ WebkitOverflowScrolling: "touch" } as React.CSSProperties}>
            <table className="w-full min-w-[240px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left py-2 px-3 font-medium text-muted-foreground">Rank</th>
                  <th className="text-left py-2 px-3 font-medium text-muted-foreground">Option</th>
                  <th className="text-right py-2 px-3 font-medium text-muted-foreground">Weighted score</th>
                </tr>
              </thead>
              <tbody>
                {newRanking.map((r) => (
                  <tr key={r.optionId} className="border-b border-border/30 last:border-0">
                    <td className="py-2 px-3">{r.rank}</td>
                    <td className="py-2 px-3 font-medium max-w-[140px] sm:max-w-none">
                      <span className="block truncate" title={r.optionName}>{r.optionName}</span>
                    </td>
                    <td className="text-right py-2 px-3 font-mono tabular-nums">{r.weightedScore.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {topChangedFromOriginal && (
            <p className="text-sm text-primary font-medium">
              Top pick changed: {originalRanking[0]?.optionName} → {newRanking[0]?.optionName}
            </p>
          )}
        </CardContent>
      )}
    </Card>
  );
}
