"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import {
  Loader2,
  Package,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import ImageUpload from "@/components/ImageUpload";
import type { CateringPackage, Category, MenuItem } from "@/types";

const FOOD_CATEGORIES = [
  "Appetizer",
  "Main Course",
  "Side Dish",
  "Dessert",
  "Beverage",
  "Live Station",
];

function normalizeMenu(items?: Array<string | MenuItem>): MenuItem[] {
  if (!Array.isArray(items) || items.length === 0) {
    return [{ name: "", description: "", category: "Main Course", image: "" }];
  }
  return items.map((item) =>
    typeof item === "string"
      ? { name: item, description: "", category: "Main Course", image: "" }
      : {
          name: item.name || "",
          description: item.description || "",
          category: item.category || "Main Course",
          image: item.image || "",
        }
  );
}

export default function ManagerPackagesPage() {
  const { data: session } = authClient.useSession();
  const managerEmail = (session?.user?.email || "").toLowerCase();

  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedMenuId, setExpandedMenuId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Package fields
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Wedding");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [pricePerGuest, setPricePerGuest] = useState(500);
  const [minGuests, setMinGuests] = useState(50);
  const [maxGuests, setMaxGuests] = useState(500);
  const [highlightsText, setHighlightsText] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([
    { name: "", description: "", category: "", image: "" },
  ]);

  useEffect(() => {
    if (!managerEmail) return;
    let cancelled = false;
    Promise.all([
      fetch(`/api/packages?managerEmail=${encodeURIComponent(managerEmail)}`).then((r) =>
        r.json()
      ),
      fetch("/api/categories").then((r) => r.json()),
    ])
      .then(([pkgData, catData]) => {
        if (cancelled) return;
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
        if (!cancelled) toast.error("Failed to load packages.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [managerEmail]);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setCategory(categories[0]?.name || "Wedding");
    setDescription("");
    setImage("");
    setPricePerGuest(500);
    setMinGuests(50);
    setMaxGuests(500);
    setHighlightsText("");
    setIsAvailable(true);
    setMenuItems([{ name: "", description: "", category: "", image: "" }]);
  };

  const handleEdit = (pkg: CateringPackage) => {
    setEditingId(pkg._id);
    setTitle(pkg.title);
    setCategory(pkg.category);
    setDescription(pkg.description || pkg.shortDescription || "");
    setImage(pkg.image || "");
    setPricePerGuest(pkg.pricePerGuest);
    setMinGuests(pkg.minGuests);
    setMaxGuests(pkg.maxGuests);
    setHighlightsText((pkg.highlights || []).join("\n"));
    setIsAvailable(pkg.isAvailable !== false);
    setMenuItems(normalizeMenu(pkg.menuItems));
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateMenuItem = (idx: number, field: keyof MenuItem, val: string) => {
    setMenuItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    );
  };

  const addMenuItem = () => {
    setMenuItems((prev) => [
      ...prev,
      { name: "", description: "", category: category || "", image: "" },
    ]);
  };

  const removeMenuItem = (idx: number) => {
    setMenuItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim() || !category.trim() || pricePerGuest <= 0) {
      toast.error("Package name, category, and positive price per person are required.");
      return;
    }

    const cleanedMenu = menuItems
      .map((m) => ({
        name: m.name.trim(),
        description: (m.description || "").trim(),
        category: (m.category || category).trim(),
        image: (m.image || "").trim(),
      }))
      .filter((m) => m.name.length > 0);

    setSaving(true);
    try {
      const isEditing = Boolean(editingId);
      const res = await fetch(
        isEditing ? `/api/packages/${editingId}` : "/api/packages",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim(),
            category: category.trim(),
            shortDescription: description.trim(),
            description: description.trim(),
            image,
            pricePerGuest: Number(pricePerGuest),
            minGuests: Math.max(1, Number(minGuests)),
            maxGuests: Math.max(Number(minGuests), Number(maxGuests)),
            highlights: highlightsText,
            menuItems: cleanedMenu,
            isAvailable,
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to save package.");
        return;
      }

      if (isEditing) {
        setPackages((prev) =>
          prev.map((p) => (p._id === editingId ? data.package : p))
        );
        toast.success("Package updated!");
      } else {
        setPackages((prev) => [data.package, ...prev]);
        toast.success("Package created!");
      }
      resetForm();
      setShowForm(false);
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
        toast.error(data.error || "Failed to delete package.");
        return;
      }
      if (data.archived) {
        setPackages((prev) =>
          prev.map((p) =>
            p._id === id ? { ...p, isAvailable: false } : p
          )
        );
        toast.success(data.message || "Package archived to preserve booking history.");
      } else {
        setPackages((prev) => prev.filter((p) => p._id !== id));
        toast.success(data.message || "Package deleted.");
      }
    } catch {
      toast.error("Network error deleting package.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="badge-moss inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
            Package Management
          </span>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Manage Catering Packages
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, edit, and organize your catering packages with complete menu items.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (showForm) {
              resetForm();
              setShowForm(false);
            } else {
              resetForm();
              setShowForm(true);
            }
          }}
          className="glow-amethyst inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground"
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{showForm ? "Cancel" : "Create Package"}</span>
        </button>
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="surface-surreal space-y-6 rounded-3xl p-6 sm:p-8"
        >
          <h2 className="text-lg font-bold text-foreground">
            {editingId ? "Edit Catering Package" : "Create New Catering Package"}
          </h2>

          <ImageUpload
            value={image}
            onChange={setImage}
            label="Package Image"
            helperText="JPG, PNG, WebP, or GIF · Max 5MB"
            aspect="wide"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Package Name *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Royal Heritage Wedding Feast"
                className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Catering Category *
              </label>
              {categories.length > 0 ? (
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  {categories.map((c) => (
                    <option key={c._id || c.slug} value={c.name}>
                      {c.name}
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
                Price Per Person (BDT ৳) *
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
                Minimum Guest Count *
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
                Maximum Guest Count *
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
              Package Description *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the culinary style, service setup, and event suitability..."
              className="w-full rounded-xl border border-input bg-background p-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          {/* Structured Included Menu Items */}
          <div className="space-y-3 rounded-2xl border border-border bg-secondary/40 p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  Included Menu Items
                </h3>
                <p className="text-xs text-muted-foreground">
                  Add each dish with its name, description, category, and optional image URL.
                </p>
              </div>
              <button
                type="button"
                onClick={addMenuItem}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Dish
              </button>
            </div>

            <div className="space-y-3">
              {menuItems.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-card p-3.5 sm:grid-cols-12"
                >
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => updateMenuItem(idx, "name", e.target.value)}
                    placeholder="Dish name"
                    className="h-9 rounded-xl border border-input bg-background px-3 text-xs text-foreground sm:col-span-3"
                  />
                  <select
                    value={item.category || "Main Course"}
                    onChange={(e) => updateMenuItem(idx, "category", e.target.value)}
                    aria-label="Food category"
                    className="h-9 rounded-xl border border-input bg-background px-2.5 text-xs text-foreground sm:col-span-2"
                  >
                    {FOOD_CATEGORIES.map((fc) => (
                      <option key={fc} value={fc}>
                        {fc}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={item.description || ""}
                    onChange={(e) =>
                      updateMenuItem(idx, "description", e.target.value)
                    }
                    placeholder="Short description"
                    className="h-9 rounded-xl border border-input bg-background px-3 text-xs text-foreground sm:col-span-3"
                  />
                  <input
                    type="url"
                    value={item.image || ""}
                    onChange={(e) => updateMenuItem(idx, "image", e.target.value)}
                    placeholder="Image URL (optional)"
                    className="h-9 rounded-xl border border-input bg-background px-3 text-xs text-foreground sm:col-span-3"
                  />
                  <button
                    type="button"
                    onClick={() => removeMenuItem(idx)}
                    aria-label="Remove dish"
                    className="flex h-9 cursor-pointer items-center justify-center rounded-xl border border-destructive/30 bg-destructive/10 text-destructive sm:col-span-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Additional Information & Highlights (one per line)
            </label>
            <textarea
              rows={3}
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              placeholder={"Halal certified kitchen\nService captain & staff included\nLive grill station available"}
              className="w-full rounded-xl border border-input bg-background p-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            <span>Available for customer booking</span>
          </label>

          <div>
            <button
              type="submit"
              disabled={saving}
              className="glow-amethyst inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Create Package"}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* Package Grid */}
      {loading ? (
        <div className="flex justify-center py-14">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : packages.length === 0 ? (
        <div className="surface-surreal rounded-3xl px-6 py-16 text-center">
          <Package className="mx-auto h-10 w-10 text-muted-foreground" />
          <p className="mt-3 text-base font-bold text-foreground">
            No packages created yet
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Click “Create Package” above to publish your first catering package.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {packages.map((pkg) => (
            <article
              key={pkg._id}
              className="surface-surreal flex flex-col overflow-hidden rounded-3xl"
            >
              <div className="relative h-44 w-full overflow-hidden">
                <Image
                  src={pkg.image}
                  alt={pkg.title}
                  fill
                  unoptimized
                  className="object-cover"
                />
                <span className="badge-photo absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.07em]">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" />
                  {pkg.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/packages/${pkg._id}`}
                      className="text-lg font-bold text-foreground hover:text-primary"
                    >
                      {pkg.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      ৳{pkg.pricePerGuest.toLocaleString()} / person · Min.{" "}
                      {pkg.minGuests} guests
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      pkg.isAvailable !== false
                        ? "badge-moss"
                        : "border border-border bg-muted text-muted-foreground"
                    }`}
                  >
                    {pkg.isAvailable !== false ? "Active" : "Paused"}
                  </span>
                </div>

                <div className="mt-2 flex-1">
                  <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {pkg.shortDescription || pkg.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedMenuId((prev) =>
                        prev === pkg._id ? null : pkg._id
                      )
                    }
                    className="cursor-pointer text-[11px] font-semibold text-primary hover:underline"
                  >
                    {expandedMenuId === pkg._id ? "Hide Menu" : "View Menu"} (
                    {(pkg.menuItems || []).length})
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(pkg)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(pkg._id)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-destructive/30 bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive hover:bg-destructive/15"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>

                {/* Expandable Complete Package Menu */}
                {expandedMenuId === pkg._id && (
                  <div className="mt-3 space-y-2 border-t border-border pt-3">
                    {(pkg.menuItems || []).length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        No menu items added yet. Click Edit to add dishes.
                      </p>
                    ) : (
                      (pkg.menuItems || []).map((rawItem, idx) => {
                        const dish =
                          typeof rawItem === "string"
                            ? { name: rawItem, category: "Main Course", description: "", image: "" }
                            : rawItem;
                        return (
                          <div
                            key={`${dish.name}-${idx}`}
                            className="flex items-start gap-2.5 rounded-xl bg-secondary/50 p-2.5 text-xs"
                          >
                            {dish.image && (
                              <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg">
                                <Image
                                  src={dish.image}
                                  alt={dish.name}
                                  fill
                                  unoptimized
                                  className="object-cover"
                                />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-semibold text-foreground">
                                  {dish.name}
                                </span>
                                {dish.category && (
                                  <span className="rounded-full bg-accent px-1.5 py-0.5 text-[9px] font-semibold text-accent-foreground">
                                    {dish.category}
                                  </span>
                                )}
                              </div>
                              {dish.description && (
                                <p className="mt-0.5 text-[11px] text-muted-foreground">
                                  {dish.description}
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
