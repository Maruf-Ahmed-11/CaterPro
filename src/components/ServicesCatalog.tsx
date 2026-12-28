"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Loader2, Search, SlidersHorizontal, Star, Users } from "lucide-react";
import type { CateringPackage, Category } from "@/types";

export default function ServicesCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlCategory = searchParams.get("category") || "All";

  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(urlCategory);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">(
    "featured"
  );

  // Keep selected category synced whenever the URL query param changes
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setSelectedCategory(urlCategory);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [urlCategory]);

  const handleSelectCategory = (cat: string) => {
    setSelectedCategory(cat);
    const params = new URLSearchParams(searchParams.toString());
    if (cat === "All") {
      params.delete("category");
    } else {
      params.set("category", cat);
    }
    const qs = params.toString();
    router.replace(qs ? `/services?${qs}` : "/services", { scroll: false });
  };

  useEffect(() => {
    Promise.all([
      fetch("/api/packages").then((r) => r.json()).catch(() => ({ packages: [] })),
      fetch("/api/categories").then((r) => r.json()).catch(() => ({ categories: [] })),
    ])
      .then(([pkgData, catData]) => {
        const list: CateringPackage[] = Array.isArray(pkgData.packages)
          ? pkgData.packages
          : [];
        const cats: string[] = Array.isArray(catData.categories)
          ? (catData.categories as Category[]).map((c) => c.name)
          : [];
        // Include any category strings used by packages
        const combined = Array.from(
          new Set([...cats, ...list.map((p) => p.category)])
        ).filter(Boolean);
        setPackages(list);
        setCategories(combined);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const targetCat = selectedCategory.trim().toLowerCase();
    const list = packages.filter((pkg) => {
      const pkgCat = String(pkg.category || "").trim().toLowerCase();
      const matchesCategory =
        targetCat === "all" || pkgCat === targetCat || pkgCat.includes(targetCat);
      const matchesQuery =
        !q ||
        pkg.title.toLowerCase().includes(q) ||
        pkg.shortDescription.toLowerCase().includes(q) ||
        pkg.managerName.toLowerCase().includes(q) ||
        (pkg.menuItems || []).some((item) => item.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.pricePerGuest - b.pricePerGuest);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.pricePerGuest - a.pricePerGuest);
    }
    return list;
  }, [packages, query, selectedCategory, sortBy]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="surface-surreal flex flex-col gap-4 rounded-3xl p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search packages, dishes, or caterers..."
            aria-label="Search catering packages"
            className="h-10 w-full rounded-full border border-input bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelectCategory("All")}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              selectedCategory.toLowerCase() === "all"
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-background text-muted-foreground hover:text-foreground"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleSelectCategory(cat)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory.toLowerCase() === cat.toLowerCase()
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as "featured" | "price-asc" | "price-desc"
              )
            }
            aria-label="Sort packages"
            className="h-10 rounded-full border border-input bg-background px-3.5 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <p className="mt-6 text-xs font-medium text-muted-foreground">
        Showing <span className="font-semibold text-foreground">{filtered.length}</span>{" "}
        catering {filtered.length === 1 ? "package" : "packages"}
      </p>

      {filtered.length === 0 ? (
        <div className="surface-surreal mt-6 rounded-3xl px-6 py-16 text-center">
          <p className="text-lg font-bold text-foreground">
            {packages.length === 0
              ? "No catering packages published yet"
              : "No matching packages found"}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {packages.length === 0
              ? "Catering Managers can create packages from their dashboard."
              : "Try clearing your search term or selecting a different category."}
          </p>
          {packages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                handleSelectCategory("All");
              }}
              className="mt-5 cursor-pointer rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((pkg) => (
            <Link
              key={pkg._id}
              href={`/services/${pkg._id}`}
              className="surface-surreal group flex flex-col overflow-hidden rounded-3xl transition-all hover:-translate-y-1 hover:border-primary/50"
            >
              <div className="relative h-56 w-full overflow-hidden">
                <Image
                  src={pkg.image}
                  alt={pkg.title}
                  fill
                  unoptimized
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="badge-photo absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.07em]">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" />
                  {pkg.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                    <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                    {pkg.rating > 0
                      ? `${pkg.rating.toFixed(1)} (${pkg.reviewCount})`
                      : "New"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {pkg.minGuests}–{pkg.maxGuests}
                  </span>
                </div>

                <h2 className="mt-3 text-xl font-bold tracking-tight text-foreground group-hover:text-primary">
                  {pkg.title}
                </h2>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {pkg.shortDescription}
                </p>

                <p className="mt-4 text-xs text-muted-foreground">
                  Curated by{" "}
                  <span className="font-semibold text-foreground">
                    {pkg.managerName}
                  </span>
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                  <div>
                    <span className="text-xl font-bold text-foreground">
                      ${pkg.pricePerGuest}
                    </span>
                    <span className="text-xs text-muted-foreground"> / guest</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                    View Package
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
