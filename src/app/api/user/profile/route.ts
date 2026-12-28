import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";

export async function GET() {
  try {
    const authResult = await requireAuth();
    if (!authResult.ok) return authResult.response;
    const { user } = authResult;

    const db = await getDb();
    const doc = await db.collection("user").findOne(
      {
        email: {
          $regex: new RegExp(
            `^${user.email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
            "i"
          ),
        },
      },
      {
        projection: {
          name: 1,
          email: 1,
          image: 1,
          role: 1,
          phone: 1,
          bio: 1,
          businessName: 1,
          businessDescription: 1,
          businessPhone: 1,
          businessAddress: 1,
          businessImage: 1,
        },
      }
    );

    if (!doc) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    return NextResponse.json({
      profile: { ...doc, _id: String(doc._id) },
    });
  } catch (err) {
    console.error("GET /api/user/profile error:", err);
    return NextResponse.json(
      { error: "Failed to load profile." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const authResult = await requireAuth();
    if (!authResult.ok) return authResult.response;
    const { user } = authResult;

    const body = await req.json().catch(() => ({}));
    const updates: Record<string, unknown> = { updatedAt: new Date() };

    if (typeof body.name === "string" && body.name.trim()) {
      updates.name = body.name.trim();
    }
    if (typeof body.image === "string") {
      updates.image = body.image.trim();
    }
    if (typeof body.phone === "string") {
      updates.phone = body.phone.trim();
    }
    if (typeof body.bio === "string") {
      updates.bio = body.bio.trim();
    }

    // Business fields (never allows role tampering)
    if (typeof body.businessName === "string") {
      updates.businessName = body.businessName.trim();
    }
    if (typeof body.businessDescription === "string") {
      updates.businessDescription = body.businessDescription.trim();
    }
    if (typeof body.businessPhone === "string") {
      updates.businessPhone = body.businessPhone.trim();
    }
    if (typeof body.businessAddress === "string") {
      updates.businessAddress = body.businessAddress.trim();
    }
    if (typeof body.businessImage === "string") {
      updates.businessImage = body.businessImage.trim();
    }

    const db = await getDb();
    await db.collection("user").updateOne(
      {
        email: {
          $regex: new RegExp(
            `^${user.email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
            "i"
          ),
        },
      },
      { $set: updates }
    );

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully!",
    });
  } catch (err) {
    console.error("PATCH /api/user/profile error:", err);
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}
