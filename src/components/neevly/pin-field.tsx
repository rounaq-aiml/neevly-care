import { useContext } from "react";
import { OTPInput, OTPInputContext, REGEXP_ONLY_DIGITS } from "input-otp";

import { cn } from "@/lib/utils";

interface PinFieldProps {
  value: string;
  onChange: (v: string) => void;
  onComplete?: (v: string) => void;
  masked?: boolean;
  size?: "md" | "lg";
  invalid?: boolean;
  autoFocus?: boolean;
  ariaLabel: string;
}

function Slot({ index, masked, size, invalid }: { index: number; masked?: boolean | undefined; size: "md" | "lg"; invalid?: boolean | undefined }) {
  const ctx = useContext(OTPInputContext);
  const slot = ctx.slots[index];
  return (
    <div
      className={cn(
        "relative grid place-items-center rounded-md border-2 bg-alabaster font-display font-semibold text-espresso transition-all",
        size === "lg" ? "h-16 w-14 text-3xl" : "h-12 w-11 text-xl",
        invalid ? "border-destructive" : slot?.isActive ? "border-bronze" : "border-espresso/30",
      )}
    >
      {slot?.char ? (masked ? "•" : slot.char) : null}
      {slot?.hasFakeCaret && (
        <span className="absolute h-6 w-px animate-caret-blink bg-espresso" />
      )}
    </div>
  );
}

/** Four-digit family PIN entry. */
export function PinField({
  value,
  onChange,
  onComplete,
  masked,
  size = "md",
  invalid,
  autoFocus,
  ariaLabel,
}: PinFieldProps) {
  return (
    <OTPInput
      maxLength={4}
      value={value}
      onChange={onChange}
      onComplete={(v: string) => onComplete?.(v)}
      pattern={REGEXP_ONLY_DIGITS}
      inputMode="numeric"
      autoFocus={autoFocus}
      aria-label={ariaLabel}
      containerClassName="flex items-center gap-2"
    >
      {[0, 1, 2, 3].map((i) => (
        <Slot key={i} index={i} masked={masked} size={size} invalid={invalid} />
      ))}
    </OTPInput>
  );
}
