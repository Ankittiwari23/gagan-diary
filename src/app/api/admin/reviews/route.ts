import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { getSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const sp = request.nextUrl.searchParams;
    const page = Math.max(1, parseInt(sp.get("page") || "1", 10));
    const pageSize = Math.min(50, Math.max(1, parseInt(sp.get("pageSize") || "10", 10)));
    const sortBy = sp.get("sortBy") || "createdAt";
    const sortDir = (sp.get("sortDir") || "desc") as "asc" | "desc";
    const filterStatus = sp.get("status") || "all";
    const search = (sp.get("search") || "").trim().toLowerCase();

    const store = getStore();
    let reviews = await store.getAllReviews();

    if (filterStatus === "pending") {
      reviews = reviews.filter((r) => !r.approved);
    } else if (filterStatus === "approved") {
      reviews = reviews.filter((r) => r.approved);
    }

    if (search) {
      reviews = reviews.filter(
        (r) =>
          r.author.toLowerCase().includes(search) ||
          r.text.toLowerCase().includes(search) ||
          r.diarySlug.toLowerCase().includes(search) ||
          r.poetryId.toLowerCase().includes(search)
      );
    }

    reviews.sort((a, b) => {
      let cmp = 0;
      if (sortBy === "author") {
        cmp = a.author.localeCompare(b.author);
      } else if (sortBy === "status") {
        cmp = Number(a.approved) - Number(b.approved);
      } else {
        cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      return sortDir === "desc" ? -cmp : cmp;
    });

    const total = reviews.length;
    const totalPages = Math.ceil(total / pageSize);
    const start = (page - 1) * pageSize;
    const paged = reviews.slice(start, start + pageSize);

    return NextResponse.json({
      reviews: paged,
      pagination: { page, pageSize, total, totalPages },
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 });
  }
}
