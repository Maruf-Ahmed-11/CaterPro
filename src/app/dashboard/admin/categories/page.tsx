"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import {
  Briefcase,
  Cake,
  ChefHat,
  Heart,
  Loader2,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Trees,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import ImageUpload from "@/components/ImageUpload";

interface CategoryDoc {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  icon?: string;
}

const ICON_OPTIONS = [
  { key: "Heart", label: "Wedding / Bridal", Icon: Heart },
  { key: "Briefcase", label: "Corporate", Icon: Briefcase },
  { key: "Cake", label: "Birthday", Icon: Cake },
  { key: "Trees", label: "Outdoor", Icon: Trees },
  { key: "Users", label: "Family / Social", Icon: Users },
  { key: "ChefHat", label: "Fine Dining", Icon: ChefHat },
  { key: "Sparkles", label: "Gala / Special", Icon: Sparkles },
  { key: "UtensilsCrossed", label: "General", Icon: UtensilsCrossed },
];

function getIcon(key?: string) {
  return ICON_OPTIONS.find((opt) => opt.key === key)?.Icon || UtensilsCrossed;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("UtensilsCrossed");
  const [image, setImage] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/categories")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setCategories(Array.isArray(data.categories) ? data.categories : []);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setIcon("UtensilsCrossed");
    setImage("");
  };

  const handleEdit = (cat: CategoryDoc) => {
    setEditingId(cat._id);
    setName(cat.name);
    setDescription(cat.description || "");
    setIcon(cat.icon || "UtensilsCrossed");
    setImage(cat.image || "");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Category name is required.");
      return;
    }

    setSaving(true);
    try {
      const isEditing = Boolean(editingId);
      const res = await fetch("/api/categories", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isEditing ? { id: editingId } : {}),
          name: name.trim(),
          description: description.trim(),
          icon,
          image,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to save category.");
        return;
      }

      if (isEditing) {
        setCategories((prev) =>
          prev.map((c) => (c._id === editingId ? data.category : c))
        );
        toast.success("Category updated!");
      } else {
        setCategories((prev) => [...prev, data.category]);
        toast.success("Category created!");
      }
      resetForm();
      setShowForm(false);
    } catch {
      toast.error("Network error saving category.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/categories?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toast.error("Failed to delete category.");
        return;
      }
      setCategories((prev) => prev.filter((c) => c._id !== id));
      toast.success("Category deleted.");
    } catch {
      toast.error("Network error deleting category.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="badge-amethyst inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
            Category Management
          </span>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Manage Catering Categories
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, edit, or delete service categories with descriptions, icons, and optional images.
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
          <span>{showForm ? "Cancel" : "Add Category"}</span>
        </button>
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="surface-surreal space-y-5 rounded-3xl p-6 sm:p-8"
        >
          <h2 className="text-lg font-bold text-foreground">
            {editingId ? "Edit Category" : "Create New Category"}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Category Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Wedding Catering"
                className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Category Icon
              </label>
              <select
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                {ICON_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label} ({opt.key})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description of this catering occasion..."
              className="w-full rounded-xl border border-input bg-background p-3 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <ImageUpload
            value={image}
            onChange={setImage}
            label="Category Image (optional)"
            aspect="wide"
          />

          <button
            type="submit"
            disabled={saving}
            className="glow-amethyst inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{editingId ? "Save Changes" : "Create Category"}</span>
          </button>
        </form>
      )}

      {/* Categories Grid */}
      {loading ? (
        <div className="flex justify-center py-14">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : categories.length === 0 ? (
        <div className="surface-surreal rounded-3xl px-6 py-14 text-center text-sm text-muted-foreground">
          No categories created yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const Icon = getIcon(cat.icon);
            return (
              <div
                key={cat._id}
                className="surface-surreal flex flex-col overflow-hidden rounded-3xl"
              >
                {cat.image ? (
                  <div className="relative h-36 w-full overflow-hidden">
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                ) : null}

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="text-base font-bold text-foreground">
                      {cat.name}
                    </h3>
                  </div>

                  <div className="mt-3 flex-1">
                    <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {cat.description || "No description provided."}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-border pt-3.5">
                    <button
                      type="button"
                      onClick={() => handleEdit(cat)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border px-3 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat._id)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-destructive/30 bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
