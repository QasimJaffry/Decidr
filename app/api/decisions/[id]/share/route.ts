import { NextRequest, NextResponse } from "next/server";
import { updateDecisionShareToken, getDecisionById, generateShareToken } from "@/lib/repositories/decisions";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { data: { user } } = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const decision = await getDecisionById(id);
  if (!decision || decision.user_id !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const token = decision.share_token ?? generateShareToken();
  if (!decision.share_token) {
    await updateDecisionShareToken(id, user.id, token);
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return NextResponse.json({ url: `${baseUrl}/d/${token}` });
}
