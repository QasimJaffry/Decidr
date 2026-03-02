"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from "recharts";
import { cn } from "@/lib/utils";
import type { RiskLevel } from "@/types";

interface RiskDataItem {
  name: string;
  value: number;
  fill: string;
  label: string;
}

const RISK_COLORS = {
  Low: "hsl(160 84% 39%)",
  Medium: "hsl(38 92% 50%)",
  High: "hsl(0 72% 51%)",
} as const;

function CustomRiskTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: RiskDataItem }> }) {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0].payload;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-sm shadow-lg">
      <span className="font-medium text-foreground">{name}</span>
      <span className="ml-2 text-muted-foreground">{value} decision{value !== 1 ? "s" : ""}</span>
    </div>
  );
}

export function DashboardRiskChart({
  riskCounts,
  className,
}: {
  riskCounts: Record<RiskLevel, number>;
  className?: string;
}) {
  const riskData: RiskDataItem[] = [
    { name: "Low", value: riskCounts.low, fill: RISK_COLORS.Low, label: `${riskCounts.low}` },
    { name: "Medium", value: riskCounts.medium, fill: RISK_COLORS.Medium, label: `${riskCounts.medium}` },
    { name: "High", value: riskCounts.high, fill: RISK_COLORS.High, label: `${riskCounts.high}` },
  ].filter((d) => d.value > 0);

  if (riskData.length === 0) {
    riskData.push({
      name: "No data",
      value: 1,
      fill: "hsl(var(--muted-foreground) / 0.4)",
      label: "—",
    });
  }

  return (
    <div className={cn("h-[200px] w-full", className)}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={riskData}
          layout="vertical"
          margin={{ left: 8, right: 24, top: 8, bottom: 8 }}
        >
          <XAxis
            type="number"
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
            tickLine={{ stroke: "hsl(var(--border) / 0.5)" }}
            axisLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={56}
            tick={{ fill: "hsl(var(--foreground))", fontSize: 12, fontWeight: 500 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<CustomRiskTooltip />} cursor={{ fill: "hsl(var(--muted) / 0.3)" }} />
          <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={24} maxBarSize={32}>
            <LabelList
              dataKey="label"
              position="right"
              fill="hsl(var(--muted-foreground))"
              fontSize={12}
              formatter={(v: string) => (v === "—" ? v : `${v}`)}
            />
            {riskData.map((entry, i) => (
              <Cell key={i} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
