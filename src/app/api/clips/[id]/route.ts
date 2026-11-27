import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const clip = await db.clip.findUnique({ where: { id } });
    if (!clip) return NextResponse.json({ error: "clip_not_found" }, { status: 404 });
    return NextResponse.json({ clip });
  } catch (err) {
    return NextResponse.json({ error: "failed_to_fetch_clip" }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const existing = await db.clip.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "clip_not_found" }, { status: 404 });
    const body = await request.json();
    const { title, status, editOperations } = body ?? {};
    const data: Record<string, unknown> = {};
    if (typeof title === "string") data.title = title;
    if (typeof status === "string") data.status = status;
    if (editOperations !== undefined) { data.editOperations = typeof editOperations === "string" ? editOperations : JSON.stringify(editOperations); }
    const clip = await db.clip.update({ where: { id }, data });
    await db.auditEvent.create({ data: { workspaceId: existing.workspaceId, action: "clip.updated", subjectKind: "Clip", subjectId: id, payload: JSON.stringify({ fields: Object.keys(data) }) } });
    return NextResponse.json({ clip });
  } catch (err) {
    return NextResponse.json({ error: "failed_to_update_clip" }, { status: 500 });
  }
}
