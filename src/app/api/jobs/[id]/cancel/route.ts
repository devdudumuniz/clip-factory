import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const job = await db.jobQueue.findUnique({ where: { id } });
    if (!job) return NextResponse.json({ error: "job_not_found" }, { status: 404 });
    const terminal = ["completed", "failed", "dead_lettered", "cancelled"];
    if (terminal.includes(job.status)) return NextResponse.json({ error: "job_already_terminal" }, { status: 409 });
    const cancelled = await db.jobQueue.update({ where: { id }, data: { status: "cancelled", workerId: null, updatedAt: new Date() } });
    await db.auditEvent.create({ data: { workspaceId: job.workspaceId, action: "job.cancelled", subjectKind: "JobQueue", subjectId: job.id, payload: JSON.stringify({ type: job.type }) } });
    return NextResponse.json({ job: cancelled });
  } catch (err) {
    return NextResponse.json({ error: "failed_to_cancel_job" }, { status: 500 });
  }
}
