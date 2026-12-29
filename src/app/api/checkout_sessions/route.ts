import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { getStripeClient } from "@/lib/stripe";
import { requireAuth } from "@/lib/rbac";
import { getDb } from "@/lib/db";
import { toObjectId } from "@/lib/serialize";

export async function POST(req: Request) {
  try {
    const stripe = getStripeClient();

    const headersList = await headers();
    const rawOrigin =
      headersList.get("origin") ||
      process.env.BETTER_AUTH_URL ||
      process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "");
    const cleanOrigin = rawOrigin.replace(/\/$/, "");
    if (!cleanOrigin) {
      return NextResponse.json(
        { error: "Application origin URL is not configured." },
        { status: 500 }
      );
    }

    const authResult = await requireAuth();
    if (!authResult.ok) return authResult.response;
    const { user } = authResult;

    const body = await req.json().catch(() => ({}));
    const bookingId = String(body.bookingId || "").trim();
    const bookingObjectId = toObjectId(bookingId);
    if (!bookingObjectId) {
      return NextResponse.json(
        { error: "Valid bookingId is required." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const booking = await db.collection("bookings").findOne({ _id: bookingObjectId });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const role = String(user.role || "customer").toLowerCase();
    if (
      role !== "admin" &&
      String(booking.customerEmail || "").toLowerCase() !== user.email.toLowerCase()
    ) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    if (booking.status !== "completed") {
      return NextResponse.json(
        { error: "Payment is only available after the booking is marked Completed." },
        { status: 400 }
      );
    }

    if (booking.paymentStatus === "paid") {
      return NextResponse.json(
        { error: "This booking has already been paid." },
        { status: 400 }
      );
    }

    // Extra guard: reject if a verified paid transaction already exists for this booking
    const existingPaid = await db.collection("payments").findOne({
      bookingId,
      paymentStatus: "paid",
    });
    if (existingPaid) {
      return NextResponse.json(
        { error: "A successful payment already exists for this booking." },
        { status: 409 }
      );
    }

    const packageTitle = String(booking.packageTitle || "Catering Service");
    const guestCount = Number(booking.guestCount || 0);

    // Recompute authoritative total strictly from MongoDB package price × guest count
    const pkgObjectId = toObjectId(String(booking.packageId || ""));
    const pkgDoc = pkgObjectId
      ? await db.collection("packages").findOne({ _id: pkgObjectId })
      : null;
    const unitPricePerGuest = pkgDoc
      ? Number(pkgDoc.pricePerGuest || 0)
      : guestCount > 0
        ? Number(booking.totalAmount || 0) / guestCount
        : 0;
    const amount = Math.round(unitPricePerGuest * guestCount);

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Invalid booking amount." },
        { status: 400 }
      );
    }

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: user.email,
      line_items: [
        {
          price_data: {
            currency: "bdt",
            product_data: {
              name: `${packageTitle} (Booking #${bookingId})`,
              description: `${guestCount} guests × ${unitPricePerGuest.toLocaleString()} BDT per person.`,
            },
            unit_amount: Math.round(amount * 100),
          },
          quantity: 1,
        },
      ],
      metadata: {
        bookingId,
        packageTitle,
        userId: user.id || "",
        userEmail: user.email,
        integration_identifier: "caterpro_web_001",
      },
      client_reference_id: bookingId,
      success_url: `${cleanOrigin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${cleanOrigin}/cancel?booking_id=${encodeURIComponent(bookingId)}`,
    });

    return NextResponse.json({
      url: checkoutSession.url,
      sessionId: checkoutSession.id,
    });
  } catch (err: unknown) {
    console.error("Error creating Stripe checkout session:", err);
    const message = err instanceof Error ? err.message : "Failed to start checkout.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
