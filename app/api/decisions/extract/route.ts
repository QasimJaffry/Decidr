import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { extractDecisionFromDescription } from "@/lib/services/ai";

export async function POST(request: NextRequest) {
  const { data: { user } } = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const { description } = body;
  if (!description || typeof description !== "string" || description.trim().length < 10) {
    return NextResponse.json(
      { error: "Provide a description of at least 10 characters." },
      { status: 400 }
    );
  }

  try {
    const extracted = await extractDecisionFromDescription(description.trim());
    return NextResponse.json(extracted);
  } catch (e) {
    console.error("extract error", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Extraction failed" },
      { status: 500 }
    );
  }
}
