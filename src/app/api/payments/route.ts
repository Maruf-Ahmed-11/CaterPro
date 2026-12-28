import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";

export async function GET() {
  try {
    const authResult = await requireAuth();
    if (!authResult.ok) return authResult.response;
    const { user } = authResult;

    const db = await getDb();
    let paymentsDocs;

    if (user.role === "admin") {
      const [rawPayments, allBookings] = await Promise.all([
        db.collection("payments").find({}).sort({ paidAt: -1 }).toArray(),
        db.collection("bookings").find({}).toArray(),
      ]);

      const bookingMap = new Map(allBookings.map((b) => [String(b._id), b]));

      const enriched = rawPayments.map((p) => {
        const booking = bookingMap.get(String(p.bookingId || ""));
        const rawStatus = String(p.paymentStatus || p.status || "paid").toLowerCase();
        const paymentStatus =
          rawStatus === "succeeded" || rawStatus === "paid"
            ? "paid"
            : rawStatus === "pending" ||
                rawStatus === "failed" ||
                rawStatus === "refunded"
              ? rawStatus
              : "paid";

        return {
          ...p,
          _id: String(p._id),
          packageTitle: p.packageTitle || booking?.packageTitle || "Catering Booking",
          customerName:
            booking?.customerName || p.customerName || p.customerEmail || p.userEmail || "Customer",
          customerEmail:
            p.customerEmail || p.userEmail || booking?.customerEmail || "",
          customerPhone: booking?.customerPhone || "",
          managerName: booking?.managerName || "Catering Manager",
          managerEmail: booking?.managerEmail || "",
          eventDate: booking?.eventDate || "",
          paymentMethod: p.paymentMethod || "Stripe Checkout",
          paymentStatus,
        };
      });

      return NextResponse.json({ payments: enriched });
    } else if (user.role === "manager") {
      // Managers see payments linked to bookings belonging to their packages
      const managerBookings = await db
        .collection("bookings")
        .find({ managerEmail: user.email.toLowerCase() })
        .toArray();
      const bookingMap = new Map(
        managerBookings.map((b) => [String(b._id), b])
      );
      const bookingIds = Array.from(bookingMap.keys());

      const rawPayments =
        bookingIds.length > 0
          ? await db
              .collection("payments")
              .find({ bookingId: { $in: bookingIds } })
              .sort({ paidAt: -1 })
              .toArray()
          : [];

      const enriched = rawPayments.map((p) => {
        const booking = bookingMap.get(String(p.bookingId || ""));
        return {
          ...p,
          _id: String(p._id),
          customerName: booking?.customerName || p.customerEmail || p.userEmail || "Customer",
          paymentMethod: p.paymentMethod || "Stripe Checkout",
        };
      });

      return NextResponse.json({ payments: enriched });
    } else {
      paymentsDocs = await db
        .collection("payments")
        .find({ userEmail: user.email.toLowerCase() })
        .sort({ paidAt: -1 })
        .toArray();
    }

    return NextResponse.json({
      payments: paymentsDocs.map((d) => ({
        ...d,
        _id: String(d._id),
        customerName: d.customerName || d.customerEmail || d.userEmail || "Customer",
        paymentMethod: d.paymentMethod || "Stripe Checkout",
      })),
    });
  } catch (err) {
    console.error("GET /api/payments error:", err);
    return NextResponse.json(
      { error: "Failed to load payment history." },
      { status: 500 }
    );
  }
}
