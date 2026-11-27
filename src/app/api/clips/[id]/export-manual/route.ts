import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";

const EXPORT_ROOT = "/tmp/clip-factory-exports";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const clip = await db.clip.findUnique({ where: { id }, include: { workspace: true } });
    if (!clip) return NextResponse.json({ error: "clip_not_found" }, { status: 404 });
    if (!clip.renderPath) return NextResponse.json({ error: "clip_not_rendered" }, { status: 400 });
    const dateStr = new Date().toISOString().slice(0, 10);
    const exportId = randomUUID();
    const exportDir = join(EXPORT_ROOT, dateStr, exportId);
    await mkdir(exportDir, { recursive: true });
    const videoData = await import("fs/promises").then((fs) => fs.readFile(clip.renderPath!));
    await writeFile(join(exportDir, "video.mp4"), videoData);
    let edit: any = {};
    try { edit = clip.editOperations ? JSON.parse(clip.editOperations) : {}; } catch {}
    const content = edit.content || {};
    await writeFile(join(exportDir, "caption.txt"), content.title || clip.title || "");
    await writeFile(join(exportDir, "description.txt"), content.description || "");
    await writeFile(join(exportDir, "hashtags.txt"), content.hashtags || "");
    await writeFile(join(exportDir, "cta.txt"), content.cta || "");
    const metadata = { clip_id: clip.id, title: clip.title, created_at: clip.createdAt, render_path: clip.renderPath, edit_operations: edit, export_id: exportId, exported_at: new Date().toISOString() };
    await writeFile(join(exportDir, "metadata.json"), JSON.stringify(metadata, null, 2));
    const crypto = await import("crypto");
    const files = ["video.mp4", "caption.txt", "description.txt", "hashtags.txt", "cta.txt", "metadata.json"];
    const manifest: Record<string, string> = {};
    for (const f of files) {
      const data = await import("fs/promises").then((fs) => fs.readFile(join(exportDir, f)));
      manifest[f] = crypto.createHash("sha256").update(data).digest("hex");
    }
    await writeFile(join(exportDir, "manifest.json"), JSON.stringify(manifest, null, 2));
    await db.auditEvent.create({ data: { workspaceId: clip.workspaceId, action: "clip.exported_manual", subjectKind: "Clip", subjectId: clip.id, payload: JSON.stringify({ export_dir: exportDir }) } });
    return NextResponse.json({ exportId, exportDir, files, manifest });
  } catch (err) {
    return NextResponse.json({ error: "failed_to_export" }, { status: 500 });
  }
}
