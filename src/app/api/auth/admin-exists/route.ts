import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const db = await getDb();
    const adminUser =
      (await db.collection("user").findOne({ role: "admin" })) ||
      (await db.collection("users").findOne({ role: "admin" }));

    return NextResponse.json({
      hasAdmin: Boolean(adminUser),
    });
  } catch (error) {
    console.error("Error checking admin existence:", error);
    return NextResponse.json({
      hasAdmin: false,
    });
  }
}
