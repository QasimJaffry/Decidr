import { NextResponse } from "next/server";

function redirect(path: string, request: Request): NextResponse {
  const url = new URL(request.url);
  return NextResponse.redirect(`${url.origin}${path}`);
}

export async function POST(request: Request) {
  // Demo mode removed: always send users to login with a message.
  return redirect("/login", request);
}
