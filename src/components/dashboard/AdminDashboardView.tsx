"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  CalendarCheck,
  CheckCircle2,
  ChefHat,
  ClipboardList,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import type { Booking, CateringPackage, Category } from "@/types";
import AnalyticsCharts, { type AdminAnalyticsData } from "./AnalyticsCharts";
import { BookingStatusBadge, PaymentStatusBadge } from "./StatusBadge";

interface DirectoryUser {
  _id: string;
  name: string;
  email: string;
  role: string;
}

export default function AdminDashboardView({ userName }: { userName: string }) {
  const [users, setUsers] = useState<DirectoryUser[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [analytics, setAnalytics] = useState<AdminAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/admin/users").then((r) => r.json()),
      fetch("/api/categories").then((r) => r.json()),
      fetch("/api/packages").then((r) => r.json()),
      fetch("/api/bookings").then((r) => r.json()),
      fetch("/api/admin/analytics").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([uData, cData, pData, bData, aData]) => {
        if (cancelled) return;
        setUsers(Array.isArray(uData.users) ? uData.users : []);
        setCategories(Array.isArray(cData.categories) ? cData.categories : []);
        setPackages(Array.isArray(pData.packages) ? pData.packages : []);
        setBookings(Array.isArray(bData.bookings) ? bData.bookings : []);
        if (aData?.platformStats) setAnalytics(aData);
      })
      .catch(() => {
        if (!cancelled) toast.error("Failed to load platform data.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAddCategory = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCatName.trim(),
          description: newCatDesc.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to add category.");
        return;
      }
      setCategories((prev) => [...prev, data.category]);
      setNewCatName("");
      setNewCatDesc("");
      toast.success("Category added.");
    } catch {
      toast.error("Network error adding category.");
    }
  };

  const handleDeleteCategory = async (id?: string) => {
    if (!id) return;
    try {
      const res = await fetch(`/api/categories?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toast.error("Failed to delete category.");
        return;
      }
      setCategories((prev) => prev.filter((c) => c._id !== id));
      toast.success("Category removed.");
    } catch {
      toast.error("Network error removing category.");
    }
  };

  const handleRoleChange = async (userId: string, nextRole: "customer" | "manager") => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: nextRole }),
      });
      if (!res.ok) {
        toast.error("Failed to update role.");
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role: nextRole } : u))
      );
      toast.success(`Role updated to ${nextRole}.`);
    } catch {
      toast.error("Network error updating role.");
    }
  };

  const totalCustomers =
    analytics?.platformStats.totalCustomers ??
    users.filter((u) => u.role === "customer").length;
  const totalManagers =
    analytics?.platformStats.totalManagers ??
    users.filter((u) => u.role === "manager").length;
  const totalCompleted =
    analytics?.platformStats.completedEvents ??
    bookings.filter((b) => b.status === "completed").length;
  const totalRevenue =
    analytics?.platformStats.paidRevenue ??
    bookings
      .filter((b) => b.paymentStatus === "paid")
      .reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="surface-surreal h-28 animate-pulse rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="badge-amethyst inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
          Admin Console
        </span>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Platform Overview — {userName}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage users, catering managers, service categories, and platform activity.
        </p>
      </div>

      {/* 6 Platform Overview KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { label: "Total Registered Customers", value: totalCustomers, icon: Users },
          { label: "Total Catering Managers", value: totalManagers, icon: ChefHat },
          { label: "Total Catering Packages", value: packages.length, icon: ClipboardList },
          { label: "Total Bookings", value: bookings.length, icon: CalendarCheck },
          { label: "Total Completed Events", value: totalCompleted, icon: CheckCircle2 },
          {
            label: "Total Revenue Received",
            value: `৳${totalRevenue.toLocaleString()} BDT`,
            icon: ShieldCheck,
          },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="surface-surreal rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {label}
              </p>
              <Icon className="h-4 w-4 shrink-0 text-primary" />
            </div>
            <p className="mt-3 text-3xl font-bold text-foreground">{value}</p>
          </div>
        ))}
      </div>

      {/* Live Analytics Charts (MongoDB Aggregation Pipelines) */}
      <AnalyticsCharts analytics={analytics} />

      {/* Categories Management */}
      <div className="surface-surreal rounded-3xl p-6">
        <h2 className="text-base font-bold text-foreground">Service Categories</h2>
        <form onSubmit={handleAddCategory} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            required
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="Category name (e.g. Wedding)"
            className="h-10 flex-1 rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
          />
          <input
            type="text"
            value={newCatDesc}
            onChange={(e) => setNewCatDesc(e.target.value)}
            placeholder="Short description (optional)"
            className="h-10 flex-1 rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            className="glow-amethyst inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </form>

        {categories.length === 0 ? (
          <p className="mt-4 text-xs text-muted-foreground">
            No categories created yet. Add one above so Catering Managers can tag packages.
          </p>
        ) : (
          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <span
                key={cat._id || cat.slug}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/70 px-3.5 py-1.5 text-xs font-semibold text-foreground"
              >
                {cat.name}
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat._id)}
                  aria-label={`Delete ${cat.name}`}
                  className="cursor-pointer text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Directory */}
        <div className="surface-surreal overflow-hidden rounded-3xl lg:col-span-5">
          <div className="border-b border-border px-6 py-4">
            <h2 className="text-base font-bold text-foreground">
              Users & Catering Managers
            </h2>
          </div>
          <ul className="divide-y divide-border">
            {users.map((person) => (
              <li
                key={person._id}
                className="flex items-center justify-between gap-3 px-6 py-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {person.name}
                  </p>
                  <p className="truncate font-mono text-xs text-muted-foreground">
                    {person.email}
                  </p>
                </div>
                {person.role === "admin" ? (
                  <span className="badge-amethyst rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase">
                    admin
                  </span>
                ) : (
                  <select
                    value={person.role}
                    onChange={(e) =>
                      handleRoleChange(
                        person._id,
                        e.target.value as "customer" | "manager"
                      )
                    }
                    className="h-8 rounded-full border border-border bg-background px-2.5 text-[11px] font-semibold text-foreground"
                  >
                    <option value="customer">customer</option>
                    <option value="manager">manager</option>
                  </select>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Platform Activity */}
        <div className="surface-surreal overflow-hidden rounded-3xl lg:col-span-7">
          <div className="border-b border-border px-6 py-4">
            <h2 className="text-base font-bold text-foreground">
              Platform Bookings
            </h2>
          </div>
          {bookings.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-muted-foreground">
              No bookings yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="border-b border-border bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Booking</th>
                    <th className="px-6 py-3 font-semibold">Status</th>
                    <th className="px-6 py-3 font-semibold">Payment</th>
                    <th className="px-6 py-3 text-right font-semibold">Open</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {bookings.map((booking) => (
                    <tr key={booking._id} className="hover:bg-secondary/30">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-foreground">
                          {booking.packageTitle}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {booking.customerName} → {booking.managerName}
                        </p>
                      </td>
                      <td className="px-6 py-3.5">
                        <BookingStatusBadge status={booking.status} />
                      </td>
                      <td className="px-6 py-3.5">
                        <PaymentStatusBadge status={booking.paymentStatus} />
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <Link
                          href={`/dashboard/bookings/${booking._id}`}
                          className="text-xs font-semibold text-primary hover:underline"
                        >
                          Inspect
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
