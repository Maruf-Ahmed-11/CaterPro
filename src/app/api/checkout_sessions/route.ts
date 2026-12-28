import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { getStripeClient } from "@/lib/stripe";
import { getServerAuth } from "@/lib/core/server";
import { SAMPLE_BOOKINGS } from "@/lib/sample-data";

export async function POST(req: Request) {
  try {
    const stripe = getStripeClient();

    const headersList = await headers();
    const rawOrigin =
      headersList.get("origin") ||
      process.env.BETTER_AUTH_URL ||
      process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
      "http://localhost:3000";
    const cleanOrigin = rawOrigin.replace(/\/$/, "");

    const session = await getServerAuth();
    const user = session?.user;

    let bookingId = "";
    let packageTitle = "";
    let amount = 0;

    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const body = await req.json().catch(() => ({}));
      bookingId = String(body.bookingId || "").trim();
      packageTitle = String(body.packageTitle || "").trim();
      amount = Number(body.amount || 0);
    } else if (
      contentType.includes("application/x-www-form-urlencoded") ||
      contentType.includes("multipart/form-data")
    ) {
      const formData = await req.formData().catch(() => null);
      if (formData) {
        bookingId = String(formData.get("bookingId") || "").trim();
        packageTitle = String(formData.get("packageTitle") || "").trim();
        amount = Number(formData.get("amount") || 0);
      }
    }

    // Fall back to sample booking lookup when only bookingId is passed
    if (bookingId && (!packageTitle || !amount)) {
      const sample = SAMPLE_BOOKINGS.find((b) => b._id === bookingId);
      if (sample) {
        packageTitle = packageTitle || sample.packageTitle;
        amount = amount || sample.totalAmount;
      }
    }

    if (!bookingId || !packageTitle || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Valid bookingId, packageTitle, and positive amount are required." },
        { status: 400 }
      );
    }

    const unitAmount = Math.round(amount * 100);

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: user?.email || undefined,
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `${packageTitle} (Booking #${bookingId})`,
              description: "Full catering service payment after event completion.",
            },
            unit_amount: unitAmount,
          },
          quantity: 1,
        },
      ],
      metadata: {
        bookingId,
        packageTitle,
        userId: user?.id || "",
        userEmail: user?.email || "",
        integration_identifier: "caterpro_web_001",
      },
      client_reference_id: bookingId,
      success_url: `${cleanOrigin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${cleanOrigin}/cancel?booking_id=${encodeURIComponent(bookingId)}`,
    });

    if (contentType.includes("application/json")) {
      return NextResponse.json({
        url: checkoutSession.url,
        sessionId: checkoutSession.id,
      });
    }

    return NextResponse.redirect(checkoutSession.url as string, 303);
  } catch (err: unknown) {
    console.error("Error creating Stripe checkout session:", err);
    const message = err instanceof Error ? err.message : "Failed to start checkout.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
