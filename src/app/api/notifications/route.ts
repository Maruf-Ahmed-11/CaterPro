import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { toObjectId } from "@/lib/serialize";

export async function GET() {
  try {
    const authResult = await requireAuth();
    if (!authResult.ok) return authResult.response;
    const email = authResult.user.email.toLowerCase();

    const db = await getDb();
    const docs = await db
      .collection("notifications")
      .find({ userEmail: email })
      .sort({ createdAt: -1 })
      .limit(20)
      .toArray();

    const unreadCount = docs.filter((d) => !d.read).length;

    return NextResponse.json({
      notifications: docs.map((d) => ({ ...d, _id: String(d._id) })),
      unreadCount,
    });
  } catch (err) {
    console.error("GET /api/notifications error:", err);
    return NextResponse.json(
      { error: "Failed to load notifications." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const authResult = await requireAuth();
    if (!authResult.ok) return authResult.response;
    const email = authResult.user.email.toLowerCase();

    const body = await req.json().catch(() => ({}));
    const db = await getDb();

    if (body.markAll) {
      await db
        .collection("notifications")
        .updateMany({ userEmail: email, read: false }, { $set: { read: true } });
      return NextResponse.json({ success: true });
    }

    const id = String(body.id || "").trim();
    const objectId = toObjectId(id);
    if (!objectId) {
      return NextResponse.json(
        { error: "Valid notification id is required." },
        { status: 400 }
      );
    }

    await db
      .collection("notifications")
      .updateOne(
        { _id: objectId, userEmail: email },
        { $set: { read: true } }
      );

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("PATCH /api/notifications error:", err);
    return NextResponse.json(
      { error: "Failed to update notifications." },
      { status: 500 }
    );
  }
}
