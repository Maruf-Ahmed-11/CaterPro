"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  ChefHat,
  Eye,
  Loader2,
  Power,
  UserPlus,
  X,
} from "lucide-react";
import type { Booking, CateringPackage } from "@/types";
import { BookingStatusBadge } from "@/components/dashboard/StatusBadge";

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  bio?: string;
  isActive?: boolean;
  businessName?: string;
  businessPhone?: string;
  businessAddress?: string;
  businessDescription?: string;
}

export default function AdminManagersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [detailManager, setDetailManager] = useState<AdminUser | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/admin/users").then((r) => r.json()).catch(() => ({ users: [] })),
      fetch("/api/packages").then((r) => r.json()).catch(() => ({ packages: [] })),
      fetch("/api/bookings").then((r) => r.json()).catch(() => ({ bookings: [] })),
    ])
      .then(([uData, pData, bData]) => {
        if (cancelled) return;
        setUsers(Array.isArray(uData.users) ? uData.users : []);
        setPackages(Array.isArray(pData.packages) ? pData.packages : []);
        setBookings(Array.isArray(bData.bookings) ? bData.bookings : []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const managers = users.filter((u) => u.role === "manager");
  const eligibleCustomers = users.filter((u) => u.role === "customer");

  const authorizeManager = async () => {
    if (!selectedCustomerId) {
      toast.error("Select a customer to authorize as Catering Manager.");
      return;
    }
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedCustomerId,
          role: "manager",
          isActive: true,
        }),
      });
      if (!res.ok) {
        toast.error("Failed to authorize manager.");
        return;
      }
      setUsers((prev) =>
        prev.map((u) =>
          u._id === selectedCustomerId
            ? { ...u, role: "manager", isActive: true }
            : u
        )
      );
      setSelectedCustomerId("");
      toast.success("User authorized as Catering Manager!");
    } catch {
      toast.error("Network error authorizing manager.");
    }
  };

  const toggleActive = async (manager: AdminUser) => {
    const nextActive = manager.isActive === false;
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: manager._id, isActive: nextActive }),
      });
      if (!res.ok) {
        toast.error("Failed to update manager status.");
        return;
      }
      setUsers((prev) =>
        prev.map((u) =>
          u._id === manager._id ? { ...u, isActive: nextActive } : u
        )
      );
      toast.success(
        nextActive ? "Manager account activated." : "Manager account deactivated."
      );
    } catch {
      toast.error("Network error updating account status.");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="badge-moss inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
          Manager Administration
        </span>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Manage Catering Managers
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Authorize new catering managers, activate or deactivate accounts, and inspect their packages and bookings.
        </p>
      </div>

      {/* Authorize New Catering Manager */}
      <div className="surface-surreal rounded-3xl p-6">
        <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
          <UserPlus className="h-4 w-4 text-primary" />
          Authorize a Catering Manager
        </h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <select
            value={selectedCustomerId}
            onChange={(e) => setSelectedCustomerId(e.target.value)}
            className="h-10 flex-1 rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="">Select a registered customer...</option>
            {eligibleCustomers.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name} ({c.email})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={authorizeManager}
            className="glow-amethyst inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-xs font-semibold text-primary-foreground"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Authorize Manager</span>
          </button>
        </div>
      </div>

      {/* Managers List */}
      <div className="surface-surreal overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-base font-bold text-foreground">
            Registered Catering Managers ({managers.length})
          </h2>
        </div>

        {managers.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <ChefHat className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">
              No catering managers registered yet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-border bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-6 py-3 font-semibold">Manager / Business</th>
                  <th className="px-6 py-3 font-semibold">Packages</th>
                  <th className="px-6 py-3 font-semibold">Bookings</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {managers.map((m) => {
                  const mgrPkgs = packages.filter(
                    (p) => p.managerEmail?.toLowerCase() === m.email.toLowerCase()
                  );
                  const mgrBks = bookings.filter(
                    (b) => b.managerEmail?.toLowerCase() === m.email.toLowerCase()
                  );
                  const active = m.isActive !== false;

                  return (
                    <tr key={m._id} className="hover:bg-secondary/30">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-foreground">
                          {m.businessName || m.name}
                        </p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {m.name} · {m.email}
                        </p>
                      </td>
                      <td className="px-6 py-4 font-semibold text-foreground">
                        {mgrPkgs.length}
                      </td>
                      <td className="px-6 py-4 font-semibold text-foreground">
                        {mgrBks.length}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            active
                              ? "badge-moss"
                              : "border border-destructive/30 bg-destructive/10 text-destructive"
                          }`}
                        >
                          {active ? "Active" : "Deactivated"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setDetailManager(m)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border px-3 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleActive(m)}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                              active
                                ? "border border-destructive/30 bg-destructive/10 text-destructive"
                                : "badge-moss"
                            }`}
                          >
                            <Power className="h-3.5 w-3.5" />
                            {active ? "Deactivate" : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Manager Details Modal */}
      {detailManager && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0A24]/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-surreal max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6">
            <div className="flex items-start justify-between border-b border-border pb-4">
              <div>
                <h3 className="text-xl font-bold text-foreground">
                  {detailManager.businessName || detailManager.name}
                </h3>
                <p className="font-mono text-xs text-muted-foreground">
                  {detailManager.email}
                  {detailManager.businessPhone || detailManager.phone
                    ? ` · ${detailManager.businessPhone || detailManager.phone}`
                    : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailManager(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {detailManager.businessAddress && (
              <p className="mt-4 text-xs text-muted-foreground">
                <strong className="text-foreground">Address:</strong>{" "}
                {detailManager.businessAddress}
              </p>
            )}
            {detailManager.businessDescription && (
              <p className="mt-2 text-xs text-muted-foreground">
                {detailManager.businessDescription}
              </p>
            )}

            <div className="mt-6 space-y-4">
              <div>
                <h4 className="text-sm font-bold text-foreground">
                  Packages (
                  {
                    packages.filter(
                      (p) =>
                        p.managerEmail?.toLowerCase() ===
                        detailManager.email.toLowerCase()
                    ).length
                  }
                  )
                </h4>
                <ul className="mt-2 space-y-1.5 text-xs">
                  {packages
                    .filter(
                      (p) =>
                        p.managerEmail?.toLowerCase() ===
                        detailManager.email.toLowerCase()
                    )
                    .map((p) => (
                      <li
                        key={p._id}
                        className="flex justify-between rounded-xl bg-secondary/50 px-3.5 py-2"
                      >
                        <span className="font-semibold text-foreground">
                          {p.title}
                        </span>
                        <span className="text-muted-foreground">
                          ৳{p.pricePerGuest.toLocaleString()}/person
                        </span>
                      </li>
                    ))}
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-bold text-foreground">
                  Bookings (
                  {
                    bookings.filter(
                      (b) =>
                        b.managerEmail?.toLowerCase() ===
                        detailManager.email.toLowerCase()
                    ).length
                  }
                  )
                </h4>
                <ul className="mt-2 space-y-1.5 text-xs">
                  {bookings
                    .filter(
                      (b) =>
                        b.managerEmail?.toLowerCase() ===
                        detailManager.email.toLowerCase()
                    )
                    .map((b) => (
                      <li
                        key={b._id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-secondary/50 px-3.5 py-2"
                      >
                        <span className="font-semibold text-foreground">
                          {b.packageTitle} — {b.customerName}
                        </span>
                        <BookingStatusBadge status={b.status} />
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
