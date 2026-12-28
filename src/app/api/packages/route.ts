import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireRole } from "@/lib/rbac";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category")?.trim();
    const managerEmail = searchParams.get("managerEmail")?.trim();
    const q = searchParams.get("q")?.trim();

    const includeArchived = searchParams.get("includeArchived") === "true";

    const filter: Record<string, unknown> = {};
    if (!managerEmail && !includeArchived) {
      filter.isArchived = { $ne: true };
    }
    if (category && category !== "All") {
      filter.category = category;
    }
    if (managerEmail) {
      filter.managerEmail = managerEmail.toLowerCase();
    }
    if (q) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { title: regex },
        { shortDescription: regex },
        { category: regex },
        { managerName: regex },
      ];
    }

    const db = await getDb();
    const docs = await db
      .collection("packages")
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();

    const packages = docs.map((d) => ({ ...d, _id: String(d._id) }));
    return NextResponse.json({ packages });
  } catch (err) {
    console.error("GET /api/packages error:", err);
    return NextResponse.json({ error: "Failed to load packages." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await requireRole(["manager", "admin"]);
    if (!authResult.ok) return authResult.response;
    const { user } = authResult;

    const body = await req.json().catch(() => ({}));
    const title = String(body.title || "").trim();
    const category = String(body.category || "").trim();
    const pricePerGuest = Number(body.pricePerGuest || 0);
    const minGuests = Number(body.minGuests || 10);
    const maxGuests = Number(body.maxGuests || 500);
    const shortDescription = String(body.shortDescription || "").trim();
    const description = String(body.description || shortDescription).trim();
    const image = String(body.image || "").trim();
    const menuItems = Array.isArray(body.menuItems)
      ? body.menuItems.map((i: unknown) => String(i).trim()).filter(Boolean)
      : String(body.menuItems || "")
          .split(/\r?\n|,/)
          .map((i) => i.trim())
          .filter(Boolean);
    const highlights = Array.isArray(body.highlights)
      ? body.highlights.map((i: unknown) => String(i).trim()).filter(Boolean)
      : String(body.highlights || "")
          .split(/\r?\n/)
          .map((i) => i.trim())
          .filter(Boolean);

    if (!title || !category || !Number.isFinite(pricePerGuest) || pricePerGuest <= 0) {
      return NextResponse.json(
        { error: "Title, category, and positive price per guest are required." },
        { status: 400 }
      );
    }

    const doc = {
      title,
      category,
      pricePerGuest,
      basePrice: pricePerGuest * Math.max(1, minGuests),
      minGuests: Math.max(1, minGuests),
      maxGuests: Math.max(minGuests, maxGuests),
      shortDescription: shortDescription || title,
      description: description || shortDescription || title,
      menuItems,
      highlights,
      image:
        image ||
        "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=80",
      managerName: user.name || user.email,
      managerEmail: user.email.toLowerCase(),
      rating: 0,
      reviewCount: 0,
      isAvailable: body.isAvailable !== false,
      createdAt: new Date(),
    };

    const db = await getDb();
    const result = await db.collection("packages").insertOne(doc);
    return NextResponse.json(
      { package: { ...doc, _id: String(result.insertedId) } },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/packages error:", err);
    return NextResponse.json({ error: "Failed to create package." }, { status: 500 });
  }
}
