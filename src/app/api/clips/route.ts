import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get("workspaceId");
    const where = workspaceId ? { workspaceId } : {};
    const clips = await db.clip.findMany({ where, orderBy: { createdAt: "desc" } });
    return NextResponse.json({ clips });
  } catch (err) {
    return NextResponse.json({ error: "failed_to_list_clips" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { workspaceId, mediaSourceId, title, startMs, endMs, editOperations } = body ?? {};
    if (!workspaceId || !title || startMs == null || endMs == null) return NextResponse.json({ error: "workspaceId_title_startMs_endMs_required" }, { status: 400 });
    const editOperationsString = editOperations ? (typeof editOperations === "string" ? editOperations : JSON.stringify(editOperations)) : null;
    const clip = await db.clip.create({ data: { workspaceId, mediaSourceId: mediaSourceId ?? null, title, status: "draft", editOperations: editOperationsString } });
    await db.auditEvent.create({ data: { workspaceId, action: "clip.created", subjectKind: "Clip", subjectId: clip.id, payload: JSON.stringify({ mediaSourceId: mediaSourceId ?? null, title, startMs, endMs }) } });
    return NextResponse.json({ clip }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "failed_to_create_clip" }, { status: 500 });
  }
}
