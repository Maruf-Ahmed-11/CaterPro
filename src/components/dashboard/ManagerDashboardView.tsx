"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  CalendarCheck,
  Check,
  ChefHat,
  Clock,
  Loader2,
  Package,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import ImageUpload from "@/components/ImageUpload";
import type { Booking, BookingStatus, CateringPackage, Category } from "@/types";
import { BookingStatusBadge, PaymentStatusBadge } from "./StatusBadge";

export default function ManagerDashboardView({ userName }: { userName: string }) {
  const { data: session } = authClient.useSession();
  const managerEmail = (session?.user?.email || "").toLowerCase();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Create package form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Wedding");
  const [pricePerGuest, setPricePerGuest] = useState(25);
  const [minGuests, setMinGuests] = useState(20);
  const [maxGuests, setMaxGuests] = useState(300);
  const [shortDescription, setShortDescription] = useState("");
  const [menuItemsText, setMenuItemsText] = useState("");
  const [highlightsText, setHighlightsText] = useState("");
  const [image, setImage] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!managerEmail) return;
    let cancelled = false;
    Promise.all([
      fetch("/api/bookings").then((r) => r.json()),
      fetch(`/api/packages?managerEmail=${encodeURIComponent(managerEmail)}`).then((r) =>
        r.json()
      ),
      fetch("/api/categories").then((r) => r.json()),
    ])
      .then(([bkData, pkgData, catData]) => {
        if (cancelled) return;
        setBookings(Array.isArray(bkData.bookings) ? bkData.bookings : []);
        setPackages(Array.isArray(pkgData.packages) ? pkgData.packages : []);
        const cats: Category[] = Array.isArray(catData.categories)
          ? catData.categories
          : [];
        setCategories(cats);
        if (cats.length > 0) {
          setCategory((prev) => prev || cats[0].name);
        }
      })
      .catch(() => {
        if (!cancelled) toast.error("Failed to load manager data.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [managerEmail]);

  const updateStatus = async (id: string, nextStatus: BookingStatus) => {
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not update booking.");
        return;
      }
      setBookings((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, status: nextStatus } : item
        )
      );
      toast.success(`Booking marked as ${nextStatus.replace("_", " ")}.`);
    } catch {
      toast.error("Network error updating booking.");
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setPricePerGuest(25);
    setMinGuests(20);
    setMaxGuests(300);
    setShortDescription("");
    setMenuItemsText("");
    setHighlightsText("");
    setImage("");
    if (categories.length > 0) setCategory(categories[0].name);
  };

  const handleStartEdit = (pkg: CateringPackage) => {
    setEditingId(pkg._id);
    setTitle(pkg.title);
    setCategory(pkg.category);
    setPricePerGuest(pkg.pricePerGuest);
    setMinGuests(pkg.minGuests);
    setMaxGuests(pkg.maxGuests);
    setShortDescription(pkg.shortDescription || pkg.description || "");
    setMenuItemsText(
      (pkg.menuItems || [])
        .map((item) => (typeof item === "string" ? item : item.name))
        .join("\n")
    );
    setHighlightsText((pkg.highlights || []).join("\n"));
    setImage(pkg.image || "");
    setShowCreateForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSavePackage = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim() || !category.trim() || pricePerGuest <= 0) {
      toast.error("Title, category, and positive price per guest are required.");
      return;
    }

    setCreating(true);
    try {
      const payload = {
        title: title.trim(),
        category: category.trim(),
        pricePerGuest: Number(pricePerGuest),
        minGuests: Number(minGuests),
        maxGuests: Number(maxGuests),
        shortDescription: shortDescription.trim(),
        description: shortDescription.trim(),
        menuItems: menuItemsText,
        highlights: highlightsText,
        image,
      };

      const isEditing = Boolean(editingId);
      const res = await fetch(isEditing ? `/api/packages/${editingId}` : "/api/packages", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || `Could not ${isEditing ? "update" : "create"} package.`);
        return;
      }

      if (isEditing) {
        setPackages((prev) =>
          prev.map((p) => (p._id === editingId ? data.package : p))
        );
        toast.success("Catering package updated!");
      } else {
        setPackages((prev) => [data.package, ...prev]);
        toast.success("Catering package published!");
      }
      resetForm();
      setShowCreateForm(false);
    } catch {
      toast.error("Network error saving package.");
    } finally {
      setCreating(false);
    }
  };

  const handleDeletePackage = async (id: string) => {
    try {
      const res = await fetch(`/api/packages/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || "Failed to delete package.");
        return;
      }
      setPackages((prev) => prev.filter((p) => p._id !== id));
      toast.success("Package deleted.");
    } catch {
      toast.error("Network error deleting package.");
    }
  };

  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const totalBookingsCount = bookings.length;
  const confirmedCount = bookings.filter((b) => b.status === "confirmed").length;
  const completedCount = bookings.filter((b) => b.status === "completed").length;
  const paidBookings = bookings.filter((b) => b.paymentStatus === "paid");
  const totalRevenue = paidBookings.reduce(
    (sum, b) => sum + Number(b.totalAmount || 0),
    0
  );
  const awaitingPaymentCount = bookings.filter(
    (b) => b.status === "completed" && b.paymentStatus === "unpaid"
  ).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="badge-moss inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
            Catering Manager Studio
          </span>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Hello, {userName}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create packages, review event requests, update progress, and mark orders completed.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (showCreateForm) {
              resetForm();
              setShowCreateForm(false);
            } else {
              resetForm();
              setShowCreateForm(true);
            }
          }}
          className="glow-amethyst inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground"
        >
          {showCreateForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{showCreateForm ? "Cancel" : "New Package"}</span>
        </button>
      </div>

      {/* Create / Edit Package Form */}
      {showCreateForm && (
        <form
          onSubmit={handleSavePackage}
          className="surface-surreal space-y-5 rounded-3xl p-6 sm:p-8"
        >
          <h2 className="text-lg font-bold text-foreground">
            {editingId ? "Edit Catering Package" : "Publish New Catering Package"}
          </h2>

          <ImageUpload
            value={image}
            onChange={setImage}
            label="Package Cover Image (optional)"
            aspect="wide"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Package Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Royal Midnight Banquet"
                className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Category
              </label>
              {categories.length > 0 ? (
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat._id || cat.slug} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Wedding, Corporate, Birthday..."
                  className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Price Per Person (BDT ৳)
              </label>
              <input
                type="number"
                min={1}
                required
                value={pricePerGuest}
                onChange={(e) => setPricePerGuest(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Min Guests
              </label>
              <input
                type="number"
                min={1}
                required
                value={minGuests}
                onChange={(e) => setMinGuests(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Max Guests
              </label>
              <input
                type="number"
                min={1}
                required
                value={maxGuests}
                onChange={(e) => setMaxGuests(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Description
            </label>
            <textarea
              rows={2}
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Describe the menu style, service staff, and ideal event type..."
              className="w-full rounded-xl border border-input bg-background p-3 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Menu Items (one per line or comma-separated)
              </label>
              <textarea
                rows={4}
                value={menuItemsText}
                onChange={(e) => setMenuItemsText(e.target.value)}
                placeholder={"Saffron Chicken Skewers\nHerb Pilaf\nPistachio Baklava"}
                className="w-full rounded-xl border border-input bg-background p-3 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Service Highlights (one per line)
              </label>
              <textarea
                rows={4}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                placeholder={"Dedicated event captain\nLive grill setup included"}
                className="w-full rounded-xl border border-input bg-background p-3 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="glow-amethyst inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {creating && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>
              {creating
                ? editingId
                  ? "Saving..."
                  : "Publishing..."
                : editingId
                  ? "Save Changes"
                  : "Publish Package"}
            </span>
          </button>
        </form>
      )}

      {/* Dashboard Overview (6 KPI Cards) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { label: "Total Catering Packages", value: packages.length, icon: Package },
          { label: "Total Booking Requests", value: totalBookingsCount, icon: Clock },
          { label: "Confirmed Bookings", value: confirmedCount, icon: CalendarCheck },
          { label: "Completed Events", value: completedCount, icon: ChefHat },
          { label: "Total Revenue", value: `৳${totalRevenue.toLocaleString()}`, icon: Check },
          {
            label: "Completed Awaiting Payment",
            value: awaitingPaymentCount,
            icon: Clock,
          },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="surface-surreal rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {label}
              </p>
              <Icon className="h-4 w-4 shrink-0 text-success" />
            </div>
            <p className="mt-3 text-3xl font-bold text-foreground">{value}</p>
          </div>
        ))}
      </div>

      {/* Payment & Revenue Overview */}
      <div className="surface-surreal rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <h2 className="text-base font-bold text-foreground">
            Payment & Revenue Overview
          </h2>
          <span className="badge-moss rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
            {pendingCount} pending review
          </span>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-secondary/60 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Revenue Received
            </p>
            <p className="mt-2 text-3xl font-bold text-foreground">
              ৳{totalRevenue.toLocaleString()} BDT
            </p>
          </div>
          <div className="rounded-2xl bg-secondary/60 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Successful Transactions
            </p>
            <p className="mt-2 text-3xl font-bold text-foreground">
              {paidBookings.length}
            </p>
          </div>
        </div>
      </div>

      {/* Incoming Bookings Table */}
      <div className="surface-surreal overflow-hidden rounded-3xl">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-base font-bold text-foreground">
            Customer Requests & Bookings
          </h2>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          </div>
        ) : bookings.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-muted-foreground">
            No booking requests received yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-border bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-6 py-3 font-semibold">Event / Package</th>
                  <th className="px-6 py-3 font-semibold">Customer</th>
                  <th className="px-6 py-3 font-semibold">Date & Guests</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold">Payment</th>
                  <th className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-secondary/30">
                    <td className="px-6 py-4">
                      <Link
                        href={`/dashboard/bookings/${booking._id}`}
                        className="font-semibold text-foreground hover:text-primary"
                      >
                        {booking.packageTitle}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        ৳{booking.totalAmount.toLocaleString()}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {booking.customerName}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {booking.eventDate} · {booking.guestCount} guests
                    </td>
                    <td className="px-6 py-4">
                      <BookingStatusBadge status={booking.status} />
                    </td>
                    <td className="px-6 py-4">
                      <PaymentStatusBadge status={booking.paymentStatus} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-2">
                        {booking.status === "pending" && (
                          <>
                            <button
                              type="button"
                              onClick={() => updateStatus(booking._id, "confirmed")}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => updateStatus(booking._id, "rejected")}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-destructive/30 bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive"
                            >
                              <X className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          </>
                        )}
                        {booking.status === "confirmed" && (
                          <button
                            type="button"
                            onClick={() => updateStatus(booking._id, "in_progress")}
                            className="badge-amethyst cursor-pointer rounded-full px-3 py-1 text-xs font-semibold"
                          >
                            Start Prep
                          </button>
                        )}
                        {(booking.status === "confirmed" ||
                          booking.status === "in_progress") && (
                          <button
                            type="button"
                            onClick={() => updateStatus(booking._id, "completed")}
                            className="badge-moss cursor-pointer rounded-full px-3 py-1 text-xs font-semibold"
                          >
                            Mark Completed
                          </button>
                        )}
                        <Link
                          href={`/dashboard/bookings/${booking._id}`}
                          className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                        >
                          View
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* My Packages List */}
      <div className="surface-surreal overflow-hidden rounded-3xl">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-base font-bold text-foreground">My Published Packages</h2>
        </div>
        {packages.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-muted-foreground">
            Click “New Package” above to publish your first catering package.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {packages.map((pkg) => (
              <li
                key={pkg._id}
                className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
              >
                <div>
                  <Link
                    href={`/services/${pkg._id}`}
                    className="font-semibold text-foreground hover:text-primary"
                  >
                    {pkg.title}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {pkg.category} · ৳{pkg.pricePerGuest.toLocaleString()}/person · {pkg.minGuests}–{pkg.maxGuests} guests
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStartEdit(pkg)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeletePackage(pkg._id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-destructive/30 bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive hover:bg-destructive/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
