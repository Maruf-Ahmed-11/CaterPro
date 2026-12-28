import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getServerAuth } from "@/lib/core/server";

export async function POST(req: Request) {
  try {
    const session = await getServerAuth();
    const email = (session?.user?.email || "").toLowerCase().trim();
    if (!email) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const secretKey = String(body.secretKey || "").trim();
    const expectedKey =
      process.env.CATERPRO_ADMIN_SECRET || "CATERPRO_ADMIN_2026";

    if (secretKey !== expectedKey) {
      return NextResponse.json(
        { error: "Invalid Admin Secret Key." },
        { status: 403 }
      );
    }

    const db = await getDb();
    const existingAdmin =
      (await db.collection("user").findOne({ role: "admin" })) ||
      (await db.collection("users").findOne({ role: "admin" }));

    if (existingAdmin) {
      return NextResponse.json(
        { error: "An administrator account already exists." },
        { status: 409 }
      );
    }

    await db
      .collection("user")
      .updateOne(
        { email: { $regex: new RegExp(`^${email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") } },
        { $set: { role: "admin", updatedAt: new Date() } }
      );

    return NextResponse.json({
      success: true,
      message: "First-time administrator account activated.",
    });
  } catch (err) {
    console.error("POST /api/auth/setup-admin error:", err);
    return NextResponse.json(
      { error: "Failed to activate admin account." },
      { status: 500 }
    );
  }
}
