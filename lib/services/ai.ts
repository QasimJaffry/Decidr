import type { Criterion, DecisionOption } from "@/types";
import type { DecisionDomain } from "@/types";
import {
  alignScores,
  criteriaReply,
  decisionReply,
  normalizeWeights,
  parseModelJson,
  scoresReply,
} from "./ai-parse";

const DEFAULT_CRITERIA = [
  { name: "Feasibility", weight: 34 },
  { name: "Impact", weight: 33 },
  { name: "Cost", weight: 33 },
];

/** One chat call to OpenRouter in JSON mode; returns the raw message text. */
async function chatJson(system: string, user: string, temperature: number): Promise<string> {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL ?? "openrouter/auto",
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      response_format: { type: "json_object" },
      temperature,
    }),
  });
  if (!res.ok) throw new Error(`OpenRouter error: ${res.status}`);
  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  return data.choices?.[0]?.message?.content ?? "";
}

const CRITERIA_EXTRACT_SYSTEM = `You are a decision analyst. Extract 3-6 evaluation criteria suitable for the given problem and domain. Return only valid JSON.`;

/** Extract full decision structure from a free-form description */
export interface ExtractedDecision {
  problemStatement: string;
  domain: DecisionDomain;
  options: Array<{ name: string; description?: string }>;
  criteria: Array<{ name: string; weight: number }>;
  constraints?: string;
}

const CRITERIA_EXTRACT_SCHEMA = `{
  "criteria": [{"id": "string", "name": "string", "weight": number}],
  "reasoning": "string"
}`;

const SCORE_OPTIONS_SYSTEM = `You are a decision analyst. Score each option (0-100) for each criterion. Be consistent and justify briefly. Return only valid JSON.`;

export interface ExtractedCriteria {
  criteria: Array<{ id: string; name: string; weight: number }>;
  reasoning?: string;
}

export interface OptionScoresRaw {
  optionId: string;
  optionName: string;
  scores: Array<{ criterionId: string; criterionName: string; score: number; reasoning?: string }>;
}

export interface ScoreOptionsOutput {
  optionScores: OptionScoresRaw[];
  certainty: number; // 0-1
  reasoningTrace: string[];
}

export async function extractCriteria(
  problemStatement: string,
  domain: string,
  options: DecisionOption[]
): Promise<ExtractedCriteria> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return {
      criteria: [
        { id: "c1", name: "Feasibility", weight: 34 },
        { id: "c2", name: "Impact", weight: 33 },
        { id: "c3", name: "Cost", weight: 33 },
      ],
      reasoning: "Default criteria (no API key).",
    };
  }

  const prompt = `Problem: ${problemStatement}\nDomain: ${domain}\nOptions: ${options.map((o) => o.name).join(", ")}\n\nReturn JSON: ${CRITERIA_EXTRACT_SCHEMA}`;
  const parsed = criteriaReply.parse(parseModelJson(await chatJson(CRITERIA_EXTRACT_SYSTEM, prompt, 0.3)));
  const list = parsed.criteria.length ? parsed.criteria : DEFAULT_CRITERIA;
  return {
    criteria: normalizeWeights(list).map((c, i) => ({ id: `c${i + 1}`, name: c.name, weight: c.weight })),
    reasoning: parsed.reasoning,
  };
}

const EXTRACT_DECISION_SYSTEM = `You are a decision analyst. From a user's free-form description of a decision they need to make, extract:
1. problemStatement: a clear one-line problem (e.g. "Choose a database for analytics")
2. domain: one of "engineering", "startup", "hiring", "general"
3. options: 2-6 options they're considering (each with name, optional description)
4. criteria: 3-6 evaluation criteria with weights that sum to 100 (e.g. Cost 35%, Performance 40%)
5. constraints: any mentioned (budget, timeline, etc.) or null
Return only valid JSON.`;

export async function extractDecisionFromDescription(
  description: string
): Promise<ExtractedDecision> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return {
      problemStatement: "Untitled decision",
      domain: "general",
      options: [{ name: "Option A" }, { name: "Option B" }],
      criteria: [
        { name: "Feasibility", weight: 34 },
        { name: "Impact", weight: 33 },
        { name: "Cost", weight: 33 },
      ],
    };
  }

  const schema = `{
  "problemStatement": "string",
  "domain": "engineering" | "startup" | "hiring" | "general",
  "options": [{"name": "string", "description": "string?"}],
  "criteria": [{"name": "string", "weight": number}],
  "constraints": "string or null"
}`;
  const raw = await chatJson(
    EXTRACT_DECISION_SYSTEM,
    `User description:\n\n${description}\n\nReturn JSON:\n${schema}`,
    0.3,
  );
  const parsed = decisionReply.parse(parseModelJson(raw));
  return {
    problemStatement: parsed.problemStatement || "Untitled decision",
    domain: parsed.domain,
    options: parsed.options.length >= 2 ? parsed.options : [{ name: "Option A" }, { name: "Option B" }],
    criteria: normalizeWeights(parsed.criteria.length ? parsed.criteria : DEFAULT_CRITERIA),
    constraints: parsed.constraints ?? undefined,
  };
}

export async function scoreOptions(
  problemStatement: string,
  domain: string,
  options: DecisionOption[],
  criteria: Criterion[]
): Promise<ScoreOptionsOutput> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const criteriaList = criteria.map((c) => `${c.name} (id: ${c.id}, weight: ${c.weight})`).join("\n");
  const optionsList = options.map((o) => `${o.name} (id: ${o.id})`).join("\n");

  const schema = `{
  "optionScores": [
    {
      "optionId": "string",
      "optionName": "string",
      "scores": [{"criterionId": "string", "criterionName": "string", "score": number, "reasoning": "string"}]
    }
  ],
  "certainty": number,
  "reasoningTrace": ["string"]
}`;

  const prompt = `Problem: ${problemStatement}\nDomain: ${domain}\n\nCriteria:\n${criteriaList}\n\nOptions:\n${optionsList}\n\nScore each option 0-100 per criterion. Return only this JSON:\n${schema}`;

  if (!apiKey) {
    const defaultScores: OptionScoresRaw[] = options.map((o, i) => ({
      optionId: o.id,
      optionName: o.name,
      scores: criteria.map((c) => ({
        criterionId: c.id,
        criterionName: c.name,
        score: 50 + (i * 10) % 40,
        reasoning: "Default (no API).",
      })),
    }));
    return {
      optionScores: defaultScores,
      certainty: 0.5,
      reasoningTrace: ["No API key; default scores applied."],
    };
  }

  const parsed = scoresReply.parse(parseModelJson(await chatJson(SCORE_OPTIONS_SYSTEM, prompt, 0.2)));
  return {
    optionScores: alignScores(parsed, options, criteria),
    certainty: parsed.certainty,
    reasoningTrace: parsed.reasoningTrace,
  };
}
