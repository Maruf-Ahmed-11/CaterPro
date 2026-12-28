import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { toObjectId } from "@/lib/serialize";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const packageId = searchParams.get("packageId")?.trim();
    const filter = packageId ? { packageId } : {};

    const db = await getDb();
    const docs = await db
      .collection("reviews")
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      reviews: docs.map((d) => ({ ...d, _id: String(d._id) })),
    });
  } catch (err) {
    console.error("GET /api/reviews error:", err);
    return NextResponse.json({ error: "Failed to load reviews." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await requireRole(["customer"]);
    if (!authResult.ok) return authResult.response;
    const { user } = authResult;

    const body = await req.json().catch(() => ({}));
    const bookingId = String(body.bookingId || "").trim();
    const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating || 5))));
    const comment = String(body.comment || "").trim();

    if (!bookingId || !comment) {
      return NextResponse.json(
        { error: "Booking ID and review comment are required." },
        { status: 400 }
      );
    }

    const bookingObjectId = toObjectId(bookingId);
    if (!bookingObjectId) {
      return NextResponse.json({ error: "Invalid booking ID." }, { status: 400 });
    }

    const db = await getDb();
    const booking = await db.collection("bookings").findOne({ _id: bookingObjectId });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    if (String(booking.customerEmail || "").toLowerCase() !== user.email.toLowerCase()) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    if (booking.paymentStatus !== "paid") {
      return NextResponse.json(
        { error: "Reviews can only be submitted after payment is completed." },
        { status: 400 }
      );
    }

    if (booking.reviewSubmitted) {
      return NextResponse.json(
        { error: "You have already reviewed this booking." },
        { status: 409 }
      );
    }

    const packageId = String(booking.packageId);
    const reviewDoc = {
      packageId,
      bookingId,
      customerName: user.name || user.email,
      customerEmail: user.email.toLowerCase(),
      rating,
      comment,
      createdAt: new Date(),
    };

    const insertRes = await db.collection("reviews").insertOne(reviewDoc);
    await db
      .collection("bookings")
      .updateOne({ _id: bookingObjectId }, { $set: { reviewSubmitted: true } });

    // Recalculate package rating & review count
    const pkgObjectId = toObjectId(packageId);
    if (pkgObjectId) {
      const allReviews = await db
        .collection("reviews")
        .find({ packageId })
        .toArray();
      const reviewCount = allReviews.length;
      const avgRating =
        reviewCount > 0
          ? Number(
              (
                allReviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) /
                reviewCount
              ).toFixed(1)
            )
          : 0;
      await db
        .collection("packages")
        .updateOne({ _id: pkgObjectId }, { $set: { rating: avgRating, reviewCount } });
    }

    return NextResponse.json(
      { review: { ...reviewDoc, _id: String(insertRes.insertedId) } },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/reviews error:", err);
    return NextResponse.json({ error: "Failed to submit review." }, { status: 500 });
  }
}
