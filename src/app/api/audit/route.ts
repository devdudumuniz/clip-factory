import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get("workspaceId");
    const limitParam = searchParams.get("limit");
    const limit = limitParam ? Math.min(Math.max(parseInt(limitParam, 10) || 100, 1), 500) : 100;
    const where = workspaceId ? { workspaceId } : {};
    const events = await db.auditEvent.findMany({ where, orderBy: { createdAt: "desc" }, take: limit });
    return NextResponse.json({ events });
  } catch (err) {
    return NextResponse.json({ error: "failed_to_list_audit_events" }, { status: 500 });
  }
}
