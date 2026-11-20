import { forwardRef } from "react";
import { TriangleAlert } from "lucide-react";

import { useQrSvg } from "@/hooks/use-qr-svg";
import { cn } from "@/lib/utils";
import { cardNumber, criticalAllergiesText, emergencyQrText, type Member } from "@/lib/neevly/model";
import { NeevlyLogo } from "./brand";

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
      <div className="mt-0.5 break-words font-semibold leading-snug">{children}</div>
    </div>
  );
}

/** Official-style digital emergency health ID with a locally generated, PIN-free QR code. */
export const EmergencyIdCard = forwardRef<HTMLDivElement, { member: Member; className?: string }>(
  function EmergencyIdCard({ member: m, className }, ref) {
    const { text } = emergencyQrText(m);
    const qr = useQrSvg(text);
    const hasAllergies = m.allergies.some((a) => a.allergen.trim());
    const contact = [m.emergencyContactName.trim(), m.emergencyContactPhone.trim()].filter(Boolean);

    return (
      <div
        ref={ref}
        className={cn("overflow-hidden rounded-2xl border-2 border-espresso bg-card text-espresso shadow-card", className)}
      >
        <div className="flex items-center justify-between gap-3 bg-espresso px-5 py-3 text-alabaster">
          <div className="flex items-center gap-2.5">
            <NeevlyLogo tone="light" className="h-7 w-7" />
            <div className="leading-tight">
              <p className="font-display text-base font-semibold">Emergency Health ID</p>
              <p className="text-[0.6rem] uppercase tracking-[0.2em] text-alabaster/70">Neevly · Digital medical card</p>
            </div>
          </div>
          <span className="grid h-8 w-8 place-items-center rounded-md bg-alert font-display text-xl font-bold leading-none text-alert-foreground" aria-hidden>
            +
          </span>
        </div>

        <div className="grid grid-cols-[1fr_auto] gap-5 p-5">
          <div className="min-w-0 space-y-3.5">
            <Field label="Name">
              <span className="font-display text-2xl">{m.fullName.trim() || "—"}</span>
            </Field>
            <div className="flex gap-5">
              <div>
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Blood group</p>
                <p className="mt-1 inline-grid min-w-14 place-items-center rounded-md border-2 border-alert px-2 py-0.5 font-display text-2xl font-bold text-alert">
                  {m.bloodGroup || "?"}
                </p>
              </div>
              <Field label="Emergency contact" className="flex-1">
                {contact.length ? (
                  <>
                    <span className="block text-lg tabular-nums">{m.emergencyContactPhone.trim() || "—"}</span>
                    {m.emergencyContactName.trim() && (
                      <span className="block text-sm font-normal text-espresso-soft">{m.emergencyContactName.trim()}</span>
                    )}
                  </>
                ) : (
                  "—"
                )}
              </Field>
            </div>
            <Field label="Address">
              <span className="text-sm font-medium">{m.address.trim() || "—"}</span>
            </Field>
          </div>

          <div className="flex w-36 flex-col items-center">
            <div
              className="aspect-square w-full overflow-hidden rounded-md border border-espresso/30 bg-card [&>svg]:h-full [&>svg]:w-full"
              role="img"
              aria-label="Emergency QR code"
              dangerouslySetInnerHTML={qr ? { __html: qr } : undefined}
            />
            <p className="mt-1.5 text-center text-[0.6rem] font-semibold uppercase leading-tight tracking-wider text-espresso-soft">
              Scan · no PIN
            </p>
          </div>
        </div>

        <div className={cn("flex gap-3 border-t-2 px-5 py-3", hasAllergies ? "border-alert bg-alert-soft" : "border-espresso/15 bg-beige")}>
          <TriangleAlert className={cn("mt-0.5 h-5 w-5 shrink-0", hasAllergies ? "text-alert" : "text-espresso-soft")} />
          <div className="min-w-0">
            <p className={cn("text-[0.62rem] font-bold uppercase tracking-[0.18em]", hasAllergies ? "text-alert" : "text-muted-foreground")}>
              Critical allergies
            </p>
            <p className={cn("break-words font-semibold leading-snug", hasAllergies && "text-alert")}>{criticalAllergiesText(m)}</p>
          </div>
        </div>

        <div className="flex justify-between border-t border-espresso/15 px-5 py-2 text-[0.62rem] uppercase tracking-wider text-muted-foreground">
          <span className="tabular-nums">{cardNumber(m)}</span>
          <span>Kept on the family's device</span>
        </div>
      </div>
    );
  },
);
