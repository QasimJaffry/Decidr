"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  LabelList,
} from "recharts";
import type { DecisionRecord } from "@/types";
import { GitCompare, ArrowRight } from "lucide-react";

const DECISION_A_COLOR = "hsl(var(--primary))";
const DECISION_B_COLOR = "hsl(173 58% 48%)";

function CompareTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) {
  if (!active || !payload?.length || !label) return null;
  const a = payload.find((p) => p.name === "Decision A");
  const b = payload.find((p) => p.name === "Decision B");
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-sm shadow-lg min-w-[160px]">
      <p className="font-medium text-foreground mb-1.5">{label}</p>
      <div className="space-y-1 text-muted-foreground">
        {a != null && <p>A: <span className="font-mono text-foreground">{a.value.toFixed(1)}</span></p>}
        {b != null && <p>B: <span className="font-mono text-foreground">{b.value.toFixed(1)}</span></p>}
      </div>
    </div>
  );
}

function DecisionSummaryCard({
  decision,
  label,
  accentColor,
}: {
  decision: DecisionRecord;
  label: string;
  accentColor: string;
}) {
  const conf = Math.round((decision.result?.confidence ?? 0) * 100);
  const risk = String(decision.result?.riskLevel ?? "—");
  const ranking = decision.result?.ranking ?? [];
  const maxScore = Math.max(...ranking.map((r) => r.weightedScore), 1);

  return (
    <Card className="border-border/60 overflow-hidden" style={{ borderLeftWidth: 3, borderLeftColor: accentColor }}>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
          <Badge variant="secondary" className="text-[10px] font-medium">
            {risk}
          </Badge>
        </div>
        <CardTitle className="font-display text-base leading-snug">
          {decision.problem_statement.length > 72
            ? decision.problem_statement.slice(0, 72) + "…"
            : decision.problem_statement}
        </CardTitle>
        <div className="text-sm text-muted-foreground flex items-center gap-2">
          <span>Confidence</span>
          <Progress value={conf} className="h-1.5 w-20" />
          <span className="font-mono text-xs tabular-nums">{conf}%</span>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <ul className="space-y-2.5">
          {ranking.map((r) => (
            <li key={r.optionId} className="flex items-center gap-2">
              <span className="text-muted-foreground font-mono text-xs w-5">#{r.rank}</span>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between gap-2 text-sm">
                  <span className="truncate font-medium text-foreground">{r.optionName}</span>
                  <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                    {r.weightedScore.toFixed(1)}
                  </span>
                </div>
                <Progress
                  value={(r.weightedScore / maxScore) * 100}
                  className="h-1.5 mt-0.5"
                />
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export default function ComparePage() {
  const [decisions, setDecisions] = useState<DecisionRecord[]>([]);
  const [leftId, setLeftId] = useState<string>("");
  const [rightId, setRightId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/decisions")
      .then((r) => r.json())
      .then((data) => {
        const arr = Array.isArray(data) ? data : [];
        setDecisions(arr);
        if (arr.length >= 2 && !leftId && !rightId) {
          setLeftId(arr[0].id);
          setRightId(arr[1].id);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const left = decisions.find((d) => d.id === leftId);
  const right = decisions.find((d) => d.id === rightId);

  const deltaData: { name: string; left: number; right: number; delta: number }[] = [];
  if (left?.result?.ranking && right?.result?.ranking) {
    const optionNames = new Set([
      ...left.result.ranking.map((r) => r.optionName),
      ...right.result.ranking.map((r) => r.optionName),
    ]);
    optionNames.forEach((name) => {
      const l = left.result!.ranking!.find((r) => r.optionName === name)?.weightedScore ?? 0;
      const r = right.result!.ranking!.find((r) => r.optionName === name)?.weightedScore ?? 0;
      deltaData.push({ name, left: l, right: r, delta: Math.round((r - l) * 10) / 10 });
    });
  }

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-widest text-primary/90">
          Compare
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Side-by-side decisions
        </h1>
        <p className="text-muted-foreground">
          Select two decisions to compare option scores and see how they differ.
        </p>
      </header>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-12 w-full rounded-lg" />
          <Skeleton className="h-12 w-full rounded-lg" />
          <Card className="border-border/60 md:col-span-2">
            <CardHeader>
              <Skeleton className="h-5 w-32 rounded" />
              <Skeleton className="h-4 w-48 rounded" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[240px] w-full rounded-lg" />
            </CardContent>
          </Card>
          <Card className="border-border/60">
            <CardHeader>
              <Skeleton className="h-5 w-24 rounded" />
              <Skeleton className="h-4 w-36 rounded" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[240px] w-full rounded-lg" />
            </CardContent>
          </Card>
        </div>
      ) : decisions.length < 2 ? (
        <Card className="border-border/60 border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-5">
              <GitCompare className="h-8 w-8" />
            </div>
            <h2 className="font-display text-lg font-semibold text-foreground">
              Need 2 decisions to compare
            </h2>
            <p className="mt-2 text-muted-foreground max-w-sm text-sm">
              Create at least two decisions, then return here to compare option scores side by side.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button asChild className="gap-2">
                <Link href="/decisions/new">New decision</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard">Back to dashboard</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <section className="grid gap-3 sm:gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Decision A</label>
              <Select value={leftId} onValueChange={setLeftId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select decision" />
                </SelectTrigger>
                <SelectContent>
                  {decisions.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.problem_statement.slice(0, 50)}
                      {d.problem_statement.length > 50 ? "…" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Decision B</label>
              <Select value={rightId} onValueChange={setRightId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select decision" />
                </SelectTrigger>
                <SelectContent>
                  {decisions.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.problem_statement.slice(0, 50)}
                      {d.problem_statement.length > 50 ? "…" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </section>

          {left && right && (
            <>
              <section className="grid gap-4 sm:gap-6 lg:grid-cols-2">
                <DecisionSummaryCard decision={left} label="A" accentColor={DECISION_A_COLOR} />
                <DecisionSummaryCard decision={right} label="B" accentColor={DECISION_B_COLOR} />
              </section>

              {deltaData.length > 0 && (
                <Card className="border-border/60 overflow-hidden">
                  <CardHeader>
                    <CardTitle className="font-display text-base flex items-center gap-2">
                      <span style={{ color: DECISION_A_COLOR }}>A</span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      <span style={{ color: DECISION_B_COLOR }}>B</span>
                      <span className="text-muted-foreground font-normal text-sm ml-1">— option scores</span>
                    </CardTitle>
                    <CardDescription>
                      Compare weighted scores for each option across the two decisions.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[280px] min-h-[200px] sm:h-[320px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={deltaData}
                          layout="vertical"
                          margin={{ left: 8, right: 40, top: 8, bottom: 8 }}
                        >
                          <XAxis
                            type="number"
                            domain={[0, 100]}
                            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                            tickLine={{ stroke: "hsl(var(--border) / 0.5)" }}
                            axisLine={false}
                          />
                          <YAxis
                            type="category"
                            dataKey="name"
                            width={100}
                            tick={{ fill: "hsl(var(--foreground))", fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                          />
                          <Tooltip content={<CompareTooltip />} cursor={{ fill: "hsl(var(--muted) / 0.2)" }} />
                          <Legend
                            wrapperStyle={{ fontSize: 12 }}
                            formatter={(value) => (
                              <span className="text-foreground">{value}</span>
                            )}
                          />
                          <Bar
                            dataKey="left"
                            name="Decision A"
                            fill={DECISION_A_COLOR}
                            radius={[0, 4, 4, 0]}
                            barSize={20}
                            maxBarSize={28}
                          >
                            <LabelList
                              dataKey="left"
                              position="right"
                              fill="hsl(var(--muted-foreground))"
                              fontSize={11}
                              formatter={(v: number) => v.toFixed(1)}
                            />
                          </Bar>
                          <Bar
                            dataKey="right"
                            name="Decision B"
                            fill={DECISION_B_COLOR}
                            radius={[0, 4, 4, 0]}
                            barSize={20}
                            maxBarSize={28}
                          >
                            <LabelList
                              dataKey="right"
                              position="right"
                              fill="hsl(var(--muted-foreground))"
                              fontSize={11}
                              formatter={(v: number) => v.toFixed(1)}
                            />
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
