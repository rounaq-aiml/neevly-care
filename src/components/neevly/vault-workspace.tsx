import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Copy,
  KeyRound,
  Link2,
  Lock,
  LockOpen,
  Plus,
  Printer,
  ShieldCheck,
  Trash2,
  Type,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
  encodeCard,
  filledItems,
  isValidPin,
  MAX_ITEMS,
  pinMatches,
  TEMPLATE_ORDER,
  TEMPLATES,
  whatsappSummary,
  type CardItem,
  type FamilyCard,
  type TemplateId,
} from "@/lib/vault";
import { FamilyCardView, TEMPLATE_ICONS } from "./family-card-view";
import { LockedCard } from "./locked-card";
import { PinField } from "./pin-field";

interface Props {
  /** Full-screen workspace page vs. embedded on the landing page. */
  fullscreen?: boolean;
}

function fromTemplate(id: TemplateId, largeText: boolean): FamilyCard {
  const s = TEMPLATES[id].sample;
  return { ...s, items: s.items.map((i) => ({ ...i })), largeText };
}

export function VaultWorkspace({ fullscreen }: Props) {
  const [card, setCard] = useState<FamilyCard>(() => fromTemplate("medicine", false));
  const [pinEnabled, setPinEnabled] = useState(false);
  const [pin, setPin] = useState("");
  const [unlocked, setUnlocked] = useState(false);

  const pinReady = pinEnabled && isValidPin(pin);
  const locked = pinReady && !unlocked;
  const hasContent = filledItems(card).length > 0;

  // Any change to the PIN locks the preview again.
  useEffect(() => {
    setUnlocked(false);
  }, [pin, pinEnabled]);

  const def = TEMPLATES[card.template];

  function updateItem(idx: number, patch: Partial<CardItem>) {
    setCard((c) => ({
      ...c,
      items: c.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    }));
  }

  async function copyText(text: string, success: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(success);
    } catch {
      toast.error("Your browser blocked copying. Try again after tapping the page.");
    }
  }

  async function copyLink() {
    const token = await encodeCard(card, pinReady ? pin : undefined);
    const url = `${window.location.origin}/card#${token}`;
    await copyText(
      url,
      pinReady ? "PIN-locked link copied. Share the PIN separately." : "Private link copied.",
    );
  }

  return (
    <div
      className={cn(
        "grid overflow-hidden border-espresso bg-alabaster lg:grid-cols-[minmax(360px,440px)_1fr]",
        fullscreen ? "min-h-[calc(100vh-4rem)] border-t" : "rounded-2xl border-2 shadow-lift",
      )}
    >
      {/* LEFT — Warm Beige control panel */}
      <aside
        className={cn(
          "no-print border-b-2 border-espresso bg-beige p-6 md:p-8 lg:border-b-0 lg:border-r-2",
          fullscreen && "lg:max-h-[calc(100vh-4rem)] lg:overflow-y-auto",
        )}
      >
        <div className="flex items-center justify-between">
          <p className="eyebrow">Control panel</p>
          {!fullscreen && (
            <Button asChild variant="link" size="sm" className="h-auto p-0 text-bronze">
              <Link to="/workspace">
                Open Full Workspace <ArrowUpRight />
              </Link>
            </Button>
          )}
        </div>

        {/* Templates */}
        <fieldset className="mt-5">
          <legend className="text-sm font-semibold">1 · Choose a template</legend>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {TEMPLATE_ORDER.map((id) => {
              const Icon = TEMPLATE_ICONS[id];
              const active = card.template === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setCard(fromTemplate(id, card.largeText))}
                  aria-pressed={active}
                  className={cn(
                    "flex items-start gap-2.5 rounded-lg border-2 p-3 text-left text-sm transition-all",
                    active
                      ? "border-espresso bg-alabaster shadow-sm"
                      : "border-transparent bg-beige-deep/60 hover:border-espresso/30 hover:bg-alabaster/70",
                  )}
                >
                  <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", active ? "text-bronze" : "text-espresso-soft")} />
                  <span className="font-medium leading-tight">{TEMPLATES[id].name}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Title */}
        <div className="mt-7">
          <Label htmlFor="card-title" className="text-sm font-semibold">
            2 · Card title
          </Label>
          <Input
            id="card-title"
            value={card.title}
            maxLength={120}
            onChange={(e) => setCard((c) => ({ ...c, title: e.target.value }))}
            placeholder={def.name}
            className="mt-2 h-11 border-espresso/25 bg-alabaster text-base"
          />
        </div>

        {/* Items */}
        <div className="mt-7">
          <p className="text-sm font-semibold">3 · Items</p>
          <div className="mt-2 grid grid-cols-[1fr_1fr_auto] gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            <span>{def.labelHint}</span>
            <span>{def.detailHint}</span>
            <span className="w-9" />
          </div>
          <ul className="mt-1.5 space-y-2">
            {card.items.map((item, idx) => (
              <li key={idx} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                <Input
                  aria-label={`${def.labelHint} ${idx + 1}`}
                  value={item.label}
                  maxLength={200}
                  onChange={(e) => updateItem(idx, { label: e.target.value })}
                  className="h-10 border-espresso/25 bg-alabaster"
                />
                <Input
                  aria-label={`${def.detailHint} ${idx + 1}`}
                  value={item.detail}
                  maxLength={400}
                  onChange={(e) => updateItem(idx, { detail: e.target.value })}
                  className="h-10 border-espresso/25 bg-alabaster"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove item ${idx + 1}`}
                  onClick={() => setCard((c) => ({ ...c, items: c.items.filter((_, i) => i !== idx) }))}
                  className="h-10 w-9 text-espresso-soft hover:bg-beige-deep hover:text-destructive"
                >
                  <Trash2 />
                </Button>
              </li>
            ))}
          </ul>
          <Button
            type="button"
            variant="quiet"
            size="sm"
            disabled={card.items.length >= MAX_ITEMS}
            onClick={() =>
              setCard((c) => ({ ...c, items: [...c.items, { label: "", detail: "" }] }))
            }
            className="mt-3"
          >
            <Plus /> Add item
          </Button>
        </div>

        {/* Toggles */}
        <div className="mt-8 space-y-3">
          <div className="flex items-center justify-between gap-4 rounded-lg border border-espresso/15 bg-alabaster/70 p-4">
            <div className="flex items-start gap-3">
              <Type className="mt-0.5 h-5 w-5 text-bronze" />
              <div>
                <Label htmlFor="xl-text" className="text-sm font-semibold">
                  Senior Extra-Large Text
                </Label>
                <p className="text-xs text-muted-foreground">Bigger, bolder lines for easy reading.</p>
              </div>
            </div>
            <Switch
              id="xl-text"
              checked={card.largeText}
              onCheckedChange={(v) => setCard((c) => ({ ...c, largeText: v }))}
            />
          </div>

          <div className="rounded-lg border border-espresso/15 bg-alabaster/70 p-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <KeyRound className="mt-0.5 h-5 w-5 text-bronze" />
                <div>
                  <Label htmlFor="pin-lock" className="text-sm font-semibold">
                    4-Digit Family PIN Lock
                  </Label>
                  <p className="text-xs text-muted-foreground">Optional. Locks the card and its link.</p>
                </div>
              </div>
              <Switch id="pin-lock" checked={pinEnabled} onCheckedChange={setPinEnabled} />
            </div>
            {pinEnabled && (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <PinField value={pin} onChange={setPin} masked ariaLabel="Set family PIN" />
                <span className="text-xs text-muted-foreground">
                  {pinReady ? "PIN set — preview is locked." : "Enter 4 digits"}
                </span>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* RIGHT — Alabaster live preview */}
      <section
        className={cn(
          "relative bg-alabaster p-6 md:p-10",
          fullscreen && "lg:max-h-[calc(100vh-4rem)] lg:overflow-y-auto",
        )}
      >
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Live preview</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-espresso-soft">
              <ShieldCheck className="h-4 w-4 text-bronze" /> Made in your browser. Nothing uploaded.
            </p>
          </div>
          {pinReady && unlocked && (
            <Button variant="quiet" size="sm" onClick={() => setUnlocked(false)}>
              <Lock /> Lock again
            </Button>
          )}
        </div>

        <div className={cn("mx-auto mt-6", card.largeText ? "max-w-2xl" : "max-w-xl")}>
          {locked ? (
            <LockedCard onAttempt={(attempt) => {
              const ok = pinMatches(pin, attempt);
              if (ok) setUnlocked(true);
              return ok;
            }} />
          ) : (
            <FamilyCardView card={card} className="print-area" />
          )}

          <div className="no-print mt-6 grid gap-2 sm:grid-cols-3">
            <Button
              variant="bronze"
              disabled={locked || !hasContent}
              onClick={() => copyText(whatsappSummary(card), "WhatsApp summary copied.")}
            >
              <Copy /> Copy WhatsApp Summary
            </Button>
            <Button variant="panel" className="rounded-full" disabled={locked || !hasContent} onClick={() => window.print()}>
              <Printer /> Print / Save Fridge Copy
            </Button>
            <Button variant="panel" className="rounded-full" disabled={!hasContent || (pinEnabled && !pinReady)} onClick={copyLink}>
              {pinReady ? <Lock /> : <Link2 />} Copy {pinReady ? "Locked" : "Private"} Link
            </Button>
          </div>
          {locked && (
            <p className="no-print mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
              <LockOpen className="h-3.5 w-3.5" /> Unlock the preview to copy or print it.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
