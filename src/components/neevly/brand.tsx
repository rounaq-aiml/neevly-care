import { cn } from "@/lib/utils";

export const BRAND_NAME = "Neevly";
export const FOUNDER_NAME = "Rounaq Bag";
export const FOUNDER_TITLE = "Founder";

/**
 * Neevly logo: a house roof rising from a foundation line ("Neev"),
 * sheltering a heart-shield. The roof follows currentColor; accents use bronze.
 */
export function NeevlyLogo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const accent = tone === "light" ? "text-bronze-soft" : "text-bronze";
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden
      className={cn("shrink-0", tone === "light" ? "text-alabaster" : "text-espresso", className)}
    >
      {/* Roof and walls */}
      <path
        d="M11.5 37V20.2L24 9.2l12.5 11V37"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Roof eave flourish */}
      <path
        d="M6.5 23.4 24 7.6l17.5 15.8"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.45"
      />
      {/* Heart-shield */}
      <path
        className={accent}
        fill="currentColor"
        d="M24 34.2c-4.6-2.6-6.6-5.6-6.6-8.7 0-2.3 1.7-3.9 3.7-3.9 1.3 0 2.3.6 2.9 1.6.6-1 1.6-1.6 2.9-1.6 2 0 3.7 1.6 3.7 3.9 0 3.1-2 6.1-6.6 8.7Z"
      />
      {/* Foundation — "Neev" */}
      <path className={accent} d="M7 41.2h34" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function BrandMark({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <NeevlyLogo tone={tone} className="h-9 w-9" />
      <span className="font-display text-xl font-semibold tracking-tight">{BRAND_NAME}</span>
    </span>
  );
}
