import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";

export async function GET() {
  try {
    const authResult = await requireAuth();
    if (!authResult.ok) return authResult.response;
    const { user } = authResult;

    const filter =
      user.role === "admin"
        ? {}
        : { userEmail: user.email.toLowerCase() };

    const db = await getDb();
    const docs = await db
      .collection("payments")
      .find(filter)
      .sort({ paidAt: -1 })
      .toArray();

    return NextResponse.json({
      payments: docs.map((d) => ({ ...d, _id: String(d._id) })),
    });
  } catch (err) {
    console.error("GET /api/payments error:", err);
    return NextResponse.json(
      { error: "Failed to load payment history." },
      { status: 500 }
    );
  }
}
