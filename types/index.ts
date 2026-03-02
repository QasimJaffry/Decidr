export type DecisionDomain = "engineering" | "startup" | "hiring" | "general";

export type RiskLevel = "low" | "medium" | "high";

export interface Criterion {
  id: string;
  name: string;
  weight: number; // 0-100, normalized to sum to 100
}

export interface DecisionOption {
  id: string;
  name: string;
  description?: string;
}

export interface CriterionScore {
  criterionId: string;
  criterionName: string;
  score: number; // 0-100
  reasoning?: string;
}

export interface OptionScores {
  optionId: string;
  optionName: string;
  scores: CriterionScore[];
  weightedTotal: number;
}

export interface AIEvaluationResult {
  optionScores: OptionScores[];
  ranking: { optionId: string; optionName: string; rank: number; weightedScore: number }[];
  riskLevel: RiskLevel;
  confidence: number; // 0-1
  reasoningTrace: string[];
  criteriaUsed: { id: string; name: string; weight: number }[];
  /** 0-100: how well-formed and defensible the decision setup is */
  maturityScore?: number;
}

export interface DecisionInput {
  problemStatement: string;
  domain: DecisionDomain;
  constraints?: string;
  riskTolerance: number; // 0-100
  options: DecisionOption[];
  criteria: Criterion[];
}

export interface DecisionRecord {
  id: string;
  user_id: string;
  problem_statement: string;
  domain: DecisionDomain;
  constraints: string | null;
  risk_tolerance: number;
  options: DecisionOption[];
  criteria: Criterion[];
  result: AIEvaluationResult;
  share_token?: string | null;
  created_at: string;
  updated_at: string;
}

export type PlanType = "free" | "pro";

export interface UserPlan {
  plan: PlanType;
  decisionsThisMonth: number;
  limit: number; // 5 for free, -1 for unlimited
}
