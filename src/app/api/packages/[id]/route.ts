import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { toObjectId } from "@/lib/serialize";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const objectId = toObjectId(id);
    if (!objectId) {
      return NextResponse.json({ error: "Invalid package ID." }, { status: 400 });
    }

    const db = await getDb();
    const doc = await db.collection("packages").findOne({ _id: objectId });
    if (!doc) {
      return NextResponse.json({ error: "Package not found." }, { status: 404 });
    }

    const reviewDocs = await db
      .collection("reviews")
      .find({ packageId: id })
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      package: { ...doc, _id: String(doc._id) },
      reviews: reviewDocs.map((r) => ({ ...r, _id: String(r._id) })),
    });
  } catch (err) {
    console.error("GET /api/packages/[id] error:", err);
    return NextResponse.json({ error: "Failed to load package." }, { status: 500 });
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
      return NextResponse.json({ error: "Invalid package ID." }, { status: 400 });
    }

    const db = await getDb();
    const existing = await db.collection("packages").findOne({ _id: objectId });
    if (!existing) {
      return NextResponse.json({ error: "Package not found." }, { status: 404 });
    }

    if (
      role !== "admin" &&
      String(existing.managerEmail || "").toLowerCase() !== user.email.toLowerCase()
    ) {
      return NextResponse.json({ error: "Not authorized to edit this package." }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const title = String(body.title ?? existing.title ?? "").trim();
    const category = String(body.category ?? existing.category ?? "").trim();
    const pricePerGuest = Number(body.pricePerGuest ?? existing.pricePerGuest ?? 0);
    const minGuests = Math.max(1, Number(body.minGuests ?? existing.minGuests ?? 10));
    const maxGuests = Math.max(minGuests, Number(body.maxGuests ?? existing.maxGuests ?? 500));
    const shortDescription = String(body.shortDescription ?? existing.shortDescription ?? "").trim();
    const description = String(body.description ?? shortDescription).trim();
    const image = String(body.image ?? existing.image ?? "").trim();
    const isAvailable =
      typeof body.isAvailable === "boolean" ? body.isAvailable : Boolean(existing.isAvailable ?? true);

    const menuItems =
      body.menuItems === undefined
        ? existing.menuItems || []
        : Array.isArray(body.menuItems)
          ? body.menuItems.map((i: unknown) => String(i).trim()).filter(Boolean)
          : String(body.menuItems)
              .split(/\r?\n|,/)
              .map((i) => i.trim())
              .filter(Boolean);

    const highlights =
      body.highlights === undefined
        ? existing.highlights || []
        : Array.isArray(body.highlights)
          ? body.highlights.map((i: unknown) => String(i).trim()).filter(Boolean)
          : String(body.highlights)
              .split(/\r?\n/)
              .map((i) => i.trim())
              .filter(Boolean);

    if (!title || !category || !Number.isFinite(pricePerGuest) || pricePerGuest <= 0) {
      return NextResponse.json(
        { error: "Title, category, and positive price per guest are required." },
        { status: 400 }
      );
    }

    const updates = {
      title,
      category,
      pricePerGuest,
      basePrice: pricePerGuest * minGuests,
      minGuests,
      maxGuests,
      shortDescription: shortDescription || title,
      description: description || shortDescription || title,
      menuItems,
      highlights,
      image:
        image ||
        "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=80",
      isAvailable,
      updatedAt: new Date(),
    };

    await db.collection("packages").updateOne({ _id: objectId }, { $set: updates });

    return NextResponse.json({
      package: { ...existing, ...updates, _id: String(existing._id) },
    });
  } catch (err) {
    console.error("PATCH /api/packages/[id] error:", err);
    return NextResponse.json({ error: "Failed to update package." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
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
      return NextResponse.json({ error: "Invalid package ID." }, { status: 400 });
    }

    const db = await getDb();
    const pkg = await db.collection("packages").findOne({ _id: objectId });
    if (!pkg) {
      return NextResponse.json({ error: "Package not found." }, { status: 404 });
    }

    if (
      role !== "admin" &&
      String(pkg.managerEmail || "").toLowerCase() !== user.email.toLowerCase()
    ) {
      return NextResponse.json({ error: "Not authorized to delete this package." }, { status: 403 });
    }

    const bookingCount = await db
      .collection("bookings")
      .countDocuments({ packageId: id });

    if (bookingCount > 0) {
      // Preserve historical booking records by archiving instead of hard-deleting
      await db.collection("packages").updateOne(
        { _id: objectId },
        {
          $set: {
            isAvailable: false,
            isArchived: true,
            archivedAt: new Date(),
          },
        }
      );
      return NextResponse.json({
        success: true,
        archived: true,
        message: `Package has ${bookingCount} existing booking(s), so it was archived to preserve historical records and hidden from new bookings.`,
      });
    }

    await db.collection("packages").deleteOne({ _id: objectId });
    return NextResponse.json({
      success: true,
      archived: false,
      message: "Package deleted permanently.",
    });
  } catch (err) {
    console.error("DELETE /api/packages/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete package." }, { status: 500 });
  }
}
