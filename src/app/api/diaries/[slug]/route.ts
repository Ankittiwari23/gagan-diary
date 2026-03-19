import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/store";

export async function GET(
  _request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const store = getStore();
    const diary = await store.getDiary(params.slug);
    if (!diary) {
      return NextResponse.json({ error: "Diary not found" }, { status: 404 });
    }
    return NextResponse.json(diary);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch diary" },
      { status: 500 }
    );
  }
}
