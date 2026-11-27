import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { processAllPendingJobs } from "@/lib/job-processor";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const clip = await db.clip.findUnique({ where: { id } });
    if (!clip) return NextResponse.json({ error: "clip_not_found" }, { status: 404 });
    const job = await db.jobQueue.create({ data: { workspaceId: clip.workspaceId, type: "generate_content", status: "pending", priority: 5, maxAttempts: 3, payload: JSON.stringify({ clipId: id, mediaSourceId: clip.mediaSourceId }) } });
    processAllPendingJobs().catch((err) => console.error("Content generation failed:", err));
    return NextResponse.json({ clip, job }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "failed_to_generate_content" }, { status: 500 });
  }
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const clip = await db.clip.findUnique({ where: { id } });
    if (!clip) return NextResponse.json({ error: "clip_not_found" }, { status: 404 });
    let content = null;
    try { const edit = clip.editOperations ? JSON.parse(clip.editOperations) : {}; content = edit.content || null; } catch { content = null; }
    return NextResponse.json({ content });
  } catch { return NextResponse.json({ error: "failed" }, { status: 500 }); }
}
