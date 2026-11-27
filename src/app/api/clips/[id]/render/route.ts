import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { processAllPendingJobs } from "@/lib/job-processor";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const clip = await db.clip.findUnique({ where: { id } });
    if (!clip) return NextResponse.json({ error: "clip_not_found" }, { status: 404 });
    const updatedClip = await db.clip.update({ where: { id }, data: { status: "editing" } });
    const job = await db.jobQueue.create({ data: { workspaceId: clip.workspaceId, type: "render", status: "pending", priority: 5, maxAttempts: 5, payload: JSON.stringify({ clipId: id, editOperations: clip.editOperations, mediaSourceId: clip.mediaSourceId }) } });
    await db.auditEvent.create({ data: { workspaceId: clip.workspaceId, action: "clip.render_requested", subjectKind: "Clip", subjectId: id, payload: JSON.stringify({ jobId: job.id }) } });
    processAllPendingJobs().catch((err) => console.error("Background render processing failed:", err));
    return NextResponse.json({ clip: updatedClip, job }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "failed_to_create_render_job" }, { status: 500 });
  }
}
