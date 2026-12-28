import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireAuth, requireRole } from "@/lib/rbac";
import { toObjectId } from "@/lib/serialize";

const ALLOWED_STATUSES = new Set([
  "pending",
  "confirmed",
  "in_progress",
  "completed",
  "rejected",
]);

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAuth();
    if (!authResult.ok) return authResult.response;
    const { user } = authResult;

    const { id } = await context.params;
    const objectId = toObjectId(id);
    if (!objectId) {
      return NextResponse.json({ error: "Invalid booking ID." }, { status: 400 });
    }

    const db = await getDb();
    const booking = await db.collection("bookings").findOne({ _id: objectId });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const role = String(user.role || "customer").toLowerCase();
    const email = user.email.toLowerCase();
    const isAllowed =
      role === "admin" ||
      String(booking.customerEmail || "").toLowerCase() === email ||
      String(booking.managerEmail || "").toLowerCase() === email;

    if (!isAllowed) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    return NextResponse.json({
      booking: { ...booking, _id: String(booking._id) },
    });
  } catch (err) {
    console.error("GET /api/bookings/[id] error:", err);
    return NextResponse.json({ error: "Failed to load booking." }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireRole(["manager", "admin"]);
    if (!authResult.ok) return authResult.response;
    const { user } = authResult;
    const role = user.role;

    const { id } = await context.params;
    const objectId = toObjectId(id);
    if (!objectId) {
      return NextResponse.json({ error: "Invalid booking ID." }, { status: 400 });
    }

    const body = await req.json().catch(() => ({}));
    const nextStatus = String(body.status || "").trim();
    if (!ALLOWED_STATUSES.has(nextStatus)) {
      return NextResponse.json({ error: "Invalid booking status." }, { status: 400 });
    }

    const db = await getDb();
    const booking = await db.collection("bookings").findOne({ _id: objectId });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    if (
      role !== "admin" &&
      String(booking.managerEmail || "").toLowerCase() !== user.email.toLowerCase()
    ) {
      return NextResponse.json({ error: "Not authorized for this booking." }, { status: 403 });
    }

    await db
      .collection("bookings")
      .updateOne({ _id: objectId }, { $set: { status: nextStatus, updatedAt: new Date() } });

    return NextResponse.json({
      booking: { ...booking, status: nextStatus, _id: String(booking._id) },
    });
  } catch (err) {
    console.error("PATCH /api/bookings/[id] error:", err);
    return NextResponse.json({ error: "Failed to update booking." }, { status: 500 });
  }
}
