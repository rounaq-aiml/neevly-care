import { useState } from "react";
import { Lock } from "lucide-react";

import { cn } from "@/lib/utils";
import { PinField } from "./pin-field";

interface Props {
  /** Return true when the PIN unlocks the card. */
  onAttempt: (pin: string) => boolean | Promise<boolean>;
  title?: string;
  className?: string;
}

export function LockedCard({ onAttempt, title = "This family card is locked", className }: Props) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function attempt(value: string) {
    setBusy(true);
    const ok = await onAttempt(value);
    setBusy(false);
    if (!ok) {
      setError(true);
      setPin("");
    }
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-xl border-2 border-espresso bg-beige px-6 py-12 text-center shadow-card",
        className,
      )}
    >
      <span className="grid h-16 w-16 place-items-center rounded-full border-2 border-espresso bg-alabaster text-bronze">
        <Lock className="h-7 w-7" />
      </span>
      <h3 className="mt-5 font-display text-2xl font-semibold">{title}</h3>
      <p className="mt-2 max-w-xs text-espresso-soft">Enter the 4-digit family PIN to see it.</p>
      <div className="mt-6">
        <PinField
          value={pin}
          onChange={(v) => {
            setPin(v);
            if (error) setError(false);
          }}
          onComplete={attempt}
          masked
          size="lg"
          invalid={error}
          ariaLabel="Family PIN"
        />
      </div>
      <p className={cn("mt-4 h-5 text-sm", error ? "font-semibold text-destructive" : "text-muted-foreground")} role="status">
        {busy ? "Checking…" : error ? "That PIN doesn't match. Try again." : ""}
      </p>
    </div>
  );
}
