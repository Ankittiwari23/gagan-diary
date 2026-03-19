import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/store";

export async function GET() {
  try {
    const store = getStore();
    const messages = await store.getMessages();
    return NextResponse.json({ messages });
  } catch {
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message } = body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json({ error: "message is required" }, { status: 400 });
    }

    const store = getStore();
    const msg = await store.addMessage(message.trim());
    return NextResponse.json(msg, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save message" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }

    const store = getStore();
    const ok = await store.markMessageRead(id);
    return ok
      ? NextResponse.json({ success: true })
      : NextResponse.json({ error: "Message not found" }, { status: 404 });
  } catch {
    return NextResponse.json({ error: "Failed to update message" }, { status: 500 });
  }
}
