import { NextResponse } from "next/server";
import { isDemoMode, DEMO_COOKIE_NAME } from "@/lib/demo";

export async function POST(request: Request) {
  const res = NextResponse.json({ ok: true });
  if (isDemoMode()) {
    res.cookies.set(DEMO_COOKIE_NAME, "", { path: "/", maxAge: 0 });
  }
  return res;
}
