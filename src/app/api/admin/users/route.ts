import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { toObjectId } from "@/lib/serialize";

export async function GET() {
  try {
    const authResult = await requireRole(["admin"]);
    if (!authResult.ok) return authResult.response;

    const db = await getDb();
    const users = await db
      .collection("user")
      .find(
        {},
        {
          projection: {
            name: 1,
            email: 1,
            role: 1,
            image: 1,
            phone: 1,
            bio: 1,
            isActive: 1,
            businessName: 1,
            businessPhone: 1,
            businessAddress: 1,
            businessDescription: 1,
            createdAt: 1,
          },
        }
      )
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      users: users.map((u) => ({
        ...u,
        _id: String(u._id),
        isActive: u.isActive !== false,
      })),
    });
  } catch (err) {
    console.error("GET /api/admin/users error:", err);
    return NextResponse.json({ error: "Failed to load users." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const authResult = await requireRole(["admin"]);
    if (!authResult.ok) return authResult.response;

    const body = await req.json().catch(() => ({}));
    const userId = String(body.userId || "").trim();
    const objectId = toObjectId(userId);
    if (!objectId) {
      return NextResponse.json({ error: "Valid userId is required." }, { status: 400 });
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };

    if (body.role !== undefined) {
      const nextRole = String(body.role || "").toLowerCase();
      if (!["customer", "manager", "admin"].includes(nextRole)) {
        return NextResponse.json(
          { error: "Role must be customer, manager, or admin." },
          { status: 400 }
        );
      }
      updates.role = nextRole;
    }

    if (typeof body.isActive === "boolean") {
      updates.isActive = body.isActive;
    }

    const db = await getDb();
    await db.collection("user").updateOne({ _id: objectId }, { $set: updates });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("PATCH /api/admin/users error:", err);
    return NextResponse.json({ error: "Failed to update user." }, { status: 500 });
  }
}
