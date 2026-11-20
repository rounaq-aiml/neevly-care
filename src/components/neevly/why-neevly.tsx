import { ArrowUpRight, BellRing, HandHeart, Pill, Users } from "lucide-react";

import { useReveal } from "@/hooks/use-reveal";
import { cn } from "@/lib/utils";

const BLOCKS = [
  {
    icon: Pill,
    kicker: "Daily medication management",
    title: "The right tablet, at the right time, for the right person.",
    body: [
      "In multi-generational homes, medicines pile up: Dad's diabetes tablets, Mom's thyroid dose, Grandma's blood thinner. Neevly gives each person a clear daily medicine stack — name, strength, dose and timing — in large type that an elder can read without their glasses.",
      "Print it as a fridge copy so a visiting relative, a new caregiver or a neighbour can follow the routine exactly, even when you are away.",
    ],
    visual: ["Metformin 500mg · 8:00 AM", "Thyronorm 50mcg · 6:30 AM", "Ecosprin 75 · after lunch"],
  },
  {
    icon: ArrowUpRight,
    kicker: "1-click medicine reordering",
    title: "Never run out of a life-sustaining medicine again.",
    body: [
      "Running out of blood-pressure tablets on a Sunday night is how small lapses become hospital visits. Every medicine in Neevly carries a Buy Now button that opens a refill search for that exact medicine in a new tab.",
      "No retyping long drug names, no hunting through old prescriptions — compare pharmacies and reorder in seconds.",
    ],
    visual: ["Amlodipine 5mg — Buy Now ↗", "Metformin 500mg — Buy Now ↗", "Vitamin D3 — Buy Now ↗"],
  },
  {
    icon: Users,
    kicker: "Multi-member family management",
    title: "Everyone you care for, one tap apart.",
    body: [
      "Add as many family members as you look after — parents, grandparents, children, even a live-in caregiver. Each has a separate emergency card, allergy list, history and medicine stack, switched with a single pill at the top of the studio.",
      "One household backup file holds the whole family, so moving to a new phone takes seconds, not an afternoon.",
    ],
    visual: ["Dad · B+", "Mom · O+", "Grandma · A−", "Aarav · O+"],
  },
  {
    icon: HandHeart,
    kicker: "Social & healthcare impact",
    title: "Dignified care for ageing parents, everywhere.",
    body: [
      "Millions of families coordinate eldercare across cities and time zones, and emergency teams lose precious minutes piecing together a patient's history. Neevly puts the essentials into one card that any hospital can read — without forcing families to trust yet another database.",
      "Because it is free of servers, it costs nothing to run per family, works in low-connectivity areas and can be shared freely by clinics, NGOs and housing societies.",
    ],
    visual: ["Faster triage", "Fewer drug-reaction risks", "Calmer caregivers"],
  },
];

function Block({ b, i }: { b: (typeof BLOCKS)[number]; i: number }) {
  const { ref, visible } = useReveal<HTMLDivElement>(0.2);
  const Icon = b.icon;
  const flip = i % 2 === 1;
  return (
    <div ref={ref} data-visible={visible} className="reveal grid items-center gap-10 md:grid-cols-2 md:gap-16">
      <div className={cn(flip && "md:order-2")}>
        <p className="flex items-center gap-3">
          <span className="font-display text-sm font-semibold text-bronze">0{i + 1}</span>
          <span className="eyebrow">{b.kicker}</span>
        </p>
        <h3 className="mt-4 text-3xl font-semibold leading-tight md:text-4xl">{b.title}</h3>
        {b.body.map((p) => (
          <p key={p.slice(0, 20)} className="mt-4 text-lg leading-relaxed text-espresso-soft">
            {p}
          </p>
        ))}
      </div>
      <div className={cn("rounded-2xl border-2 border-espresso bg-beige p-7 shadow-card", flip && "md:order-1")}>
        <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-espresso bg-alabaster text-bronze">
          <Icon className="h-6 w-6" />
        </span>
        <ul className="mt-6 space-y-2.5">
          {b.visual.map((v) => (
            <li key={v} className="flex items-center gap-3 rounded-lg border border-espresso/15 bg-alabaster px-4 py-3 font-semibold">
              <BellRing className="h-4 w-4 shrink-0 text-bronze" />
              {v}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function WhyNeevly() {
  return (
    <section id="why" className="scroll-mt-16 border-t border-espresso/10 bg-alabaster py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Why Neevly matters</p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">Built for the everyday — ready for the worst day.</h2>
        </div>
        <div className="mt-16 space-y-24">
          {BLOCKS.map((b, i) => (
            <Block key={b.kicker} b={b} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
