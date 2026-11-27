import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const clip = await db.clip.findUnique({ where: { id } });
    if (!clip) return NextResponse.json({ error: "clip_not_found" }, { status: 404 });
    const updatedClip = await db.clip.update({ where: { id }, data: { status: "ready" } });
    await db.auditEvent.create({ data: { workspaceId: clip.workspaceId, action: "clip.approved", subjectKind: "Clip", subjectId: id, payload: JSON.stringify({ previousStatus: clip.status }) } });
    return NextResponse.json({ clip: updatedClip });
  } catch (err) {
    return NextResponse.json({ error: "failed_to_approve_clip" }, { status: 500 });
  }
}
