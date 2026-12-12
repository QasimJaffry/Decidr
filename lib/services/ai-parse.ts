import { z } from "zod";
import type { Criterion, DecisionOption } from "@/types";

/**
 * Everything a model sends back goes through here before the scoring engine sees it.
 * Models wrap JSON in code fences, return numbers as strings, invent criterion ids,
 * skip options and hand back weights that add up to 97. The engine assumes none of that.
 */

/** Pull the JSON object out of a model reply, with or without ```json fences or chatter around it. */
export function parseModelJson(raw: string): unknown {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1] : trimmed;
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("Model reply had no JSON object");
  try {
    return JSON.parse(body.slice(start, end + 1));
  } catch {
    throw new Error("Model reply was not valid JSON");
  }
}

const num = z.coerce.number().finite();
const score = num.transform((n) => Math.min(100, Math.max(0, n)));
const weight = num.transform((n) => Math.max(0, n));
const name = z.string().trim().min(1).max(200);

export const criteriaReply = z.object({
  criteria: z.array(z.object({ id: z.string().optional(), name, weight })).max(12).default([]),
  reasoning: z.string().optional(),
});

export const decisionReply = z.object({
  problemStatement: z.string().trim().max(500).catch("Untitled decision"),
  domain: z.enum(["engineering", "startup", "hiring", "general"]).catch("general"),
  options: z.array(z.object({ name, description: z.string().max(1000).optional().catch(undefined) })).max(10).default([]),
  criteria: z.array(z.object({ name, weight })).max(12).default([]),
  constraints: z.string().max(1000).nullish().catch(null),
});

export const scoresReply = z.object({
  optionScores: z
    .array(
      z.object({
        optionId: z.string().optional(),
        optionName: z.string().optional(),
        scores: z.array(
          z.object({
            criterionId: z.string().optional(),
            criterionName: z.string().optional(),
            score,
            reasoning: z.string().max(2000).optional(),
          }),
        ),
      }),
    )
    .min(1),
  certainty: num.transform((n) => Math.min(1, Math.max(0, n > 1 ? n / 100 : n))).catch(0.5),
  reasoningTrace: z.array(z.string()).catch([]),
});

/**
 * Scale weights to whole numbers that add up to exactly 100.
 * Plain rounding gives 99 or 101 often enough to show up in the UI; this uses largest remainder.
 * All-zero weights become equal weights.
 */
export function normalizeWeights<T extends { weight: number }>(items: T[]): T[] {
  if (items.length === 0) return items;
  const total = items.reduce((s, c) => s + c.weight, 0);
  const raw = items.map((c) => (total > 0 ? (c.weight / total) * 100 : 100 / items.length));
  const floors = raw.map(Math.floor);
  let left = 100 - floors.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => ({ i, rem: r - floors[i] })).sort((a, b) => b.rem - a.rem);
  for (const { i } of order) {
    if (left <= 0) break;
    floors[i] += 1;
    left -= 1;
  }
  return items.map((c, i) => ({ ...c, weight: floors[i] }));
}

const key = (s: string | undefined) => (s ?? "").trim().toLowerCase();

export interface AlignedScores {
  optionId: string;
  optionName: string;
  scores: Array<{ criterionId: string; criterionName: string; score: number; reasoning?: string }>;
}

/**
 * Match the model's scores back to the real options and criteria, by id and then by name.
 * The result has every option and every criterion exactly once, in the caller's order.
 * Throws if the model left out an option or a criterion, instead of scoring the gap as 0.
 */
export function alignScores(
  reply: z.infer<typeof scoresReply>,
  options: Pick<DecisionOption, "id" | "name">[],
  criteria: Pick<Criterion, "id" | "name">[],
): AlignedScores[] {
  return options.map((opt) => {
    const row =
      reply.optionScores.find((r) => r.optionId === opt.id) ??
      reply.optionScores.find((r) => key(r.optionName) === key(opt.name));
    if (!row) throw new Error(`Model gave no scores for "${opt.name}"`);
    return {
      optionId: opt.id,
      optionName: opt.name,
      scores: criteria.map((c) => {
        const s =
          row.scores.find((x) => x.criterionId === c.id) ??
          row.scores.find((x) => key(x.criterionName) === key(c.name));
        if (!s) throw new Error(`Model gave no "${c.name}" score for "${opt.name}"`);
        return { criterionId: c.id, criterionName: c.name, score: s.score, reasoning: s.reasoning };
      }),
    };
  });
}
