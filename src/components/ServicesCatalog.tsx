"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
  Users,
} from "lucide-react";
import type { CateringPackage, Category } from "@/types";

const PAGE_SIZE = 6;

export default function ServicesCatalog() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlCategory = searchParams.get("category") || "All";
  const detailBase = pathname?.startsWith("/services") ? "/services" : "/packages";

  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(urlCategory);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">(
    "featured"
  );
  const [page, setPage] = useState(1);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setSelectedCategory(urlCategory);
      setPage(1);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [urlCategory]);

  const handleSelectCategory = (cat: string) => {
    setSelectedCategory(cat);
    setPage(1);
    const params = new URLSearchParams(searchParams.toString());
    if (cat === "All") {
      params.delete("category");
    } else {
      params.set("category", cat);
    }
    const qs = params.toString();
    const base = pathname || "/packages";
    router.replace(qs ? `${base}?${qs}` : base, { scroll: false });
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
        const combined = Array.from(
          new Set([...cats, ...list.map((p) => p.category)])
        ).filter(Boolean);
        setPackages(list);
        setCategories(combined);
      })
      .finally(() => setLoading(false));
  }, []);

  const hasActiveFilters =
    Boolean(query.trim()) ||
    selectedCategory.toLowerCase() !== "all" ||
    Boolean(minPrice) ||
    Boolean(maxPrice) ||
    sortBy !== "featured";

  const clearFilters = () => {
    setQuery("");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("featured");
    setPage(1);
    handleSelectCategory("All");
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const targetCat = selectedCategory.trim().toLowerCase();
    const min = minPrice !== "" ? Number(minPrice) : null;
    const max = maxPrice !== "" ? Number(maxPrice) : null;

    const list = packages.filter((pkg) => {
      const pkgCat = String(pkg.category || "").trim().toLowerCase();
      const matchesCategory =
        targetCat === "all" || pkgCat === targetCat || pkgCat.includes(targetCat);
      const matchesQuery =
        !q ||
        pkg.title.toLowerCase().includes(q) ||
        pkg.shortDescription.toLowerCase().includes(q) ||
        pkg.managerName.toLowerCase().includes(q) ||
        (pkg.menuItems || []).some((item) =>
          (typeof item === "string" ? item : item.name || "")
            .toLowerCase()
            .includes(q)
        );
      const matchesMin = min === null || !Number.isFinite(min) || pkg.pricePerGuest >= min;
      const matchesMax = max === null || !Number.isFinite(max) || pkg.pricePerGuest <= max;
      return matchesCategory && matchesQuery && matchesMin && matchesMax;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.pricePerGuest - b.pricePerGuest);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.pricePerGuest - a.pricePerGuest);
    }
    return list;
  }, [packages, query, selectedCategory, minPrice, maxPrice, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginated = filtered.slice(startIndex, startIndex + PAGE_SIZE);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div>
      {/* Controls Bar */}
      <div className="surface-surreal space-y-4 rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search packages by name or dish..."
              aria-label="Search catering packages"
              className="h-10 w-full rounded-full border border-input bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
            />
          </div>

          {/* Price Range + Sort */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 rounded-full border border-input bg-background px-3 py-1">
              <span className="text-[11px] font-semibold text-muted-foreground">৳</span>
              <input
                type="number"
                min={0}
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(1);
                }}
                placeholder="Min"
                aria-label="Minimum price per person"
                className="w-16 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <span className="text-xs text-muted-foreground">–</span>
              <input
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                placeholder="Max"
                aria-label="Maximum price per person"
                className="w-16 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as "featured" | "price-asc" | "price-desc");
                  setPage(1);
                }}
                aria-label="Sort packages"
                className="h-10 rounded-full border border-input bg-background px-3.5 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-secondary px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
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
      </div>

      {/* Results Summary */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
        <p>
          Showing{" "}
          <span className="font-semibold text-foreground">
            {filtered.length === 0 ? 0 : `${startIndex + 1}–${Math.min(startIndex + PAGE_SIZE, filtered.length)}`}
          </span>{" "}
          of <span className="font-semibold text-foreground">{filtered.length}</span> matching{" "}
          {filtered.length === 1 ? "package" : "packages"} ({packages.length} total available)
        </p>
      </div>

      {/* Grid */}
      {paginated.length === 0 ? (
        <div className="surface-surreal mt-6 rounded-3xl px-6 py-16 text-center">
          <p className="text-lg font-bold text-foreground">
            {packages.length === 0
              ? "No catering packages published yet"
              : "No matching packages found"}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {packages.length === 0
              ? "Catering Managers can create packages from their dashboard."
              : "Try adjusting your search term, category, or price range."}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 cursor-pointer rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground"
            >
              Clear All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {paginated.map((pkg) => (
            <article
              key={pkg._id}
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
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Users className="h-3.5 w-3.5 text-primary" />
                    Min. {pkg.minGuests} guests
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
                      ৳{pkg.pricePerGuest.toLocaleString()}
                    </span>
                    <span className="text-xs text-muted-foreground"> / person</span>
                  </div>
                  <Link
                    href={`${detailBase}/${pkg._id}`}
                    className="inline-flex items-center gap-1 rounded-full bg-accent px-4 py-1.5 text-xs font-semibold text-accent-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    <span>View Details</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-10 flex items-center justify-center gap-2"
        >
          <button
            type="button"
            disabled={safePage === 1}
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </button>

          {Array.from({ length: totalPages }).map((_, idx) => {
            const num = idx + 1;
            const active = num === safePage;
            return (
              <button
                key={num}
                type="button"
                onClick={() => {
                  setPage(num);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                aria-current={active ? "page" : undefined}
                className={`h-9 w-9 cursor-pointer rounded-full text-xs font-semibold transition-colors ${
                  active
                    ? "glow-amethyst bg-primary text-primary-foreground"
                    : "border border-border bg-card text-foreground hover:border-primary"
                }`}
              >
                {num}
              </button>
            );
          })}

          <button
            type="button"
            disabled={safePage === totalPages}
            onClick={() => {
              setPage((p) => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </nav>
      )}
    </div>
  );
}
