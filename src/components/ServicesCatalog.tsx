"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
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
  const [fetching, setFetching] = useState(false);
  const [total, setTotal] = useState(0);
  const [totalAvailable, setTotalAvailable] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(urlCategory);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [debouncedMinPrice, setDebouncedMinPrice] = useState("");
  const [debouncedMaxPrice, setDebouncedMaxPrice] = useState("");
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

  // Debounce free-text search & price inputs before querying backend API
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
      setDebouncedMinPrice(minPrice.trim());
      setDebouncedMaxPrice(maxPrice.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query, minPrice, maxPrice]);

  // Load categories list & user wishlist once
  useEffect(() => {
    let cancelled = false;
    fetch("/api/categories")
      .then((r) => r.json())
      .catch(() => ({ categories: [] }))
      .then((catData) => {
        if (cancelled) return;
        const cats: string[] = Array.isArray(catData.categories)
          ? (catData.categories as Category[]).map((c) => c.name)
          : [];
        setCategories(Array.from(new Set(cats)).filter(Boolean));
      });
    fetch("/api/wishlist")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data || !Array.isArray(data.wishlistIds)) return;
        setWishlistIds(new Set(data.wishlistIds.map(String)));
      })
      .catch(() => {
        // user may not be signed in
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleWishlist = async (packageId: string) => {
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId }),
      });
      if (res.status === 401) {
        toast.error("Please log in to save packages to your wishlist.");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not update wishlist.");
        return;
      }
      setWishlistIds((prev) => {
        const next = new Set(prev);
        if (data.saved) next.add(packageId);
        else next.delete(packageId);
        return next;
      });
      toast.success(data.saved ? "Saved to wishlist!" : "Removed from wishlist.");
    } catch {
      toast.error("Network error updating wishlist.");
    }
  };

  // Backend-driven search, filtering, sorting, and pagination
  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", String(PAGE_SIZE));
    params.set("sort", sortBy);

    if (selectedCategory && selectedCategory.toLowerCase() !== "all") {
      params.set("category", selectedCategory);
    }
    if (debouncedQuery) {
      params.set("q", debouncedQuery);
    }
    if (debouncedMinPrice !== "") {
      params.set("minPrice", debouncedMinPrice);
    }
    if (debouncedMaxPrice !== "") {
      params.set("maxPrice", debouncedMaxPrice);
    }

    const startFrame = window.requestAnimationFrame(() => {
      if (!cancelled) setFetching(true);
    });

    fetch(`/api/packages?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const list: CateringPackage[] = Array.isArray(data.packages)
          ? data.packages
          : [];
        setPackages(list);
        setTotal(Number(data.total ?? list.length));
        setTotalAvailable(Number(data.totalAvailable ?? data.total ?? list.length));
        setTotalPages(Math.max(1, Number(data.totalPages ?? 1)));
      })
      .catch(() => {
        if (cancelled) return;
        setPackages([]);
        setTotal(0);
        setTotalPages(1);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
          setFetching(false);
        }
      });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(startFrame);
    };
  }, [selectedCategory, debouncedQuery, debouncedMinPrice, debouncedMaxPrice, sortBy, page]);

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

  const hasActiveFilters =
    Boolean(query.trim()) ||
    selectedCategory.toLowerCase() !== "all" ||
    Boolean(minPrice) ||
    Boolean(maxPrice) ||
    sortBy !== "featured";

  const clearFilters = () => {
    setQuery("");
    setDebouncedQuery("");
    setMinPrice("");
    setMaxPrice("");
    setDebouncedMinPrice("");
    setDebouncedMaxPrice("");
    setSortBy("featured");
    setPage(1);
    handleSelectCategory("All");
  };

  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;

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
            {total === 0 ? 0 : `${startIndex + 1}–${Math.min(startIndex + PAGE_SIZE, total)}`}
          </span>{" "}
          of <span className="font-semibold text-foreground">{total}</span> matching{" "}
          {total === 1 ? "package" : "packages"} ({totalAvailable} total available)
        </p>
        {fetching && (
          <span className="inline-flex items-center gap-1.5 text-primary">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Updating results...
          </span>
        )}
      </div>

      {/* Grid */}
      {packages.length === 0 ? (
        <div className="surface-surreal mt-6 rounded-3xl px-6 py-16 text-center">
          <p className="text-lg font-bold text-foreground">
            {totalAvailable === 0
              ? "No catering packages published yet"
              : "No matching packages found"}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {totalAvailable === 0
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
        <div
          className={`mt-8 grid grid-cols-1 gap-6 transition-opacity md:grid-cols-2 lg:grid-cols-3 ${
            fetching ? "opacity-70" : "opacity-100"
          }`}
        >
          {packages.map((pkg, idx) => (
            <article
              key={pkg._id}
              className="surface-surreal group flex flex-col overflow-hidden rounded-3xl border border-border/80 shadow-[0_14px_34px_-12px_rgba(12,10,36,0.22)] transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/60 hover:shadow-[0_24px_48px_-14px_rgba(110,58,224,0.32)] dark:border-white/12 dark:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.75)] dark:hover:border-[#B89EFF]/55 dark:hover:shadow-[0_24px_52px_-12px_rgba(139,92,246,0.35)]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary">
                <Link href={`${detailBase}/${pkg._id}`} className="block h-full w-full">
                  <Image
                    src={pkg.image}
                    alt={pkg.title}
                    fill
                    unoptimized
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>
                <span className="badge-photo pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em]">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" />
                  {pkg.category}
                </span>
                <button
                  type="button"
                  onClick={() => toggleWishlist(pkg._id)}
                  aria-label={
                    wishlistIds.has(pkg._id)
                      ? `Remove ${pkg.title} from wishlist`
                      : `Save ${pkg.title} to wishlist`
                  }
                  className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-background/85 text-foreground backdrop-blur-sm transition-colors hover:text-primary"
                >
                  <Heart
                    className={`h-4 w-4 ${
                      wishlistIds.has(pkg._id)
                        ? "fill-primary text-primary"
                        : ""
                    }`}
                  />
                </button>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  <span className="font-mono text-primary dark:text-[#B89EFF]">
                    {String(startIndex + idx + 1).padStart(2, "0")}
                  </span>
                  <span className="inline-flex items-center gap-2 normal-case tracking-normal">
                    <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                      <Star className="h-3 w-3 fill-primary text-primary" />
                      {pkg.rating > 0
                        ? `${pkg.rating.toFixed(1)} (${pkg.reviewCount})`
                        : "New"}
                    </span>
                    <span className="opacity-40">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3 w-3 text-primary" />
                      Min. {pkg.minGuests} guests
                    </span>
                  </span>
                </div>

                <Link href={`${detailBase}/${pkg._id}`}>
                  <h2 className="mt-2.5 text-lg font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary dark:group-hover:text-[#D2C1FF]">
                    {pkg.title}
                  </h2>
                </Link>

                <div className="mt-2 flex-1">
                  <p className="line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
                    {pkg.shortDescription}
                  </p>
                </div>

                <p className="mt-3 text-xs text-muted-foreground">
                  Curated by{" "}
                  <span className="font-semibold text-foreground">
                    {pkg.managerName}
                  </span>
                </p>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/70 pt-3.5">
                  <div className="tabular-kpi">
                    <span className="text-xl font-bold tracking-tight text-foreground">
                      ৳{pkg.pricePerGuest.toLocaleString()}
                    </span>
                    <span className="ml-1 text-[11px] font-medium text-muted-foreground">
                      / guest
                    </span>
                  </div>
                  <Link
                    href={`${detailBase}/${pkg._id}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground"
                  >
                    <span>View</span>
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
