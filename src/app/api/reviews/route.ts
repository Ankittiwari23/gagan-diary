import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/store";

export async function GET(request: NextRequest) {
  const poetryId = request.nextUrl.searchParams.get("poetryId");
  const diarySlug = request.nextUrl.searchParams.get("diarySlug");

  if (!poetryId && !diarySlug) {
    return NextResponse.json(
      { error: "poetryId or diarySlug query param required" },
      { status: 400 }
    );
  }

  try {
    const store = getStore();
    let reviews;
    if (diarySlug) {
      reviews = await store.getReviewsByDiary(diarySlug, true);
    } else {
      reviews = await store.getReviews(poetryId!, true);
    }
    return NextResponse.json({ reviews });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { poetryId, diarySlug, author, text } = body;

    if (!author || !text || !diarySlug) {
      return NextResponse.json(
        { error: "diarySlug, author, and text are required" },
        { status: 400 }
      );
    }

    const store = getStore();
    const review = await store.addReview({
      poetryId: poetryId || "",
      diarySlug,
      author,
      text,
    });
    return NextResponse.json(review, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to add review" },
      { status: 500 }
    );
  }
}
