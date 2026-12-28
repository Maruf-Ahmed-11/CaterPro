"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Eye, Loader2, Search, Users, X } from "lucide-react";
import type { Booking } from "@/types";

interface AdminCustomer {
  _id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  bio?: string;
  createdAt?: string;
}

export default function AdminCustomersPage() {
  const [users, setUsers] = useState<AdminCustomer[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<AdminCustomer | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/admin/users").then((r) => r.json()).catch(() => ({ users: [] })),
      fetch("/api/bookings").then((r) => r.json()).catch(() => ({ bookings: [] })),
    ])
      .then(([uData, bData]) => {
        if (cancelled) return;
        setUsers(Array.isArray(uData.users) ? uData.users : []);
        setBookings(Array.isArray(bData.bookings) ? bData.bookings : []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users
      .filter((u) => u.role === "customer")
      .filter(
        (u) =>
          !q ||
          (u.name || "").toLowerCase().includes(q) ||
          (u.email || "").toLowerCase().includes(q)
      );
  }, [users, search]);

  const handleRoleChange = async (
    userId: string,
    nextRole: "customer" | "manager" | "admin"
  ) => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: nextRole }),
      });
      if (!res.ok) {
        toast.error("Failed to update user role.");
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

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="badge-amethyst inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
          Customer Directory
        </span>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Manage Customers
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Search registered customers, view account information, and promote accounts to Catering Manager or Admin.
        </p>
      </div>

      {/* Search Bar */}
      <div className="surface-surreal rounded-3xl p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers by name or email..."
            aria-label="Search customers"
            className="h-10 w-full rounded-full border border-input bg-background pl-10 pr-4 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="surface-surreal overflow-hidden rounded-3xl">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-base font-bold text-foreground">
            Registered Customers ({filtered.length})
          </h2>
        </div>

        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <Users className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">
              No matching customers found.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px] text-left text-sm">
              <thead className="border-b border-border bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-6 py-3 font-semibold">Customer</th>
                  <th className="px-6 py-3 font-semibold">Bookings</th>
                  <th className="px-6 py-3 font-semibold">Role</th>
                  <th className="px-6 py-3 text-right font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((c) => {
                  const bkCount = bookings.filter(
                    (b) => b.customerEmail?.toLowerCase() === c.email.toLowerCase()
                  ).length;

                  return (
                    <tr key={c._id} className="hover:bg-secondary/30">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-foreground">{c.name}</p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {c.email}
                        </p>
                      </td>
                      <td className="px-6 py-4 font-semibold text-foreground">
                        {bkCount}
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={c.role}
                          onChange={(e) =>
                            handleRoleChange(
                              c._id,
                              e.target.value as "customer" | "manager" | "admin"
                            )
                          }
                          aria-label={`Role for ${c.name}`}
                          className="h-8 rounded-full border border-border bg-background px-3 text-xs font-semibold text-foreground"
                        >
                          <option value="customer">Customer</option>
                          <option value="manager">Manager</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(c)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border px-3 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Info
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Customer Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0A24]/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface-surreal w-full max-w-md rounded-3xl p-6">
            <div className="flex items-start justify-between border-b border-border pb-4">
              <div>
                <h3 className="text-lg font-bold text-foreground">
                  {selected.name}
                </h3>
                <p className="font-mono text-xs text-muted-foreground">
                  {selected.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Phone</dt>
                <dd className="font-semibold text-foreground">
                  {selected.phone || "Not provided"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Role</dt>
                <dd className="font-semibold uppercase text-foreground">
                  {selected.role}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Joined</dt>
                <dd className="font-semibold text-foreground">
                  {selected.createdAt
                    ? new Date(selected.createdAt).toLocaleDateString()
                    : "—"}
                </dd>
              </div>
              {selected.bio && (
                <div className="border-t border-border pt-2.5">
                  <dt className="text-muted-foreground">Bio</dt>
                  <dd className="mt-1 text-foreground">{selected.bio}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
