import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";

export async function GET() {
  try {
    const store = getStore();
    const diaries = await store.getAllDiaries();
    return NextResponse.json({ diaries });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch diaries" },
      { status: 500 }
    );
  }
}
