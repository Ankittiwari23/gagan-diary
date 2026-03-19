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
    let messages = await store.getMessages();

    if (filterStatus === "unread") {
      messages = messages.filter((m) => !m.read);
    } else if (filterStatus === "read") {
      messages = messages.filter((m) => m.read);
    }

    if (search) {
      messages = messages.filter((m) =>
        m.message.toLowerCase().includes(search)
      );
    }

    messages.sort((a, b) => {
      let cmp = 0;
      if (sortBy === "status") {
        cmp = Number(a.read) - Number(b.read);
      } else {
        cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      return sortDir === "desc" ? -cmp : cmp;
    });

    const total = messages.length;
    const totalPages = Math.ceil(total / pageSize);
    const start = (page - 1) * pageSize;
    const paged = messages.slice(start, start + pageSize);

    return NextResponse.json({
      messages: paged,
      pagination: { page, pageSize, total, totalPages },
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await request.json();
    if (!id) {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }

    const store = getStore();
    const ok = await store.deleteMessage(id);
    return ok
      ? NextResponse.json({ success: true })
      : NextResponse.json({ error: "Message not found" }, { status: 404 });
  } catch {
    return NextResponse.json({ error: "Failed to delete message" }, { status: 500 });
  }
}
