import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { getSession } from "@/lib/auth";
import { VersionKey } from "@/lib/store/types";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { diarySlug, action, from, to } = await request.json();
    const store = getStore();

    const validVersions: VersionKey[] = ["live", "backup", "previous"];
    if (!validVersions.includes(from) || !validVersions.includes(to)) {
      return NextResponse.json(
        { error: "Invalid version keys" },
        { status: 400 }
      );
    }

    let success = false;

    if (action === "publish") {
      success = await store.publishVersion(diarySlug, from, to);
    } else if (action === "swap") {
      success = await store.swapVersions(diarySlug, from, to);
    } else {
      return NextResponse.json(
        { error: "Invalid action. Use 'publish' or 'swap'" },
        { status: 400 }
      );
    }

    if (!success) {
      return NextResponse.json({ error: "Diary not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to manage versions" },
      { status: 500 }
    );
  }
}
