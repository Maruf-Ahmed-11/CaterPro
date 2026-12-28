import { getDb } from "@/lib/db";

export type NotificationType =
  | "booking_submitted"
  | "booking_confirmed"
  | "booking_rejected"
  | "booking_status"
  | "payment_success"
  | "info";

export async function createNotification(input: {
  userEmail: string;
  title: string;
  message: string;
  type: NotificationType;
  link?: string;
}): Promise<void> {
  const email = input.userEmail.trim().toLowerCase();
  if (!email) return;

  try {
    const db = await getDb();
    await db.collection("notifications").insertOne({
      userEmail: email,
      title: input.title,
      message: input.message,
      type: input.type,
      link: input.link || "/dashboard",
      read: false,
      createdAt: new Date(),
    });
  } catch (err) {
    // Notification failures must never block primary booking/payment operations
    console.error("createNotification error:", err);
  }
}
