import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { toObjectId } from "@/lib/serialize";

export async function GET() {
  try {
    const db = await getDb();
    const docs = await db
      .collection("categories")
      .find({})
      .sort({ name: 1 })
      .toArray();
    const categories = docs.map((d) => ({ ...d, _id: String(d._id) }));
    return NextResponse.json({ categories });
  } catch (err) {
    console.error("GET /api/categories error:", err);
    return NextResponse.json({ error: "Failed to load categories." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await requireRole(["admin"]);
    if (!authResult.ok) return authResult.response;

    const body = await req.json().catch(() => ({}));
    const name = String(body.name || "").trim();
    const description = String(body.description || "").trim();
    const image = String(body.image || "").trim();
    const icon = String(body.icon || "UtensilsCrossed").trim();
    if (!name) {
      return NextResponse.json({ error: "Category name is required." }, { status: 400 });
    }

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const db = await getDb();
    const existing = await db.collection("categories").findOne({ slug });
    if (existing) {
      return NextResponse.json({ error: "Category already exists." }, { status: 409 });
    }

    const doc = { name, slug, description, image, icon, createdAt: new Date() };
    const result = await db.collection("categories").insertOne(doc);
    return NextResponse.json(
      { category: { ...doc, _id: String(result.insertedId) } },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/categories error:", err);
    return NextResponse.json({ error: "Failed to create category." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const authResult = await requireRole(["admin"]);
    if (!authResult.ok) return authResult.response;

    const body = await req.json().catch(() => ({}));
    const id = String(body.id || "").trim();
    const objectId = toObjectId(id);
    if (!objectId) {
      return NextResponse.json({ error: "Valid category id is required." }, { status: 400 });
    }

    const name = String(body.name || "").trim();
    const description = String(body.description || "").trim();
    const image = String(body.image || "").trim();
    const icon = String(body.icon || "UtensilsCrossed").trim();
    if (!name) {
      return NextResponse.json({ error: "Category name is required." }, { status: 400 });
    }

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const db = await getDb();
    const updates = { name, slug, description, image, icon, updatedAt: new Date() };
    await db.collection("categories").updateOne({ _id: objectId }, { $set: updates });

    return NextResponse.json({
      category: { ...updates, _id: id },
    });
  } catch (err) {
    console.error("PATCH /api/categories error:", err);
    return NextResponse.json({ error: "Failed to update category." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const authResult = await requireRole(["admin"]);
    if (!authResult.ok) return authResult.response;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id") || "";
    const objectId = toObjectId(id);
    if (!objectId) {
      return NextResponse.json({ error: "Valid category id is required." }, { status: 400 });
    }

    const db = await getDb();
    await db.collection("categories").deleteOne({ _id: objectId });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/categories error:", err);
    return NextResponse.json({ error: "Failed to delete category." }, { status: 500 });
  }
}
