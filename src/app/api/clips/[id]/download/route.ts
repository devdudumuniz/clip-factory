import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { readFile, stat } from "fs/promises";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const clip = await db.clip.findUnique({ where: { id } });
    if (!clip) return NextResponse.json({ error: "clip_not_found" }, { status: 404 });
    if (!clip.renderPath) return NextResponse.json({ error: "clip_not_rendered" }, { status: 400 });
    try {
      const s = await stat(clip.renderPath);
      const data = await readFile(clip.renderPath);
      const filename = `${clip.title?.replace(/[^a-zA-Z0-9_-]/g, "_") || "clip"}.mp4`;
      return new NextResponse(data, { status: 200, headers: { "Content-Type": "video/mp4", "Content-Length": String(s.size), "Content-Disposition": `attachment; filename="${filename}"` } });
    } catch { return NextResponse.json({ error: "render_file_not_found" }, { status: 404 }); }
  } catch (err) {
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
