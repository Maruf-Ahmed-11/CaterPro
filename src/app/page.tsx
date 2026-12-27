import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import {
  SAMPLE_CATEGORIES,
  SAMPLE_PACKAGES,
  SAMPLE_REVIEWS,
} from "@/lib/sample-data";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Explore & Select",
    description:
      "Compare verified catering packages with transparent per-guest pricing and full menu breakdowns.",
    icon: UtensilsCrossed,
  },
  {
    step: "02",
    title: "Request Booking",
    description:
      "Submit your event date, venue, guest count, and dietary notes. No upfront payment required.",
    icon: CalendarCheck,
  },
  {
    step: "03",
    title: "Service Delivered",
    description:
      "Your Catering Manager confirms availability, prepares the menu, and marks the event Completed.",
    icon: CheckCircle2,
  },
  {
    step: "04",
    title: "Pay & Review",
    description:
      "Settle the full invoice securely after completion via Stripe, then share your dining review.",
    icon: CreditCard,
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* HERO SECTION — High-Contrast Surreal Midnight/Cloud Editorial Split */}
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
          <div className="lg:col-span-7">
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
                href="/sign-up"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-border bg-card px-7 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
              >
                <span>Host or List Catering</span>
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-border/80 pt-6 text-xs text-muted-foreground sm:gap-10">
              <div>
                <p className="text-xl font-bold text-foreground">45+</p>
                <p>Verified Culinary Teams</p>
              </div>
              <div>
                <p className="text-xl font-bold text-foreground">1,200+</p>
                <p>Events Delivered</p>
              </div>
              <div>
                <p className="text-xl font-bold text-foreground">4.9 / 5</p>
                <p>Average Host Rating</p>
              </div>
            </div>
          </div>

          {/* Right: Editorial Visual Frame */}
          <div className="lg:col-span-5">
            <div className="surface-surreal relative overflow-hidden rounded-3xl p-3">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl">
                <Image
                  src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1000&q=80"
                  alt="Curated banquet catering spread"
                  fill
                  unoptimized
                  priority
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0C0A24]/90 via-[#0C0A24]/20 to-transparent"
                />

                <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-[#0C0A24]/80 p-4 text-[#EEF0F6] backdrop-blur-md">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-[#B89EFF]">
                        Featured Signature Menu
                      </p>
                      <p className="mt-0.5 text-base font-bold">
                        Royal Midnight Banquet
                      </p>
                    </div>
                    <span className="rounded-full bg-[#8FA866]/20 px-3 py-1 text-xs font-semibold text-[#CFE3AC] ring-1 ring-[#8FA866]/40">
                      $28 / guest
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-[#A5AAC6]">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-[#B89EFF]" />
                      100–600 guests
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#8FA866]" />
                      Pay after completion
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EVENT CATEGORIES */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="badge-moss inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
              Occasions
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
              Built for every gathering scale
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <span>Browse all packages</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SAMPLE_CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/services?category=${encodeURIComponent(category.name)}`}
              className="surface-surreal group rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:border-primary/50"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-foreground transition-colors group-hover:text-primary">
                  {category.name}
                </h3>
                <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {category.description}
              </p>
            </Link>
          ))}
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
                Featured catering packages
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

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {SAMPLE_PACKAGES.map((pkg) => (
              <Link
                key={pkg._id}
                href={`/services/${pkg._id}`}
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
                  <span className="badge-amethyst absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm">
                    {pkg.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1 font-medium text-foreground">
                      <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                      {pkg.rating.toFixed(1)}
                    </span>
                    <span>{pkg.minGuests}–{pkg.maxGuests} guests</span>
                  </div>

                  <h3 className="mt-2.5 text-lg font-bold tracking-tight text-foreground group-hover:text-primary">
                    {pkg.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-muted-foreground">
                    {pkg.shortDescription}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3.5">
                    <div>
                      <span className="text-lg font-bold text-foreground">
                        ${pkg.pricePerGuest}
                      </span>
                      <span className="text-xs text-muted-foreground"> / guest</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                      Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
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

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map(({ step, title, description, icon: Icon }) => (
            <div key={step} className="surface-surreal rounded-3xl p-6">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs font-bold text-muted-foreground">
                  {step}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-bold text-foreground">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* REVIEWS */}
      <section className="border-t border-border/70 bg-secondary/30">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="badge-moss inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
                Host Stories
              </span>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
                Trusted by discerning hosts
              </h2>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {SAMPLE_REVIEWS.map((review) => (
              <figure key={review._id} className="surface-surreal rounded-3xl p-6">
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
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-primary/30 bg-[#0C0A24] px-6 py-14 text-center text-[#EEF0F6] sm:px-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#8B5CF6]/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[#8FA866]/20 blur-3xl"
          />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Planning a wedding, summit, or private celebration?
            </h2>
            <p className="mt-3 text-sm text-[#A5AAC6] sm:text-base">
              Browse fixed-price packages today or register as a Catering Manager
              to manage bookings from a dedicated studio.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3.5">
              <Link
                href="/services"
                className="glow-amethyst inline-flex h-12 items-center gap-2 rounded-full bg-[#8B5CF6] px-7 text-sm font-semibold text-[#0C0A24] transition-opacity hover:opacity-95"
              >
                <span>Browse Packages</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 text-sm font-semibold text-[#EEF0F6] transition-colors hover:bg-white/10"
              >
                <span>Talk to Our Team</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
