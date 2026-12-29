"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import { ArrowRight, Heart, Loader2, Trash2, Users } from "lucide-react";
import type { CateringPackage } from "@/types";

export default function CustomerWishlistPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/wishlist")
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setPackages(Array.isArray(data.packages) ? data.packages : []);
      })
      .catch(() => {
        if (!cancelled) toast.error("Failed to load your saved packages.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRemove = async (packageId: string) => {
    setRemovingId(packageId);
    try {
      const res = await fetch(
        `/api/wishlist?packageId=${encodeURIComponent(packageId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        toast.error("Could not remove package from wishlist.");
        return;
      }
      setPackages((prev) => prev.filter((p) => p._id !== packageId));
      toast.success("Removed from wishlist.");
    } catch {
      toast.error("Network error updating wishlist.");
    } finally {
      setRemovingId(null);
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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="badge-amethyst inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
            Saved Favorites
          </span>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Wishlist
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Compare your favorite catering packages and book whenever your event date is ready.
          </p>
        </div>
        <Link
          href="/packages"
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-5 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
        >
          <span>Explore More</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {packages.length === 0 ? (
        <div className="surface-surreal rounded-3xl px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-primary">
            <Heart className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-foreground">
            No saved packages yet
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Tap the heart icon on any catering package to save it here for quick access.
          </p>
          <Link
            href="/packages"
            className="glow-amethyst mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-6 text-xs font-semibold text-primary-foreground"
          >
            Browse Catering Packages
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {packages.map((pkg, idx) => (
            <article
              key={pkg._id}
              className="surface-surreal group flex flex-col overflow-hidden rounded-3xl border border-border/80 shadow-[0_14px_34px_-12px_rgba(12,10,36,0.22)] transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/60 hover:shadow-[0_24px_48px_-14px_rgba(110,58,224,0.32)] dark:border-white/12 dark:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.75)] dark:hover:border-[#B89EFF]/55 dark:hover:shadow-[0_24px_52px_-12px_rgba(139,92,246,0.35)]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary">
                <Link href={`/packages/${pkg._id}`} className="block h-full w-full">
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
                  disabled={removingId === pkg._id}
                  onClick={() => handleRemove(pkg._id)}
                  aria-label={`Remove ${pkg.title} from wishlist`}
                  className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-background/85 text-destructive backdrop-blur-sm transition-colors hover:bg-destructive hover:text-destructive-foreground disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  <span className="font-mono text-primary dark:text-[#B89EFF]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="inline-flex items-center gap-1 normal-case tracking-normal">
                    <Users className="h-3 w-3 text-primary" />
                    Min. {pkg.minGuests} guests
                  </span>
                </div>

                <Link href={`/packages/${pkg._id}`}>
                  <h2 className="mt-2.5 text-lg font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary dark:group-hover:text-[#D2C1FF]">
                    {pkg.title}
                  </h2>
                </Link>

                <div className="mt-2 flex-1">
                  <p className="line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
                    {pkg.shortDescription}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/70 pt-3.5">
                  <div className="tabular-kpi">
                    <span className="text-xl font-bold tracking-tight text-foreground">
                      ৳{Number(pkg.pricePerGuest).toLocaleString()}
                    </span>
                    <span className="ml-1 text-[11px] font-medium text-muted-foreground">
                      / guest
                    </span>
                  </div>
                  <Link
                    href={`/packages/${pkg._id}`}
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
    </div>
  );
}
