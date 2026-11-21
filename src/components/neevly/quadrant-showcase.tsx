import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, Check, FileLock2, QrCode, ScanLine, ShieldHalf, TriangleAlert } from "lucide-react";

import { cn } from "@/lib/utils";

const CYCLE_MS = 8000;

interface Slide {
  icon: typeof QrCode;
  kicker: string;
  label?: string;
  numbered?: boolean;
  title: string;
  body: string;
  points: string[];
  stat: [string, string];
}

const QUADRANTS: Slide[] = [
  {
    icon: QrCode,
    kicker: "Instant Emergency QR Identity",
    title: "Zero-PIN access that saves critical minutes.",
    body: "When a parent collapses at a station or a child is rushed into casualty, nobody should be hunting for a password. Every Neevly member gets an official-style Emergency Health ID with an individual QR code. Any paramedic, nurse or bystander can point an ordinary phone camera at it and read the full profile — no app, no internet, no PIN.",
    points: [
      "Name, blood group, allergies, conditions, medicines and contact in one scan",
      "Works offline: the details are inside the QR itself, not on a website",
      "Print it for the wallet or fridge, or save it as a high-res image",
    ],
    stat: ["< 5 sec", "from scan to full profile"],
  },
  {
    icon: TriangleAlert,
    kicker: "Complete Allergy & Medical History Matrix",
    title: "Stopping fatal drug reactions before they happen.",
    body: "A forgotten penicillin allergy can turn a routine injection into a crisis. Neevly gives allergies their own high-alert section, printed in red on the card and placed first in the QR. Beside it sits a complete clinical timeline — surgeries, stents, chronic conditions and the daily medicine stack — so doctors see the full picture, not fragments.",
    points: [
      "Dedicated allergen + reaction entries, always shown in red",
      "Chronic conditions and a year-by-year medical history",
      "Daily medicine stack with dose and timing for every member",
    ],
    stat: ["Red-flag", "allergies on every card"],
  },
  {
    icon: ShieldHalf,
    kicker: "Two-Tier Security",
    title: "Open emergency data. An 8-digit vault for the rest.",
    body: "Life-saving information should be easy to read; your Wi-Fi password and bank PIN should not. Neevly separates the two. Tier 1 — the Emergency Medical Card — stays open by design. Tier 2 — the Private Household Vault — holds Wi-Fi, bank and device passwords, insurance policy numbers and private notes, encrypted behind a mandatory 8-digit password.",
    points: [
      "Tier 1: open, scannable emergency medical profile",
      "Tier 2: AES-256 encrypted vault, unlocked only with your 8 digits",
      "The vault locks itself as soon as you leave it",
    ],
    stat: ["2 tiers", "open where it helps, locked where it matters"],
  },
  {
    icon: FileLock2,
    kicker: "Zero-Server Local Privacy + Encrypted Backup",
    title: "Your family's data never leaves your family.",
    body: "There is no Neevly database to hack, sell or leak. Everything is built and saved inside the browser on your own device. To protect against lost phones or cleared history, export a .neevly backup file in one tap — the vault inside it stays encrypted — and restore it on any device, any time.",
    points: [
      "No accounts, no cloud, no tracking of what you type",
      "One-tap .neevly backup and restore for every member",
      "Vault entries stay encrypted even inside the backup file",
    ],
    stat: ["0 bytes", "of family data on any server"],
  },
  {
    icon: ScanLine,
    kicker: "Emergency QR Redemption — Scan with Any Phone",
    label: "How to scan",
    numbered: true,
    title: "Point any camera. Read everything. Zero PIN.",
    body: "In an emergency, anyone nearby — a paramedic, a nurse, a neighbour — can redeem the card in seconds with the phone already in their pocket. The full emergency profile is written inside the QR code itself, so it opens even with no signal and no Neevly app.",
    points: [
      "Open the normal camera app on any iPhone or Android phone",
      "Hold it over the QR code on the wallet card, fridge copy or saved image",
      "Tap the text that pops up — name, blood group, allergies, medicines and history appear instantly",
      "No PIN, no app, no internet, no sign-in — then call the emergency contact listed",
    ],
    stat: ["0 PIN", "needed to read the card"],
  },
];

export function QuadrantShowcase() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (paused || reduced) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % QUADRANTS.length), CYCLE_MS);
    return () => clearTimeout(t);
  }, [active, paused, reduced]);

  const q = QUADRANTS[active]!;
  const Icon = q.icon;

  return (
    <section id="how" className="scroll-mt-16 bg-alabaster py-24 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="max-w-2xl">
          <p className="eyebrow">How Neevly protects your family</p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">Four pillars, one scan, one calm system.</h2>
          <p className="mt-4 text-lg text-espresso-soft">The tour plays on its own — or tap any pillar, or see how to scan a card.</p>
        </div>

        <div
          className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <div role="tablist" aria-label="Neevly pillars" className="grid grid-cols-2 gap-3 self-start">
            {QUADRANTS.map((item, i) => {
              const QIcon = item.icon;
              const on = i === active;
              return (
                <button
                  key={item.kicker}
                  role="tab"
                  id={`pillar-tab-${i}`}
                  aria-selected={on}
                  aria-controls="pillar-panel"
                  onClick={() => setActive(i)}
                  className={cn(
                    i === QUADRANTS.length - 1 && QUADRANTS.length % 2 === 1 && "col-span-2 min-h-36",
                    "relative flex min-h-44 flex-col justify-between overflow-hidden rounded-2xl border-2 p-5 text-left transition-all duration-500",
                    on ? "border-espresso bg-espresso text-alabaster shadow-lift" : "border-espresso/15 bg-beige text-espresso hover:border-espresso/40",
                  )}
                >
                  <span className="flex items-start justify-between">
                    <span className={cn("grid h-11 w-11 place-items-center rounded-full border", on ? "border-alabaster/30 bg-bronze text-alabaster" : "border-espresso/20 bg-alabaster text-bronze")}>
                      <QIcon className="h-5 w-5" />
                    </span>
                    <span className={cn("font-display text-sm font-semibold", on ? "text-bronze-soft" : "text-bronze")}>{item.label ? "Scan" : `0${i + 1}`}</span>
                  </span>
                  <span className="mt-4 block font-display text-lg font-semibold leading-snug">{item.kicker}</span>
                  {on && (
                    <>
                      <ArrowRight className="animate-nudge absolute bottom-5 right-5 hidden h-5 w-5 text-bronze-soft lg:block" aria-hidden />
                      <ArrowDown className="animate-pointer absolute bottom-5 right-5 h-5 w-5 text-bronze-soft lg:hidden" aria-hidden />
                      <span
                        key={`${active}-${paused}`}
                        aria-hidden
                        className={cn("absolute inset-x-0 bottom-0 h-1 bg-bronze", !reduced && "animate-progress")}
                        style={{ ["--cycle" as string]: `${CYCLE_MS}ms`, animationPlayState: paused ? "paused" : "running" }}
                      />
                    </>
                  )}
                </button>
              );
            })}
          </div>

          <article
            id="pillar-panel"
            role="tabpanel"
            aria-labelledby={`pillar-tab-${active}`}
            key={active}
            className="animate-in fade-in slide-in-from-right-4 rounded-2xl border-2 border-espresso bg-card p-7 shadow-card duration-500 md:p-10"
          >
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-beige text-bronze">
                <Icon className="h-6 w-6" />
              </span>
              <p className="eyebrow">
                {q.label ?? `Pillar 0${active + 1}`} · {q.kicker}
              </p>
            </div>
            <h3 className="mt-5 text-3xl font-semibold leading-tight md:text-4xl">{q.title}</h3>
            <p className="mt-4 text-lg leading-relaxed text-espresso-soft">{q.body}</p>
            <ul className="mt-6 space-y-3">
              {q.points.map((p, n) => (
                <li key={p} className="flex gap-3">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-espresso text-xs font-bold text-alabaster">
                    {q.numbered ? n + 1 : <Check className="h-3.5 w-3.5" />}
                  </span>
                  <span className="text-espresso">{p}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex items-end justify-between gap-4 border-t border-espresso/15 pt-5">
              <div>
                <p className="font-display text-3xl font-semibold text-bronze">{q.stat[0]}</p>
                <p className="text-sm text-muted-foreground">{q.stat[1]}</p>
              </div>
              <div className="flex gap-1.5" aria-hidden>
                {QUADRANTS.map((_, i) => (
                  <span key={i} className={cn("h-1.5 rounded-full transition-all", i === active ? "w-8 bg-espresso" : "w-3 bg-espresso/20")} />
                ))}
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
