import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { getSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const diarySlug = request.nextUrl.searchParams.get("diarySlug") ?? undefined;

  try {
    const store = getStore();
    const reviews = await store.getPendingReviews(diarySlug);
    return NextResponse.json({ reviews });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch pending reviews" },
      { status: 500 }
    );
  }
}
