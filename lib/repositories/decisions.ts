import { createClient } from "@/lib/supabase/server";
import type { DecisionRecord } from "@/types";
import { randomBytes } from "crypto";
import { DEMO_USER_ID, getDemoDecisions } from "@/lib/demo";

export async function getDecisionsByUserId(
  userId: string,
  limit = 20
): Promise<DecisionRecord[]> {
  if (userId === DEMO_USER_ID) {
    return getDemoDecisions().slice(0, limit);
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("decisions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as DecisionRecord[];
}

export async function getDecisionCountByUserId(userId: string): Promise<number> {
  if (userId === DEMO_USER_ID) {
    return getDemoDecisions().length;
  }
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("decisions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  if (error) throw error;
  return count ?? 0;
}

export async function getDecisionById(id: string): Promise<DecisionRecord | null> {
  const { getDemoDecisionById } = await import("@/lib/demo");
  const demo = getDemoDecisionById(id);
  if (demo) return demo;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("decisions")
    .select("*")
    .eq("id", id)
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return data as DecisionRecord | null;
}

export async function getDecisionByShareToken(
  shareToken: string
): Promise<DecisionRecord | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("decisions")
    .select("*")
    .eq("share_token", shareToken)
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return data as DecisionRecord | null;
}

export async function createDecision(
  userId: string,
  payload: Omit<DecisionRecord, "id" | "user_id" | "created_at" | "updated_at">
): Promise<DecisionRecord> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("decisions")
    .insert({
      user_id: userId,
      problem_statement: payload.problem_statement,
      domain: payload.domain,
      constraints: payload.constraints ?? null,
      risk_tolerance: payload.risk_tolerance,
      options: payload.options,
      criteria: payload.criteria,
      result: payload.result,
    })
    .select()
    .single();
  if (error) throw error;
  return data as DecisionRecord;
}

export async function updateDecisionShareToken(
  id: string,
  userId: string,
  shareToken: string
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("decisions")
    .update({ share_token: shareToken, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw error;
}

export function generateShareToken(): string {
  return randomBytes(16).toString("hex");
}

export async function deleteDecision(id: string, userId: string): Promise<boolean> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("decisions")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw error;
  return true;
}
