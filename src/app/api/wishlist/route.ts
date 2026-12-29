import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { toObjectId } from "@/lib/serialize";

export async function GET() {
  try {
    const authResult = await requireAuth();
    if (!authResult.ok) return authResult.response;
    const email = authResult.user.email.toLowerCase();

    const db = await getDb();
    const wishlistDocs = await db
      .collection("wishlist")
      .find({ userEmail: email })
      .sort({ createdAt: -1 })
      .toArray();

    const packageIds = wishlistDocs
      .map((d) => toObjectId(String(d.packageId || "")))
      .filter((id): id is NonNullable<typeof id> => Boolean(id));

    const packages =
      packageIds.length > 0
        ? await db
            .collection("packages")
            .find({ _id: { $in: packageIds }, isArchived: { $ne: true } })
            .toArray()
        : [];

    return NextResponse.json({
      wishlistIds: wishlistDocs.map((d) => String(d.packageId)),
      packages: packages.map((p) => ({ ...p, _id: String(p._id) })),
    });
  } catch (err) {
    console.error("GET /api/wishlist error:", err);
    return NextResponse.json(
      { error: "Failed to load wishlist." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await requireAuth();
    if (!authResult.ok) return authResult.response;
    const email = authResult.user.email.toLowerCase();

    const body = await req.json().catch(() => ({}));
    const packageId = String(body.packageId || "").trim();
    if (!packageId || !toObjectId(packageId)) {
      return NextResponse.json(
        { error: "Valid packageId is required." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const col = db.collection("wishlist");
    const existing = await col.findOne({ userEmail: email, packageId });

    if (existing) {
      await col.deleteOne({ _id: existing._id });
      return NextResponse.json({ saved: false, packageId });
    }

    await col.insertOne({
      userEmail: email,
      packageId,
      createdAt: new Date(),
    });

    return NextResponse.json({ saved: true, packageId }, { status: 201 });
  } catch (err) {
    console.error("POST /api/wishlist error:", err);
    return NextResponse.json(
      { error: "Failed to update wishlist." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const authResult = await requireAuth();
    if (!authResult.ok) return authResult.response;
    const email = authResult.user.email.toLowerCase();

    const { searchParams } = new URL(req.url);
    const packageId = searchParams.get("packageId")?.trim() || "";
    if (!packageId) {
      return NextResponse.json(
        { error: "packageId query param is required." },
        { status: 400 }
      );
    }

    const db = await getDb();
    await db.collection("wishlist").deleteOne({ userEmail: email, packageId });
    return NextResponse.json({ saved: false, packageId });
  } catch (err) {
    console.error("DELETE /api/wishlist error:", err);
    return NextResponse.json(
      { error: "Failed to remove from wishlist." },
      { status: 500 }
    );
  }
}
