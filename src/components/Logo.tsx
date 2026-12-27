import Link from "next/link";

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export default function Logo({ className = "", showText = true }: LogoProps) {
  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-2.5 select-none focus:outline-none ${className}`}
      aria-label="CaterPro Home"
    >
      {/* Bespoke Surreal Cloche & Iris Emblem */}
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-card shadow-sm transition-all duration-300 group-hover:border-primary/60 group-hover:shadow-[0_0_20px_-4px_rgba(110,58,224,0.45)] dark:group-hover:shadow-[0_0_22px_-4px_rgba(148,99,255,0.6)]">
        <svg
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className="h-5 w-5 transition-transform duration-300 group-hover:scale-105"
        >
          {/* Cloche knob / botanical finial */}
          <circle cx="14" cy="6.25" r="1.75" className="fill-success" />
          {/* Dome arc */}
          <path
            d="M5.5 18.5C5.5 13.53 9.31 9.5 14 9.5C18.69 9.5 22.5 13.53 22.5 18.5"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            className="text-foreground"
          />
          {/* Amethyst iris crescent inside dome */}
          <path
            d="M10 15.2C11.2 13.9 12.6 13.25 14 13.25C15.4 13.25 16.8 13.9 18 15.2"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            className="text-primary"
          />
          {/* Serving tray base */}
          <path
            d="M3.5 20.5H24.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="text-foreground"
          />
        </svg>
      </span>

      {showText && (
        <span className="flex items-baseline gap-0.5 font-sans tracking-tight">
          <span className="text-lg font-bold tracking-[-0.03em] text-foreground sm:text-xl">
            Cater
          </span>
          <span className="text-lg font-semibold tracking-[-0.02em] text-primary sm:text-xl">
            Pro
          </span>
          <span
            aria-hidden="true"
            className="ml-0.5 mb-0.5 inline-block h-1.5 w-1.5 rounded-full bg-success"
          />
        </span>
      )}
    </Link>
  );
}
