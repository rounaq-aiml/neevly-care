import { cn } from "@/lib/utils";

export const BRAND_NAME = "Neevly";
export const FOUNDER_NAME = "Rounaq Bag";
export const FOUNDER_TITLE = "Founder";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden
        className="relative grid h-8 w-8 place-items-center rounded-md border border-espresso bg-beige font-display text-lg leading-none text-espresso"
      >
        N
        <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border border-alabaster bg-bronze" />
      </span>
      <span className="font-display text-xl font-semibold tracking-tight">{BRAND_NAME}</span>
    </span>
  );
}
