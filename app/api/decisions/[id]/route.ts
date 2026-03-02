import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, DEMO_USER_ID } from "@/lib/demo";
import { getDecisionById, deleteDecision } from "@/lib/repositories/decisions";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { data: { user } } = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.id === DEMO_USER_ID) {
    return NextResponse.json(
      { error: "Demo mode: sign up to delete decisions." },
      { status: 403 }
    );
  }

  const existing = await getDecisionById(id);
  if (!existing) {
    return NextResponse.json({ error: "Decision not found" }, { status: 404 });
  }
  if (existing.user_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await deleteDecision(id, user.id);
  return NextResponse.json({ ok: true });
}
