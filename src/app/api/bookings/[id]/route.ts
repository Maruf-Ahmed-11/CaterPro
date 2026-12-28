import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { createNotification } from "@/lib/notifications";
import { requireAuth } from "@/lib/rbac";
import { toObjectId } from "@/lib/serialize";

const ALLOWED_STATUSES = new Set([
  "pending",
  "confirmed",
  "preparation",
  "in_progress",
  "completed",
  "rejected",
  "cancelled",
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

    const packageObjectId = toObjectId(String(booking.packageId || ""));
    const [pkgDoc, paymentDoc] = await Promise.all([
      packageObjectId
        ? db.collection("packages").findOne({ _id: packageObjectId })
        : Promise.resolve(null),
      db.collection("payments").findOne({ bookingId: id }),
    ]);

    return NextResponse.json({
      booking: { ...booking, _id: String(booking._id) },
      package: pkgDoc ? { ...pkgDoc, _id: String(pkgDoc._id) } : null,
      payment: paymentDoc ? { ...paymentDoc, _id: String(paymentDoc._id) } : null,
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
    const authResult = await requireAuth();
    if (!authResult.ok) return authResult.response;
    const { user } = authResult;
    const role = user.role;

    const { id } = await context.params;
    const objectId = toObjectId(id);
    if (!objectId) {
      return NextResponse.json({ error: "Invalid booking ID." }, { status: 400 });
    }

    const body = await req.json().catch(() => ({}));

    // Hard security gate: never allow manual paymentStatus or totalAmount overrides
    if (body.paymentStatus !== undefined) {
      return NextResponse.json(
        { error: "Payment status can only be updated after server-side gateway verification." },
        { status: 403 }
      );
    }
    if (body.totalAmount !== undefined || body.pricePerGuest !== undefined) {
      return NextResponse.json(
        { error: "Booking amount cannot be modified manually." },
        { status: 403 }
      );
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };

    if (body.status !== undefined) {
      const nextStatus = String(body.status || "").trim();
      if (!ALLOWED_STATUSES.has(nextStatus)) {
        return NextResponse.json({ error: "Invalid booking status." }, { status: 400 });
      }
      updates.status = nextStatus;
    }

    const db = await getDb();
    const booking = await db.collection("bookings").findOne({ _id: objectId });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    if (role === "customer") {
      // Customers can ONLY cancel their own pending bookings
      const isOwner =
        String(booking.customerEmail || "").toLowerCase() === user.email.toLowerCase();
      if (!isOwner || updates.status !== "cancelled") {
        return NextResponse.json(
          { error: "Customers can only cancel their own pending bookings." },
          { status: 403 }
        );
      }
      if (booking.status !== "pending") {
        return NextResponse.json(
          { error: "Only pending booking requests can be cancelled." },
          { status: 400 }
        );
      }
    } else if (role === "manager") {
      if (
        String(booking.managerEmail || "").toLowerCase() !== user.email.toLowerCase()
      ) {
        return NextResponse.json({ error: "Not authorized for this booking." }, { status: 403 });
      }
    } else if (role === "admin") {
      // Admin moderation controls (flag issues / notes — never alters paymentStatus)
      if (typeof body.isFlagged === "boolean") {
        updates.isFlagged = body.isFlagged;
      }
      if (typeof body.adminNote === "string") {
        updates.adminNote = body.adminNote.trim();
      }
    }

    await db.collection("bookings").updateOne({ _id: objectId }, { $set: updates });

    if (typeof updates.status === "string" && updates.status !== booking.status) {
      const nextStatus = updates.status;
      const pkgTitle = String(booking.packageTitle || "your catering booking");
      const statusCopy: Record<string, { title: string; message: string; type: "booking_confirmed" | "booking_rejected" | "booking_status" }> = {
        confirmed: {
          title: "Booking Accepted & Confirmed",
          message: `Your booking for ${pkgTitle} has been accepted! No payment is required until after the event.`,
          type: "booking_confirmed",
        },
        rejected: {
          title: "Booking Request Rejected",
          message: `Unfortunately, your request for ${pkgTitle} could not be accepted. Please explore other packages.`,
          type: "booking_rejected",
        },
        preparation: {
          title: "Event Preparation Started",
          message: `Your caterer has started preparing for ${pkgTitle}.`,
          type: "booking_status",
        },
        in_progress: {
          title: "Event Service In Progress",
          message: `Catering service for ${pkgTitle} is currently underway.`,
          type: "booking_status",
        },
        completed: {
          title: "Event Completed — Payment Ready",
          message: `${pkgTitle} has been marked Completed. You can now settle the full amount securely via Stripe.`,
          type: "booking_status",
        },
        cancelled: {
          title: "Booking Cancelled",
          message: `Your booking for ${pkgTitle} has been cancelled.`,
          type: "booking_status",
        },
      };

      const info = statusCopy[nextStatus];
      if (info && booking.customerEmail) {
        await createNotification({
          userEmail: String(booking.customerEmail),
          title: info.title,
          message: info.message,
          type: info.type,
          link: `/dashboard/bookings/${id}`,
        });
      }
    }

    return NextResponse.json({
      booking: { ...booking, ...updates, _id: String(booking._id) },
    });
  } catch (err) {
    console.error("PATCH /api/bookings/[id] error:", err);
    return NextResponse.json({ error: "Failed to update booking." }, { status: 500 });
  }
}
