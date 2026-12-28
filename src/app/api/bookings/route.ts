import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { createNotification } from "@/lib/notifications";
import { requireAuth, requireRole } from "@/lib/rbac";
import { toObjectId } from "@/lib/serialize";

export async function GET() {
  try {
    const authResult = await requireAuth();
    if (!authResult.ok) return authResult.response;
    const { user } = authResult;
    const role = user.role;
    const email = user.email;

    const filter: Record<string, unknown> =
      role === "admin"
        ? {}
        : role === "manager"
          ? { managerEmail: email }
          : { customerEmail: email };

    const db = await getDb();
    const docs = await db
      .collection("bookings")
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      bookings: docs.map((d) => ({ ...d, _id: String(d._id) })),
    });
  } catch (err) {
    console.error("GET /api/bookings error:", err);
    return NextResponse.json({ error: "Failed to load bookings." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await requireRole(["customer"]);
    if (!authResult.ok) return authResult.response;
    const { user } = authResult;

    const body = await req.json().catch(() => ({}));
    const packageId = String(body.packageId || "").trim();
    const eventDate = String(body.eventDate || "").trim();
    const eventLocation = String(body.eventLocation || "").trim();
    const guestCount = Number(body.guestCount || 0);
    const specialRequirements = String(body.specialRequirements || "").trim();
    const customerPhone = String(body.customerPhone || "").trim();

    if (!packageId || !eventDate || !eventLocation || !Number.isFinite(guestCount) || guestCount <= 0) {
      return NextResponse.json(
        { error: "Package, event date, location, and guest count are required." },
        { status: 400 }
      );
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
      return NextResponse.json(
        { error: "Please provide a valid event date in YYYY-MM-DD format." },
        { status: 400 }
      );
    }
    const parsedDate = new Date(`${eventDate}T00:00:00Z`);
    const todayIso = new Date().toISOString().slice(0, 10);
    if (Number.isNaN(parsedDate.getTime()) || eventDate < todayIso) {
      return NextResponse.json(
        { error: "Event date cannot be in the past." },
        { status: 400 }
      );
    }

    if (eventLocation.length < 5) {
      return NextResponse.json(
        { error: "Event location must be at least 5 characters long." },
        { status: 400 }
      );
    }

    if (customerPhone) {
      const digitsOnly = customerPhone.replace(/\D/g, "");
      if (digitsOnly.length < 7 || digitsOnly.length > 15) {
        return NextResponse.json(
          { error: "Please provide a valid contact phone number." },
          { status: 400 }
        );
      }
    }

    if (!Number.isInteger(guestCount)) {
      return NextResponse.json(
        { error: "Guest count must be a whole number." },
        { status: 400 }
      );
    }

    const objectId = toObjectId(packageId);
    if (!objectId) {
      return NextResponse.json({ error: "Invalid package ID." }, { status: 400 });
    }

    const db = await getDb();
    const pkg = await db.collection("packages").findOne({ _id: objectId });
    if (!pkg) {
      return NextResponse.json({ error: "Selected package not found." }, { status: 404 });
    }

    if (pkg.isAvailable === false) {
      return NextResponse.json(
        { error: "This catering package is currently unavailable for booking." },
        { status: 400 }
      );
    }

    if (guestCount < Number(pkg.minGuests || 1) || guestCount > Number(pkg.maxGuests || 10000)) {
      return NextResponse.json(
        { error: `Guest count must be between ${pkg.minGuests} and ${pkg.maxGuests}.` },
        { status: 400 }
      );
    }

    const totalAmount = Math.round(Number(pkg.pricePerGuest) * guestCount);

    const doc = {
      packageId,
      packageTitle: String(pkg.title),
      category: String(pkg.category),
      customerName: user.name || user.email,
      customerEmail: user.email.toLowerCase(),
      customerPhone,
      managerName: String(pkg.managerName || ""),
      managerEmail: String(pkg.managerEmail || "").toLowerCase(),
      eventDate,
      eventLocation,
      guestCount,
      specialRequirements,
      totalAmount,
      status: "pending",
      paymentStatus: "unpaid",
      reviewSubmitted: false,
      createdAt: new Date(),
    };

    const result = await db.collection("bookings").insertOne(doc);
    const createdId = String(result.insertedId);

    await Promise.all([
      createNotification({
        userEmail: doc.customerEmail,
        title: "Booking Request Submitted",
        message: `Your request for ${doc.packageTitle} (${doc.guestCount} guests, ৳${doc.totalAmount.toLocaleString()} BDT) is pending manager review.`,
        type: "booking_submitted",
        link: `/dashboard/bookings/${createdId}`,
      }),
      createNotification({
        userEmail: doc.managerEmail,
        title: "New Booking Request",
        message: `${doc.customerName} requested ${doc.packageTitle} for ${doc.eventDate}.`,
        type: "booking_submitted",
        link: `/dashboard/manager/bookings`,
      }),
    ]);

    return NextResponse.json(
      { booking: { ...doc, _id: createdId } },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/bookings error:", err);
    return NextResponse.json({ error: "Failed to create booking." }, { status: 500 });
  }
}
