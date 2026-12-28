"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import {
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { CateringPackage, Category, MenuItem } from "@/types";

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [detailPkg, setDetailPkg] = useState<CateringPackage | null>(null);
  const [editingPkg, setEditingPkg] = useState<CateringPackage | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editPrice, setEditPrice] = useState(500);
  const [editDesc, setEditDesc] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/packages?includeArchived=true")
        .then((r) => r.json())
        .catch(() => ({ packages: [] })),
      fetch("/api/categories").then((r) => r.json()).catch(() => ({ categories: [] })),
    ])
      .then(([pData, cData]) => {
        if (cancelled) return;
        setPackages(Array.isArray(pData.packages) ? pData.packages : []);
        setCategories(Array.isArray(cData.categories) ? cData.categories : []);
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
    return packages.filter((p) => {
      const catMatch =
        categoryFilter === "All" ||
        p.category.toLowerCase() === categoryFilter.toLowerCase();
      const qMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.managerName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [packages, search, categoryFilter]);

  const toggleVisibility = async (pkg: CateringPackage) => {
    const nextAvailable = pkg.isAvailable === false;
    try {
      const res = await fetch(`/api/packages/${pkg._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable: nextAvailable }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to update visibility.");
        return;
      }
      setPackages((prev) =>
        prev.map((p) => (p._id === pkg._id ? data.package : p))
      );
      toast.success(
        nextAvailable ? "Package is now visible to customers." : "Package hidden from booking."
      );
    } catch {
      toast.error("Network error updating visibility.");
    }
  };

  const openEdit = (pkg: CateringPackage) => {
    setEditingPkg(pkg);
    setEditTitle(pkg.title);
    setEditCategory(pkg.category);
    setEditPrice(pkg.pricePerGuest);
    setEditDesc(pkg.shortDescription || pkg.description || "");
  };

  const handleSaveEdit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingPkg) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/packages/${editingPkg._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle.trim(),
          category: editCategory.trim(),
          pricePerGuest: Number(editPrice),
          shortDescription: editDesc.trim(),
          description: editDesc.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to update package.");
        return;
      }
      setPackages((prev) =>
        prev.map((p) => (p._id === editingPkg._id ? data.package : p))
      );
      setEditingPkg(null);
      toast.success("Package updated by Admin.");
    } catch {
      toast.error("Network error saving package.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/packages/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Failed to remove package.");
        return;
      }
      if (data.archived) {
        setPackages((prev) =>
          prev.map((p) => (p._id === id ? { ...p, isAvailable: false } : p))
        );
        toast.success(data.message || "Package archived to preserve booking records.");
      } else {
        setPackages((prev) => prev.filter((p) => p._id !== id));
        toast.success("Package removed permanently.");
      }
    } catch {
      toast.error("Network error removing package.");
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
          Platform Moderation
        </span>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Manage Catering Packages
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Search, inspect menus, update details, toggle visibility, or remove packages across the entire platform.
        </p>
      </div>

      {/* Filters */}
      <div className="surface-surreal flex flex-col gap-3 rounded-3xl p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by package name, category, or manager..."
            className="h-10 w-full rounded-full border border-input bg-background pl-10 pr-4 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-10 rounded-full border border-input bg-background px-4 text-xs font-semibold text-foreground"
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c._id || c.slug} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Packages Table */}
      <div className="surface-surreal overflow-hidden rounded-3xl">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-base font-bold text-foreground">
            All Platform Packages ({filtered.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-border bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-6 py-3 font-semibold">Package</th>
                <th className="px-6 py-3 font-semibold">Manager</th>
                <th className="px-6 py-3 font-semibold">Price</th>
                <th className="px-6 py-3 font-semibold">Visibility</th>
                <th className="px-6 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((pkg) => {
                const visible = pkg.isAvailable !== false;
                return (
                  <tr key={pkg._id} className="hover:bg-secondary/30">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-foreground">{pkg.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {pkg.category} · {(pkg.menuItems || []).length} menu items
                      </p>
                    </td>
                    <td className="px-6 py-4 text-xs text-muted-foreground">
                      <p className="font-semibold text-foreground">{pkg.managerName}</p>
                      <p className="font-mono">{pkg.managerEmail}</p>
                    </td>
                    <td className="px-6 py-4 font-semibold text-foreground">
                      ৳{pkg.pricePerGuest.toLocaleString()}/person
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          visible
                            ? "badge-moss"
                            : "border border-border bg-muted text-muted-foreground"
                        }`}
                      >
                        {visible ? "Visible" : "Hidden"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailPkg(pkg)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Menu
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleVisibility(pkg)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                        >
                          {visible ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                          {visible ? "Hide" : "Show"}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(pkg)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(pkg._id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-destructive/30 bg-destructive/10 px-2.5 py-1 text-xs font-semibold text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Menu / Details Modal */}
      {detailPkg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0A24]/65 p-4 backdrop-blur-sm">
          <div className="surface-surreal max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6">
            <div className="flex items-start justify-between border-b border-border pb-4">
              <div>
                <h3 className="text-xl font-bold text-foreground">{detailPkg.title}</h3>
                <p className="text-xs text-muted-foreground">
                  {detailPkg.category} · ৳{detailPkg.pricePerGuest.toLocaleString()}/person
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailPkg(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">{detailPkg.description}</p>
            <h4 className="mt-5 text-sm font-bold text-foreground">
              Included Menu Items ({(detailPkg.menuItems || []).length})
            </h4>
            <div className="mt-3 space-y-2">
              {(detailPkg.menuItems || []).map((raw: string | MenuItem, idx: number) => {
                const dish =
                  typeof raw === "string" ? { name: raw } : raw;
                return (
                  <div
                    key={`${dish.name}-${idx}`}
                    className="flex items-center gap-3 rounded-xl bg-secondary/50 p-3 text-xs"
                  >
                    {dish.image && (
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg">
                        <Image
                          src={dish.image}
                          alt={dish.name}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-foreground">{dish.name}</p>
                      {dish.description && (
                        <p className="text-muted-foreground">{dish.description}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 flex justify-end">
              <Link
                href={`/packages/${detailPkg._id}`}
                className="glow-amethyst inline-flex h-9 items-center rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground"
              >
                Open Public Page
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingPkg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0A24]/65 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveEdit}
            className="surface-surreal w-full max-w-lg space-y-4 rounded-3xl p-6"
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-lg font-bold text-foreground">Edit Package</h3>
              <button
                type="button"
                onClick={() => setEditingPkg(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border text-muted-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              type="text"
              required
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Package title"
              className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                placeholder="Category"
                className="h-10 rounded-xl border border-input bg-background px-3.5 text-sm text-foreground"
              />
              <input
                type="number"
                min={1}
                required
                value={editPrice}
                onChange={(e) => setEditPrice(Number(e.target.value))}
                placeholder="Price per person"
                className="h-10 rounded-xl border border-input bg-background px-3.5 text-sm text-foreground"
              />
            </div>
            <textarea
              rows={3}
              required
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full rounded-xl border border-input bg-background p-3 text-sm text-foreground"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingPkg(null)}
                className="h-9 cursor-pointer rounded-full border border-border px-4 text-xs font-semibold text-foreground"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="glow-amethyst h-9 cursor-pointer rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
