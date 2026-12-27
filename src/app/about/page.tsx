import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChefHat, ShieldCheck, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us | CaterPro",
  description:
    "Learn how CaterPro unites customers, catering managers, and platform admins around transparent event dining.",
};

const STAKEHOLDERS = [
  {
    title: "Customers",
    description:
      "Discover verified catering packages, compare fixed menus, request bookings with zero upfront fees, track progress, pay post-event, and leave honest reviews.",
    icon: Users,
  },
  {
    title: "Catering Managers",
    description:
      "Publish curated packages and menus, review incoming event requests, accept or decline based on capacity, update live preparation status, and mark events completed.",
    icon: ChefHat,
  },
  {
    title: "Platform Admins",
    description:
      "Oversee users, approve catering managers, organize service categories, monitor platform activity, and keep quality standards high across every booking.",
    icon: ShieldCheck,
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <div className="max-w-3xl">
        <span className="badge-amethyst inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
          About CaterPro
        </span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          One calm platform for{" "}
          <span className="text-amethyst-gradient">modern catering</span>.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
          Booking catering for weddings, corporate summits, birthdays, and family
          gatherings used to mean juggling phone calls, PDF menus, and uncertain
          quotes. CaterPro replaces scattered channels with a transparent,
          centralized booking and service management system.
        </p>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
        {STAKEHOLDERS.map(({ title, description, icon: Icon }) => (
          <div key={title} className="surface-surreal rounded-3xl p-7">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <Icon className="h-6 w-6" />
            </span>
            <h2 className="mt-5 text-xl font-bold text-foreground">{title}</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>
        ))}
      </div>

      <div className="surface-surreal mt-14 flex flex-col items-start justify-between gap-6 rounded-3xl p-8 md:flex-row md:items-center">
        <div className="max-w-xl">
          <h2 className="text-2xl font-bold text-foreground">
            Ready to experience organized event catering?
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Browse curated packages or open your dashboard to manage upcoming
            celebrations.
          </p>
        </div>
        <Link
          href="/services"
          className="glow-amethyst inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-95"
        >
          <span>Explore Services</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
