"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BadgeDollarSign,
  Briefcase,
  Cake,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  Heart,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Star,
  Trees,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import type { CateringPackage, Category, Review } from "@/types";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Explore catering packages",
    description:
      "Browse verified menus with transparent per-person pricing, dishes, and guest limits.",
    icon: UtensilsCrossed,
  },
  {
    step: "02",
    title: "Submit your event requirements",
    description:
      "Share your event date, venue, expected guests, and dietary notes with zero upfront payment.",
    icon: CalendarCheck,
  },
  {
    step: "03",
    title: "Confirm your quotation",
    description:
      "Your Catering Manager reviews availability, accepts your booking, and tracks preparation.",
    icon: CheckCircle2,
  },
  {
    step: "04",
    title: "Enjoy your event",
    description:
      "Celebrate stress-free, pay securely via Stripe once completed, and leave a verified review.",
    icon: Sparkles,
  },
];

const POPULAR_CATEGORIES = [
  {
    name: "Wedding Catering",
    filterKey: "Wedding",
    description:
      "Multi-course banquets, live carving stations, and synchronized reception service.",
    icon: Heart,
  },
  {
    name: "Corporate Catering",
    filterKey: "Corporate",
    description:
      "Executive luncheons, summit buffets, and punctual artisan coffee breaks.",
    icon: Briefcase,
  },
  {
    name: "Birthday Party Catering",
    filterKey: "Birthday",
    description:
      "Vibrant grazing spreads, shareable small plates, and custom dessert bars.",
    icon: Cake,
  },
  {
    name: "Outdoor Event Catering",
    filterKey: "Outdoor",
    description:
      "Garden soirées, rooftop BBQ grills, and weather-ready mobile kitchen setups.",
    icon: Trees,
  },
  {
    name: "Family Gathering Catering",
    filterKey: "Family",
    description:
      "Warm, comforting dishes tailored for anniversaries, reunions, and home feasts.",
    icon: Users,
  },
];

function getCategoryIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("wedding") || lower.includes("bridal")) return Heart;
  if (lower.includes("corp") || lower.includes("office") || lower.includes("gala")) return Briefcase;
  if (lower.includes("birth") || lower.includes("party")) return Cake;
  if (lower.includes("outdoor") || lower.includes("bbq") || lower.includes("garden")) return Trees;
  if (lower.includes("family") || lower.includes("private") || lower.includes("social")) return Users;
  return UtensilsCrossed;
}

const WHY_CHOOSE_ITEMS = [
  {
    title: "Verified Catering Partners",
    description:
      "Every Catering Manager is reviewed and authorized by an Admin before publishing menus or accepting events.",
    icon: ShieldCheck,
    accent: "amethyst" as const,
  },
  {
    title: "Flexible Catering Packages",
    description:
      "From intimate 10-guest dinners to 600-guest wedding banquets, pick guest ranges and add custom dietary notes.",
    icon: Layers,
    accent: "moss" as const,
  },
  {
    title: "Transparent Pricing",
    description:
      "Clear per-person rates and full included menu lists upfront — zero hidden surcharges or surprise quotations.",
    icon: BadgeDollarSign,
    accent: "amethyst" as const,
  },
  {
    title: "Easy Booking Management",
    description:
      "Track requests from Pending to Confirmed, In Progress, and Completed inside dedicated role-based dashboards.",
    icon: CalendarCheck,
    accent: "moss" as const,
  },
  {
    title: "Secure Online Payments",
    description:
      "No upfront deposit required. Settle the full quotation securely through Stripe only after event completion.",
    icon: Lock,
    accent: "amethyst" as const,
  },
];

export default function HomePage() {
  const { data: session } = authClient.useSession();
  const userRole = String(
    (session?.user as { role?: string } | undefined)?.role || ""
  ).toLowerCase();
  const isLoggedIn = Boolean(session?.user);
  const canPublish = userRole === "manager" || userRole === "admin";

  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [packagesLoading, setPackagesLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [secondaryIdx, setSecondaryIdx] = useState(0);

  useEffect(() => {
    Promise.all([
      fetch("/api/packages").then((r) => r.json()).catch(() => ({ packages: [] })),
      fetch("/api/categories").then((r) => r.json()).catch(() => ({ categories: [] })),
      fetch("/api/reviews").then((r) => r.json()).catch(() => ({ reviews: [] })),
    ])
      .then(([pkgData, catData, revData]) => {
        setPackages(Array.isArray(pkgData.packages) ? pkgData.packages : []);
        setCategories(Array.isArray(catData.categories) ? catData.categories : []);
        setReviews(Array.isArray(revData.reviews) ? revData.reviews.slice(0, 3) : []);
      })
      .finally(() => setPackagesLoading(false));
  }, []);

  const featuredPkg = packages[0];
  const secondaryPackages = packages.length > 1 ? packages.slice(1) : packages;

  useEffect(() => {
    if (secondaryPackages.length <= 1) return;
    const timer = window.setInterval(() => {
      setSecondaryIdx((prev) => (prev + 1) % secondaryPackages.length);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [secondaryPackages.length]);

  const activeSecondary =
    secondaryPackages.length > 0
      ? secondaryPackages[secondaryIdx % secondaryPackages.length]
      : null;

  return (
    <div className="flex flex-col">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-border/70">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-primary/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-success/10 blur-3xl"
        />

        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="lg:col-span-7"
          >
            <span className="badge-amethyst inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Centralized Catering Service Management</span>
            </span>

            <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-6xl">
              Orchestrate unforgettable{" "}
              <span className="text-amethyst-gradient">feasts & events</span>{" "}
              without the back-and-forth.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              CaterPro connects hosts with verified catering teams in one calm,
              organized workspace. Compare transparent menus, confirm bookings
              with zero upfront payment, and settle securely only after your
              event is completed.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/services"
                className="glow-amethyst inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground transition-all hover:opacity-95 active:scale-[0.98]"
              >
                <span>Explore Catering Services</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={canPublish ? "/dashboard" : "/contact"}
                className="inline-flex h-12 items-center gap-2 rounded-full border border-border bg-card px-7 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
              >
                <span>
                  {canPublish ? "Open Manager Studio" : "Become a Catering Partner"}
                </span>
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-border/80 pt-6 text-xs font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-success" />
                Zero upfront booking deposit
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Admin-verified catering teams
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CreditCard className="h-4 w-4 text-primary" />
                Stripe checkout after completion
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="relative lg:col-span-5"
          >
            <div className="surface-surreal relative overflow-hidden rounded-3xl p-3">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl">
                <Image
                  src={
                    featuredPkg?.image ||
                    "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1000&q=80"
                  }
                  alt={featuredPkg?.title || "Curated banquet catering spread"}
                  fill
                  unoptimized
                  priority
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0C0A24]/92 via-[#0C0A24]/25 to-transparent"
                />

                {featuredPkg && (
                  <span className="badge-photo absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.07em]">
                    <span className="h-1.5 w-1.5 rounded-full bg-success" />
                    {featuredPkg.category}
                  </span>
                )}

                <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-[#0C0A24]/82 p-4 text-[#EEF0F6] backdrop-blur-md">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-[#B89EFF]">
                        {featuredPkg ? "Featured Live Package" : "Pay After Completion"}
                      </p>
                      <p className="mt-0.5 text-base font-bold">
                        {featuredPkg?.title || "Events Served Without Friction"}
                      </p>
                    </div>
                    {featuredPkg && (
                      <span className="rounded-full bg-[#8FA866]/20 px-3 py-1 text-xs font-semibold text-[#CFE3AC] ring-1 ring-[#8FA866]/40">
                        ৳{featuredPkg.pricePerGuest.toLocaleString()} / person
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-[#A5AAC6]">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-[#B89EFF]" />
                      {featuredPkg
                        ? `${featuredPkg.minGuests}–${featuredPkg.maxGuests} guests`
                        : "Weddings · Corporate · Private"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#8FA866]" />
                      Verified checkout
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Rotating Secondary Package Preview (no overlap, cycles every 3.5s) */}
            {activeSecondary && (
              <div className="surface-surreal mt-4 overflow-hidden rounded-2xl p-2.5 transition-all hover:border-primary/50">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSecondary._id}
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -14 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                  >
                    <Link
                      href={`/services/${activeSecondary._id}`}
                      className="group flex items-center gap-3.5"
                    >
                      <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl">
                        <Image
                          src={activeSecondary.image}
                          alt={activeSecondary.title}
                          fill
                          unoptimized
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-primary">
                          {activeSecondary.category}
                        </p>
                        <p className="truncate text-sm font-bold text-foreground group-hover:text-primary">
                          {activeSecondary.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          ৳{activeSecondary.pricePerGuest.toLocaleString()} / person · {activeSecondary.minGuests}–{activeSecondary.maxGuests} guests
                        </p>
                      </div>
                      <ArrowRight className="mr-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                    </Link>
                  </motion.div>
                </AnimatePresence>

                {secondaryPackages.length > 1 && (
                  <div className="mt-2.5 flex items-center justify-center gap-1.5">
                    {secondaryPackages.map((item, idx) => {
                      const isActive = idx === secondaryIdx % secondaryPackages.length;
                      return (
                        <button
                          key={item._id}
                          type="button"
                          onClick={() => setSecondaryIdx(idx)}
                          aria-label={`Show ${item.title}`}
                          className={`h-1.5 cursor-pointer rounded-full transition-all ${
                            isActive
                              ? "w-5 bg-primary"
                              : "w-1.5 bg-border hover:bg-primary/50"
                          }`}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* POPULAR CATERING CATEGORIES */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="badge-moss inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
              Popular Occasions
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
              Popular Catering Categories
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Select an occasion to browse tailored catering packages, sample menus, and per-person pricing.
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <span>Browse all packages</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {(categories.length > 0
            ? categories.map((cat) => ({
                key: cat._id || cat.slug,
                name: cat.name,
                filterKey: cat.name,
                description:
                  cat.description ||
                  `Explore curated ${cat.name.toLowerCase()} catering packages and menus.`,
                icon: getCategoryIcon(cat.name),
                count: packages.filter(
                  (p) => p.category.toLowerCase() === cat.name.toLowerCase()
                ).length,
              }))
            : POPULAR_CATEGORIES.map((item) => ({
                key: item.name,
                name: item.name,
                filterKey: item.filterKey,
                description: item.description,
                icon: item.icon,
                count: packages.filter((p) =>
                  p.category.toLowerCase().includes(item.filterKey.toLowerCase())
                ).length,
              }))
          )
            .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
            .slice(0, 5)
            .map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.key}
                href={`/services?category=${encodeURIComponent(item.filterKey)}`}
                className="surface-surreal group flex h-full flex-col rounded-3xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="badge-amethyst rounded-full px-2.5 py-0.5 text-[10px] font-bold">
                    {item.count} {item.count === 1 ? "pkg" : "pkgs"}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                  {item.name}
                </h3>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                  <span>Explore</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED PACKAGES */}
      <section className="border-y border-border/70 bg-secondary/35">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="badge-amethyst inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
                Curated Menus
              </span>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
                Available catering packages
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              <span>View full catalog</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {packagesLoading ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((skeleton) => (
                <div
                  key={skeleton}
                  className="surface-surreal overflow-hidden rounded-3xl"
                >
                  <div className="h-48 w-full animate-pulse bg-secondary" />
                  <div className="space-y-3 p-5">
                    <div className="h-4 w-24 animate-pulse rounded-full bg-secondary" />
                    <div className="h-5 w-3/4 animate-pulse rounded-lg bg-secondary" />
                    <div className="h-10 w-full animate-pulse rounded-lg bg-secondary" />
                    <div className="flex items-center justify-between border-t border-border pt-3.5">
                      <div className="h-5 w-20 animate-pulse rounded-lg bg-secondary" />
                      <div className="h-8 w-24 animate-pulse rounded-full bg-secondary" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : packages.length === 0 ? (
            <div className="surface-surreal mt-8 rounded-3xl px-6 py-14 text-center">
              <p className="text-lg font-bold text-foreground">
                No catering packages published yet
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {canPublish
                  ? "Open your dashboard to publish the first catering package and menu."
                  : isLoggedIn
                    ? "New packages will appear here once published by a Catering Manager."
                    : "Sign in or create an account to explore upcoming catering packages."}
              </p>
              <Link
                href={isLoggedIn ? "/dashboard" : "/sign-up"}
                className="glow-amethyst mt-5 inline-flex h-10 items-center rounded-full bg-primary px-6 text-xs font-semibold text-primary-foreground"
              >
                {canPublish
                  ? "Open Dashboard to Publish"
                  : isLoggedIn
                    ? "Go to Dashboard"
                    : "Create an Account"}
              </Link>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {packages.slice(0, 4).map((pkg) => (
                <article
                  key={pkg._id}
                  className="surface-surreal group flex flex-col overflow-hidden rounded-3xl transition-all hover:-translate-y-1 hover:border-primary/50"
                >
                  <div className="relative h-48 w-full overflow-hidden">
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

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1 font-medium text-foreground">
                        <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                        {pkg.rating > 0 ? pkg.rating.toFixed(1) : "New"}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Users className="h-3.5 w-3.5 text-primary" />
                        Min. {pkg.minGuests} guests
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-lg font-bold tracking-tight text-foreground group-hover:text-primary">
                      {pkg.title}
                    </h3>
                    <div className="mt-1.5 flex-1">
                      <p className="line-clamp-2 text-sm text-muted-foreground">
                        {pkg.shortDescription}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3.5">
                      <div>
                        <span className="text-lg font-bold text-foreground">
                          ৳{pkg.pricePerGuest.toLocaleString()}
                        </span>
                        <span className="text-xs text-muted-foreground"> / person</span>
                      </div>
                      <Link
                        href={`/services/${pkg._id}`}
                        className="inline-flex items-center gap-1 rounded-full bg-accent px-3.5 py-1.5 text-xs font-semibold text-accent-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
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

          <div className="mt-10 flex justify-center">
            <Link
              href="/services"
              className="glow-amethyst inline-flex h-11 items-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground transition-all hover:opacity-95 active:scale-[0.98]"
            >
              <span>View All Catering Packages</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="badge-amethyst inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
            How CaterPro Works
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Book with confidence, pay after delivery
          </h2>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            Every booking moves through a clear, manager-verified workflow so
            you never pay upfront before your event is served.
          </p>
        </div>

        <div className="relative mt-12">
          {/* Subtle connecting timeline line on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-11 hidden h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent lg:block"
          />

          <div className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map(({ step, title, description, icon: Icon }) => (
              <div
                key={step}
                className="surface-surreal group rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-[11px] font-bold text-primary">
                    {step}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold leading-snug text-foreground">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE CATERPRO */}
      <section className="border-t border-border/70 bg-secondary/30">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="badge-moss inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
              Platform Advantages
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Why Choose CaterPro?
            </h2>
            <p className="mt-2.5 text-sm text-muted-foreground sm:text-base">
              Built to remove guesswork for event hosts while giving culinary teams an organized studio.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6">
            {WHY_CHOOSE_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const colSpan = idx < 3 ? "lg:col-span-2" : "lg:col-span-3";
              return (
                <div
                  key={item.title}
                  className={`surface-surreal group rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 ${colSpan}`}
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${
                      item.accent === "moss"
                        ? "bg-[#ebf0e2] text-success dark:bg-[#8FA866]/15"
                        : "bg-accent text-accent-foreground"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* REVIEWS */}
      {reviews.length > 0 && (
        <section className="border-t border-border/70 bg-secondary/30">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
          >
            <span className="badge-moss inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
              Verified Reviews
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
              What hosts are saying
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {reviews.map((review) => (
                <figure
                  key={review._id}
                  className="surface-surreal rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-1 hover:border-primary/50"
                >
                  <div className="flex items-center gap-1 text-primary">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-4 w-4 fill-primary text-primary"
                      />
                    ))}
                  </div>
                  <blockquote className="mt-4 text-sm leading-relaxed text-foreground">
                    “{review.comment}”
                  </blockquote>
                  <figcaption className="mt-5 border-t border-border pt-3.5 text-xs">
                    <p className="font-semibold text-foreground">
                      {review.customerName}
                    </p>
                    <p className="text-muted-foreground">Verified Booking</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </motion.div>
        </section>
      )}

      {/* PARTNER CTA */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="relative overflow-hidden rounded-[2rem] border border-primary/30 bg-[#0C0A24] px-6 py-14 text-center text-[#EEF0F6] sm:px-12 lg:py-16"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#8B5CF6]/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[#8FA866]/25 blur-3xl"
          />
          <div className="relative mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8FA866]/45 bg-[#8FA866]/15 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#CFE3AC]">
              <Sparkles className="h-3.5 w-3.5" />
              For Catering Businesses
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Bring your culinary team onto CaterPro
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#CBD0E8] sm:text-base">
              Publish custom packages, manage customer requests from one calm
              studio, and receive verified Stripe payments after every completed
              event.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3.5">
              <Link
                href={canPublish ? "/dashboard" : "/contact"}
                className="glow-amethyst inline-flex h-12 items-center gap-2 rounded-full bg-[#8B5CF6] px-7 text-sm font-semibold text-[#0C0A24] transition-transform hover:scale-[1.02] hover:opacity-95"
              >
                <span>
                  {canPublish ? "Open Manager Studio" : "Become a Catering Partner"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex h-12 items-center rounded-full border border-white/20 bg-white/5 px-7 text-sm font-semibold text-[#EEF0F6] transition-colors hover:bg-white/10"
              >
                Explore Catering Services
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
