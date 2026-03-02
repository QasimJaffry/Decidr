import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const checks: Record<string, string> = {
    status: "ok",
    timestamp: new Date().toISOString(),
  };

  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    checks.supabase = "configured";
  } else {
    checks.supabase = "missing";
  }

  const healthy = checks.supabase !== "missing";
  return NextResponse.json(checks, { status: healthy ? 200 : 503 });
}
