import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { getSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { diarySlug, ...poemData } = body;

    if (!diarySlug) {
      return NextResponse.json(
        { error: "diarySlug is required" },
        { status: 400 }
      );
    }

    const store = getStore();
    const poem = await store.createPoem(diarySlug, poemData);
    return NextResponse.json(poem, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create poem";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
