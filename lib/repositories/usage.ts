import { createClient } from "@/lib/supabase/server";
import { DEMO_USER_ID, isBypassAuth, MOCK_DECISION_RECORDS } from "@/lib/demo-bypass";

const FREE_PLAN_LIMIT = 5;

export async function getUsage(userId: string): Promise<{
  decisionsThisMonth: number;
  limit: number;
  plan: "free" | "pro";
}> {
  if (isBypassAuth() && userId === DEMO_USER_ID) {
    return {
      decisionsThisMonth: MOCK_DECISION_RECORDS.length,
      limit: FREE_PLAN_LIMIT,
      plan: "free",
    };
  }
  const supabase = await createClient();
  const period = new Date().toISOString().slice(0, 7); // YYYY-MM

  const { data: sub } = await supabase
    .from("subscriptions")
    .select("plan")
    .eq("user_id", userId)
    .single();

  const plan = (sub?.plan as "free" | "pro") ?? "free";
  const limit = plan === "pro" ? -1 : FREE_PLAN_LIMIT;

  const { data: usage } = await supabase
    .from("usage")
    .select("decisions_count")
    .eq("user_id", userId)
    .eq("period", period)
    .single();

  const decisionsThisMonth = usage?.decisions_count ?? 0;

  return { decisionsThisMonth, limit, plan };
}

export async function incrementUsage(userId: string): Promise<void> {
  if (isBypassAuth() && userId === DEMO_USER_ID) return;
  const supabase = await createClient();
  const period = new Date().toISOString().slice(0, 7);

  const { data: existing } = await supabase
    .from("usage")
    .select("decisions_count")
    .eq("user_id", userId)
    .eq("period", period)
    .single();

  if (existing) {
    const { error } = await supabase
      .from("usage")
      .update({
        decisions_count: existing.decisions_count + 1,
      })
      .eq("user_id", userId)
      .eq("period", period);
    if (error) throw error;
  } else {
    const { error } = await supabase.from("usage").insert({
      user_id: userId,
      period,
      decisions_count: 1,
    });
    if (error) throw error;
  }
}
