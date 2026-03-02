import { NextResponse } from "next/server";
import { getUsage } from "@/lib/repositories/usage";
import { getCurrentUser } from "@/lib/demo";

export async function GET() {
  const { data: { user } } = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const usage = await getUsage(user.id);
  return NextResponse.json(usage);
}
