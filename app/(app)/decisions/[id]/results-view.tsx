"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  LabelList,
  Cell,
} from "recharts";

const BAR_COLORS = [
  "hsl(var(--primary))",
  "hsl(173 58% 48%)",
  "hsl(43 96% 52%)",
  "hsl(0 72% 55%)",
  "hsl(250 60% 55%)",
];

const RADAR_COLORS = [
  "hsl(var(--primary))",
  "hsl(173 58% 48%)",
  "hsl(43 96% 52%)",
  "hsl(0 72% 55%)",
  "hsl(250 60% 55%)",
];

interface DecisionResultsViewProps {
  optionScores: Array<{
    optionId: string;
    optionName: string;
    weightedTotal: number;
    scores: Array<{ criterionId: string; criterionName: string; score: number }>;
  }>;
  criteriaUsed: Array<{ id: string; name: string; weight: number }>;
  barData: Array<{ name: string; score: number; fullMark: number }>;
  radarData: Array<Record<string, string | number>>;
  reasoningTrace: string[];
}

/** Score 0–100 → red (low) to green (high). Low score = higher risk for that criterion. */
function scoreToHeatColor(score: number): string {
  if (score < 0 || score > 100) return "hsl(var(--muted))";
  const h = Math.round((score / 100) * 120); // 0 = red (0°), 100 = green (120°)
  return `hsl(${h}, 70%, 45%)`;
}

function RiskHeatmap({
  optionScores,
  criteriaUsed,
}: {
  optionScores: DecisionResultsViewProps["optionScores"];
  criteriaUsed: DecisionResultsViewProps["criteriaUsed"];
}) {
  return (
    <Card className="border-border/60 overflow-hidden">
      <CardHeader>
        <CardTitle className="font-display text-base">Score heatmap</CardTitle>
        <CardDescription>
          Options × criteria. Green = strong score, red = weak. Swipe horizontally on mobile.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto -mx-1 px-1" style={{ WebkitOverflowScrolling: "touch" } as React.CSSProperties}>
          <table className="w-full min-w-[280px] border-collapse text-sm">
            <thead>
              <tr>
                <th className="text-left py-2 px-2 font-medium text-muted-foreground border-b border-border/50 w-[120px] min-w-[100px] max-w-[160px] sm:max-w-none">
                  Option
                </th>
                {criteriaUsed.map((c) => (
                  <th
                    key={c.id}
                    className="text-center py-2 px-2 font-medium text-muted-foreground border-b border-border/50 min-w-[64px] sm:min-w-[72px]"
                    title={c.name}
                  >
                    <span className="block truncate">{c.name}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {optionScores.map((o) => (
                <tr key={o.optionId} className="border-b border-border/30 last:border-0">
                  <td className="py-2 px-2 font-medium text-foreground max-w-[160px] sm:max-w-none" title={o.optionName}>
                    <span className="block truncate">{o.optionName}</span>
                  </td>
                  {criteriaUsed.map((c) => {
                    const s = o.scores.find((x) => x.criterionId === c.id);
                    const score = s?.score ?? 0;
                    return (
                      <td
                        key={c.id}
                        className="py-1.5 px-2 text-center"
                        style={{ backgroundColor: scoreToHeatColor(score) }}
                        title={`${o.optionName} — ${c.name}: ${score}`}
                      >
                        <span
                          className={
                            score > 50
                              ? "text-white font-medium drop-shadow-sm"
                              : "text-white/90 font-medium drop-shadow-sm"
                          }
                        >
                          {score}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function BarTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number }> }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-sm shadow-lg">
      <p className="font-medium text-foreground">{payload[0].name}</p>
      <p className="text-muted-foreground">Score: <span className="font-mono text-foreground">{payload[0].value.toFixed(1)}</span></p>
    </div>
  );
}

export function DecisionResultsView({
  barData,
  radarData,
  optionScores,
  criteriaUsed,
  reasoningTrace,
}: DecisionResultsViewProps) {
  const [reasoningOpen, setReasoningOpen] = useState(false);

  return (
    <>
      <Card className="border-border/60 overflow-hidden">
        <CardHeader>
          <CardTitle className="font-display text-base">Option scores</CardTitle>
          <CardDescription>Weighted total by option (0–100)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[260px] sm:h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                layout="vertical"
                margin={{ left: 12, right: 32, top: 8, bottom: 8 }}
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
                <Tooltip content={<BarTooltip />} cursor={{ fill: "hsl(var(--muted) / 0.2)" }} />
                <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={28} maxBarSize={36}>
                  <LabelList
                    dataKey="score"
                    position="right"
                    fill="hsl(var(--muted-foreground))"
                    fontSize={12}
                    formatter={(v: number) => v.toFixed(1)}
                  />
                  {barData.map((_, i) => (
                    <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <RiskHeatmap optionScores={optionScores} criteriaUsed={criteriaUsed} />

      {radarData.length > 0 && (
        <Card className="border-border/60 overflow-hidden">
          <CardHeader>
            <CardTitle className="font-display text-base">Criteria comparison</CardTitle>
            <CardDescription>How each option scores on every criterion (radar)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px] sm:h-[340px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} margin={{ top: 16, right: 24, bottom: 16, left: 24 }}>
                  <PolarGrid
                    stroke="hsl(var(--border) / 0.6)"
                    strokeWidth={1}
                  />
                  <PolarAngleAxis
                    dataKey="criterion"
                    tick={{
                      fill: "hsl(var(--muted-foreground))",
                      fontSize: 11,
                    }}
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 100]}
                    tick={{
                      fill: "hsl(var(--muted-foreground))",
                      fontSize: 10,
                    }}
                  />
                  {optionScores.slice(0, 5).map((o, i) => (
                    <Radar
                      key={o.optionId}
                      name={o.optionName}
                      dataKey={o.optionName}
                      stroke={RADAR_COLORS[i % RADAR_COLORS.length]}
                      fill={RADAR_COLORS[i % RADAR_COLORS.length]}
                      fillOpacity={0.18}
                      strokeWidth={2}
                      strokeOpacity={0.9}
                    />
                  ))}
                  <Legend
                    wrapperStyle={{ fontSize: 12 }}
                    formatter={(value) => <span className="text-foreground">{value}</span>}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {reasoningTrace.length > 0 && (
        <Card className="border-border/60 overflow-hidden">
          <CardHeader>
            <button
              type="button"
              className="text-left w-full rounded-lg hover:bg-muted/50 -m-2 p-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              onClick={() => setReasoningOpen(!reasoningOpen)}
              aria-expanded={reasoningOpen}
            >
              <CardTitle className="font-display text-base">AI reasoning trace</CardTitle>
              <CardDescription>
                {reasoningOpen ? "Step-by-step explanation" : "Expand to view step-by-step explanation"}
              </CardDescription>
            </button>
          </CardHeader>
          {reasoningOpen && (
            <CardContent className="pt-0">
              <ul className="list-disc list-inside space-y-2 rounded-lg bg-muted/30 p-4 text-sm text-muted-foreground">
                {reasoningTrace.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </CardContent>
          )}
        </Card>
      )}
    </>
  );
}
