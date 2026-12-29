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
          {packages.map((pkg) => (
            <article
              key={pkg._id}
              className="surface-surreal group flex flex-col overflow-hidden rounded-3xl"
            >
              <div className="relative h-48 w-full overflow-hidden">
                <Image
                  src={pkg.image}
                  alt={pkg.title}
                  fill
                  unoptimized
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="badge-photo absolute left-3 top-3 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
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
                <h2 className="text-lg font-bold text-foreground">{pkg.title}</h2>
                <div className="mt-1.5 flex-1">
                  <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {pkg.shortDescription}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-xs">
                  <div>
                    <p className="text-base font-bold text-foreground">
                      ৳{Number(pkg.pricePerGuest).toLocaleString()}
                      <span className="text-[11px] font-normal text-muted-foreground">
                        {" "}
                        / person
                      </span>
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-muted-foreground">
                      <Users className="h-3.5 w-3.5 text-primary" />
                      Min. {pkg.minGuests} guests
                    </p>
                  </div>
                  <Link
                    href={`/packages/${pkg._id}`}
                    className="inline-flex h-9 items-center gap-1 rounded-full bg-accent px-4 font-semibold text-accent-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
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
