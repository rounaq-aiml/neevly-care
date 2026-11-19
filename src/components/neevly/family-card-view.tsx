import { BookHeart, HeartPulse, Pill, Wifi } from "lucide-react";

import { cn } from "@/lib/utils";
import { filledItems, TEMPLATES, type FamilyCard, type TemplateId } from "@/lib/vault";

export const TEMPLATE_ICONS: Record<TemplateId, typeof Pill> = {
  medicine: Pill,
  emergency: HeartPulse,
  wifi: Wifi,
  recipe: BookHeart,
};

interface Props {
  card: FamilyCard;
  className?: string;
  compact?: boolean;
}

/** The dual-tone family card: beige header band, alabaster body, espresso type. */
export function FamilyCardView({ card, className, compact }: Props) {
  const def = TEMPLATES[card.template];
  const Icon = TEMPLATE_ICONS[card.template];
  const items = filledItems(card);
  const xl = card.largeText;

  return (
    <article
      className={cn(
        "overflow-hidden rounded-xl border-2 border-espresso bg-card text-espresso shadow-card",
        className,
      )}
    >
      <header className="flex items-start justify-between gap-4 border-b-2 border-espresso bg-beige px-6 py-5">
        <div className="min-w-0">
          <p className="eyebrow">{def.name}</p>
          <h3
            className={cn(
              "mt-1.5 break-words font-display font-semibold leading-tight",
              compact ? "text-xl" : xl ? "text-4xl md:text-5xl" : "text-2xl md:text-3xl",
            )}
          >
            {card.title.trim() || def.name}
          </h3>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-espresso bg-alabaster text-bronze">
          <Icon className="h-5 w-5" />
        </span>
      </header>

      {items.length === 0 ? (
        <p className="px-6 py-10 text-center text-muted-foreground">
          Add a line on the left and it appears here.
        </p>
      ) : (
        <ol className="divide-y divide-espresso/15">
          {items.map((item, idx) => (
            <li
              key={idx}
              className={cn(
                "flex gap-4 px-6",
                compact ? "py-3" : xl ? "py-5" : "py-4",
              )}
            >
              <span
                className={cn(
                  "shrink-0 font-display font-semibold text-bronze tabular-nums",
                  xl ? "w-10 text-3xl" : "w-7 text-lg",
                )}
              >
                {String(idx + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <p
                  className={cn(
                    "break-words font-semibold leading-snug",
                    compact ? "text-sm" : xl ? "text-2xl md:text-3xl" : "text-lg",
                  )}
                >
                  {item.label}
                </p>
                {item.detail.trim() && (
                  <p
                    className={cn(
                      "mt-0.5 break-words leading-snug text-espresso-soft",
                      compact ? "text-xs" : xl ? "text-xl md:text-2xl" : "text-base",
                    )}
                  >
                    {item.detail}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}

      <footer className="flex items-center justify-between border-t border-espresso/15 bg-alabaster px-6 py-3 text-xs text-muted-foreground">
        <span>Neevly · kept on your device</span>
        {xl && <span className="font-semibold text-bronze">Large-print</span>}
      </footer>
    </article>
  );
}
