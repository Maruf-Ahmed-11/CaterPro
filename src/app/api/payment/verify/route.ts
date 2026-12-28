import crypto from "crypto";
import { NextResponse } from "next/server";
import { getStripeClient } from "@/lib/stripe";
import { getServerAuth } from "@/lib/core/server";
import { getDb } from "@/lib/db";
import { createNotification } from "@/lib/notifications";
import { toObjectId } from "@/lib/serialize";

export async function POST(req: Request) {
  try {
    const stripe = getStripeClient();
    const body = await req.json().catch(() => ({}));
    const sessionId = String(body.sessionId || "").trim();

    if (!sessionId) {
      return NextResponse.json(
        { error: "sessionId is required." },
        { status: 400 }
      );
    }

    // 1. Retrieve session directly from Stripe
    const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["payment_intent"],
    });

    if (!checkoutSession || checkoutSession.payment_status !== "paid") {
      return NextResponse.json(
        {
          error: "Payment has not been completed on Stripe.",
          paymentStatus: checkoutSession?.payment_status,
        },
        { status: 400 }
      );
    }

    // 2. Anti-spoofing check against currently authenticated user
    const authSession = await getServerAuth();
    const currentEmail = (authSession?.user?.email || "").toLowerCase().trim();
    const sessionEmail = (
      checkoutSession.customer_email ||
      checkoutSession.metadata?.userEmail ||
      checkoutSession.customer_details?.email ||
      ""
    )
      .toLowerCase()
      .trim();

    if (currentEmail && sessionEmail && currentEmail !== sessionEmail) {
      return NextResponse.json(
        { error: "Forbidden: This checkout session belongs to another account." },
        { status: 403 }
      );
    }

    const effectiveEmail = sessionEmail || currentEmail;
    const bookingId = checkoutSession.metadata?.bookingId || "";
    const packageTitle = checkoutSession.metadata?.packageTitle || "Catering Booking";
    const paymentIntentId =
      typeof checkoutSession.payment_intent === "string"
        ? checkoutSession.payment_intent
        : checkoutSession.payment_intent?.id || checkoutSession.id;
    const amount = (checkoutSession.amount_total || 0) / 100;
    const currency = (checkoutSession.currency || "bdt").toUpperCase();

    const db = await getDb();
    const paymentsCollection = db.collection("payments");
    const bookingsCollection = db.collection("bookings");

    // 3. Atomic anti-replay & duplicate-booking guard
    const uniqueTransactionId = `CP-TXN-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
    const paymentRecord = {
      transactionId: uniqueTransactionId,
      sessionId: checkoutSession.id,
      paymentIntentId,
      bookingId,
      packageTitle,
      userId: checkoutSession.metadata?.userId || authSession?.user?.id || "",
      userEmail: effectiveEmail,
      customerEmail:
        checkoutSession.customer_details?.email ||
        checkoutSession.customer_email ||
        effectiveEmail,
      amount,
      currency,
      paymentMethod: "Stripe Checkout",
      paymentStatus: "paid",
      paidAt: new Date(),
    };

    const existingPayment = await paymentsCollection.findOne({ sessionId });
    if (existingPayment) {
      if (
        existingPayment.userEmail &&
        currentEmail &&
        String(existingPayment.userEmail).toLowerCase() !== currentEmail
      ) {
        return NextResponse.json(
          { error: "Conflict: Checkout session was already redeemed by another user." },
          { status: 409 }
        );
      }

      return NextResponse.json({
        success: true,
        alreadyVerified: true,
        message: "Payment already verified.",
        transactionId: existingPayment.transactionId || existingPayment.paymentIntentId,
        bookingId: existingPayment.bookingId || bookingId,
        packageTitle: existingPayment.packageTitle || packageTitle,
        paymentIntentId: existingPayment.paymentIntentId || paymentIntentId,
        amount: existingPayment.amount ?? amount,
        currency: existingPayment.currency || currency,
        status: "paid",
      });
    }

    // Prevent multiple successful payments against the same booking (e.g. two checkout tabs)
    if (bookingId) {
      const existingPaidForBooking = await paymentsCollection.findOne({
        bookingId,
        paymentStatus: "paid",
      });
      if (existingPaidForBooking) {
        return NextResponse.json(
          {
            error: "A successful payment has already been recorded for this booking.",
            bookingId,
            transactionId:
              existingPaidForBooking.transactionId ||
              existingPaidForBooking.paymentIntentId,
          },
          { status: 409 }
        );
      }
    }

    // 4. Atomically insert only if sessionId does not exist yet
    const upsertResult = await paymentsCollection.updateOne(
      { sessionId },
      { $setOnInsert: paymentRecord },
      { upsert: true }
    );
    const alreadyVerified = upsertResult.upsertedCount === 0;

    // 5. Update matching booking document in MongoDB (server-verified only)
    if (bookingId) {
      const bookingObjectId = toObjectId(bookingId);
      if (bookingObjectId) {
        await bookingsCollection.updateOne(
          { _id: bookingObjectId },
          {
            $set: {
              paymentStatus: "paid",
              paymentIntentId,
              transactionId: uniqueTransactionId,
              paidAt: new Date(),
            },
          }
        );

        if (!alreadyVerified) {
          const bookingDoc = await bookingsCollection.findOne({ _id: bookingObjectId });
          await Promise.all([
            createNotification({
              userEmail: effectiveEmail,
              title: "Payment Successful",
              message: `Your payment of ৳${amount.toLocaleString()} ${currency} for ${packageTitle} has been verified (Tx: ${uniqueTransactionId}).`,
              type: "payment_success",
              link: `/dashboard/bookings/${bookingId}`,
            }),
            bookingDoc?.managerEmail
              ? createNotification({
                  userEmail: String(bookingDoc.managerEmail),
                  title: "Payment Received",
                  message: `Customer settled ৳${amount.toLocaleString()} ${currency} for ${packageTitle}.`,
                  type: "payment_success",
                  link: `/dashboard/manager/payments`,
                })
              : Promise.resolve(),
          ]);
        }
      }
    }

    return NextResponse.json({
      success: true,
      alreadyVerified,
      message: alreadyVerified
        ? "Payment already verified."
        : "Payment verified and booking marked as Paid!",
      transactionId: uniqueTransactionId,
      bookingId,
      packageTitle,
      paymentIntentId,
      amount,
      currency,
      status: "paid",
    });
  } catch (err: unknown) {
    console.error("Payment verification error:", err);
    const message = err instanceof Error ? err.message : "Payment verification failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("session_id");

  if (!sessionId) {
    return NextResponse.json(
      { error: "session_id parameter is required." },
      { status: 400 }
    );
  }

  const fakeReq = new Request(req.url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId }),
  });

  return POST(fakeReq);
}
