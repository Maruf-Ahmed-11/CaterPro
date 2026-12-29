import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireRole } from "@/lib/rbac";

export async function GET() {
  try {
    const authResult = await requireRole(["admin"]);
    if (!authResult.ok) return authResult.response;

    const db = await getDb();
    const bookingsCol = db.collection("bookings");
    const paymentsCol = db.collection("payments");
    const usersCol = db.collection("user");
    const packagesCol = db.collection("packages");

    const [
      managerBookings,
      monthlyRevenue,
      statusDistribution,
      popularPackages,
      awaitingPayment,
      bookingTotalsAgg,
      userCountsAgg,
      totalPackages,
    ] = await Promise.all([
      // 1. Total bookings & revenue per catering manager
      bookingsCol
        .aggregate([
          {
            $group: {
              _id: { $ifNull: ["$managerEmail", "unassigned"] },
              managerName: { $first: { $ifNull: ["$managerName", "Catering Manager"] } },
              totalBookings: { $sum: 1 },
              completedBookings: {
                $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
              },
              paidRevenue: {
                $sum: {
                  $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$totalAmount", 0],
                },
              },
            },
          },
          { $sort: { totalBookings: -1, paidRevenue: -1 } },
        ])
        .toArray(),

      // 2. Monthly revenue from verified payments
      paymentsCol
        .aggregate([
          {
            $match: {
              $or: [
                { paymentStatus: "paid" },
                { paymentStatus: { $exists: false } },
              ],
              paidAt: { $type: "date" },
            },
          },
          {
            $group: {
              _id: { $dateToString: { format: "%Y-%m", date: "$paidAt" } },
              revenue: { $sum: { $ifNull: ["$amount", 0] } },
              transactions: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ])
        .toArray(),

      // 3. Distribution of booking statuses
      bookingsCol
        .aggregate([
          {
            $group: {
              _id: { $ifNull: ["$status", "pending"] },
              count: { $sum: 1 },
              totalAmount: { $sum: { $ifNull: ["$totalAmount", 0] } },
            },
          },
          { $sort: { count: -1 } },
        ])
        .toArray(),

      // 4. Most popular catering packages
      bookingsCol
        .aggregate([
          {
            $group: {
              _id: { $ifNull: ["$packageId", "$packageTitle"] },
              packageTitle: { $first: { $ifNull: ["$packageTitle", "Catering Package"] } },
              category: { $first: { $ifNull: ["$category", "General"] } },
              bookingCount: { $sum: 1 },
              totalGuests: { $sum: { $ifNull: ["$guestCount", 0] } },
              grossValue: { $sum: { $ifNull: ["$totalAmount", 0] } },
            },
          },
          { $sort: { bookingCount: -1, totalGuests: -1 } },
          { $limit: 5 },
        ])
        .toArray(),

      // 5. Completed bookings awaiting customer payment
      bookingsCol
        .aggregate([
          { $match: { status: "completed", paymentStatus: "unpaid" } },
          {
            $project: {
              packageTitle: 1,
              customerName: 1,
              managerName: 1,
              eventDate: 1,
              totalAmount: 1,
            },
          },
          { $sort: { eventDate: 1 } },
        ])
        .toArray(),

      // 6. Platform-wide booking totals
      bookingsCol
        .aggregate([
          {
            $group: {
              _id: null,
              totalBookings: { $sum: 1 },
              completedEvents: {
                $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
              },
              paidRevenue: {
                $sum: {
                  $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$totalAmount", 0],
                },
              },
              awaitingPaymentAmount: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $eq: ["$status", "completed"] },
                        { $eq: ["$paymentStatus", "unpaid"] },
                      ],
                    },
                    "$totalAmount",
                    0,
                  ],
                },
              },
              awaitingPaymentCount: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $eq: ["$status", "completed"] },
                        { $eq: ["$paymentStatus", "unpaid"] },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
              openPipelineAmount: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $ne: ["$paymentStatus", "paid"] },
                        { $not: [{ $in: ["$status", ["completed", "cancelled", "rejected"]] }] },
                      ],
                    },
                    "$totalAmount",
                    0,
                  ],
                },
              },
            },
          },
        ])
        .toArray(),

      // 7. Role counts via aggregation
      usersCol
        .aggregate([
          {
            $group: {
              _id: { $toLower: { $ifNull: ["$role", "customer"] } },
              count: { $sum: 1 },
            },
          },
        ])
        .toArray(),

      packagesCol.countDocuments({ isArchived: { $ne: true } }),
    ]);

    const totals = bookingTotalsAgg[0] || {
      totalBookings: 0,
      completedEvents: 0,
      paidRevenue: 0,
      awaitingPaymentAmount: 0,
      awaitingPaymentCount: 0,
      openPipelineAmount: 0,
    };

    const roleMap = new Map(userCountsAgg.map((r) => [String(r._id), Number(r.count || 0)]));

    return NextResponse.json({
      platformStats: {
        totalCustomers: roleMap.get("customer") || 0,
        totalManagers: roleMap.get("manager") || 0,
        totalPackages,
        totalBookings: Number(totals.totalBookings || 0),
        completedEvents: Number(totals.completedEvents || 0),
        paidRevenue: Number(totals.paidRevenue || 0),
        awaitingPaymentAmount: Number(totals.awaitingPaymentAmount || 0),
        awaitingPaymentCount: Number(totals.awaitingPaymentCount || 0),
        openPipelineAmount: Number(totals.openPipelineAmount || 0),
      },
      managerBookings: managerBookings.map((m) => ({
        managerEmail: String(m._id),
        managerName: String(m.managerName || m._id),
        totalBookings: Number(m.totalBookings || 0),
        completedBookings: Number(m.completedBookings || 0),
        paidRevenue: Number(m.paidRevenue || 0),
      })),
      monthlyRevenue: monthlyRevenue.map((r) => ({
        month: String(r._id),
        revenue: Number(r.revenue || 0),
        transactions: Number(r.transactions || 0),
      })),
      statusDistribution: statusDistribution.map((s) => ({
        status: String(s._id),
        count: Number(s.count || 0),
        totalAmount: Number(s.totalAmount || 0),
      })),
      popularPackages: popularPackages.map((p) => ({
        packageId: String(p._id),
        packageTitle: String(p.packageTitle || "Catering Package"),
        category: String(p.category || ""),
        bookingCount: Number(p.bookingCount || 0),
        totalGuests: Number(p.totalGuests || 0),
        grossValue: Number(p.grossValue || 0),
      })),
      awaitingPayment: awaitingPayment.map((b) => ({
        _id: String(b._id),
        packageTitle: String(b.packageTitle || ""),
        customerName: String(b.customerName || ""),
        managerName: String(b.managerName || ""),
        eventDate: String(b.eventDate || ""),
        totalAmount: Number(b.totalAmount || 0),
      })),
    });
  } catch (err) {
    console.error("GET /api/admin/analytics error:", err);
    return NextResponse.json(
      { error: "Failed to compute booking analytics." },
      { status: 500 }
    );
  }
}
