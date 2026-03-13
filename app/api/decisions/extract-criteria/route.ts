import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { extractCriteria } from "@/lib/services/ai";

export async function POST(request: NextRequest) {
  const { data: { user } } = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const { problemStatement, domain, options } = body;
  if (!problemStatement || !options?.length) {
    return NextResponse.json(
      { error: "Provide problemStatement and options." },
      { status: 400 }
    );
  }

  try {
    const extracted = await extractCriteria(
      problemStatement,
      domain || "general",
      options
    );
    return NextResponse.json(extracted);
  } catch (e) {
    console.error("extract-criteria error", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Extraction failed" },
      { status: 500 }
    );
  }
}
