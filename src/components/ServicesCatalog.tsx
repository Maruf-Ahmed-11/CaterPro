"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Search, SlidersHorizontal, Star, Users } from "lucide-react";
import type { CateringPackage } from "@/types";

interface ServicesCatalogProps {
  packages: CateringPackage[];
  categories: string[];
}

export default function ServicesCatalog({
  packages,
  categories,
}: ServicesCatalogProps) {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(
    categories.includes(initialCategory) ? initialCategory : "All"
  );
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">(
    "featured"
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = packages.filter((pkg) => {
      const matchesCategory =
        selectedCategory === "All" || pkg.category === selectedCategory;
      const matchesQuery =
        !q ||
        pkg.title.toLowerCase().includes(q) ||
        pkg.shortDescription.toLowerCase().includes(q) ||
        pkg.managerName.toLowerCase().includes(q) ||
        pkg.menuItems.some((item) => item.toLowerCase().includes(q));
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

  return (
    <div>
      {/* Controls Bar */}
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
            onClick={() => setSelectedCategory("All")}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              selectedCategory === "All"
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
              onClick={() => setSelectedCategory(cat)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === cat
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

      {/* Results Count */}
      <p className="mt-6 text-xs font-medium text-muted-foreground">
        Showing <span className="font-semibold text-foreground">{filtered.length}</span>{" "}
        catering {filtered.length === 1 ? "package" : "packages"}
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="surface-surreal mt-6 rounded-3xl px-6 py-16 text-center">
          <p className="text-lg font-bold text-foreground">
            No matching packages found
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Try clearing your search term or selecting a different event category.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("All");
            }}
            className="mt-5 cursor-pointer rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground"
          >
            Reset Filters
          </button>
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
                <span className="badge-amethyst absolute left-3 top-3 rounded-full px-3 py-1 text-[11px] font-semibold backdrop-blur-sm">
                  {pkg.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                    <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                    {pkg.rating.toFixed(1)} ({pkg.reviewCount})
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
