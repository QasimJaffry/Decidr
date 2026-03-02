import { NextResponse } from "next/server";
import { isDemoMode, DEMO_COOKIE_NAME } from "@/lib/demo";

function redirect(path: string, request: Request): NextResponse {
  const url = new URL(request.url);
  return NextResponse.redirect(`${url.origin}${path}`);
}

export async function POST(request: Request) {
  // Demo mode: set cookie and redirect (no Supabase)
  if (isDemoMode()) {
    const res = redirect("/dashboard", request);
    res.cookies.set(DEMO_COOKIE_NAME, "1", {
      path: "/",
      maxAge: 60 * 60 * 24, // 24h
      httpOnly: true,
      sameSite: "lax",
    });
    return res;
  }

  // Legacy: Supabase demo credentials (when DEMO_EMAIL/PASSWORD set)
  const email = process.env.DEMO_EMAIL;
  const password = process.env.DEMO_PASSWORD;
  if (!email || !password) {
    return redirect("/login?error=demo_not_configured", request);
  }

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return redirect(
      `/login?error=demo&message=${encodeURIComponent(error.message)}`,
      request
    );
  }

  return redirect("/dashboard", request);
}
