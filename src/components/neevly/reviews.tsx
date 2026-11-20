import { Quote } from "lucide-react";

import { cn } from "@/lib/utils";

// Placeholder testimonials — replace with real, permission-granted reviews before launch.
const REVIEWS = [
  {
    quote: "When Baba fainted at the market, the paramedic scanned the card on his phone cover and knew about his stent and penicillin allergy before the ambulance doors closed.",
    name: "Priyanka S.",
    role: "Daughter & caregiver",
    place: "Kolkata",
    kind: "Family",
  },
  {
    quote: "In casualty we waste minutes guessing. A scannable card with blood group, allergies and current medicines is exactly what we need at triage.",
    name: "Dr. Arvind R.",
    role: "Emergency physician",
    place: "Bengaluru",
    kind: "Doctor",
  },
  {
    quote: "My mother reads her medicine list herself now. The extra-large text mode made her feel independent again.",
    name: "Farhan M.",
    role: "Son",
    place: "Lucknow",
    kind: "Family",
  },
  {
    quote: "I look after three elderly clients. Switching between their cards takes one tap, and the fridge copies keep the night staff on track.",
    name: "Sister Mary J.",
    role: "Home-care nurse",
    place: "Kochi",
    kind: "Caregiver",
  },
  {
    quote: "Wi-Fi and bank passwords behind a separate lock, medical details open for emergencies — that split is what convinced me.",
    name: "Neha & Karan T.",
    role: "Parents of two",
    place: "Pune",
    kind: "Family",
  },
  {
    quote: "Patients often arrive without records. A complete allergy history in one scan can prevent a dangerous prescribing error.",
    name: "Dr. Meenakshi I.",
    role: "Family physician",
    place: "Chennai",
    kind: "Doctor",
  },
];

export function Reviews() {
  return (
    <section id="reviews" className="scroll-mt-16 bg-beige py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Voices from families, caregivers & doctors</p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">Calm, when it matters most.</h2>
        </div>
        <div className="mt-14 columns-1 gap-5 md:columns-2 lg:columns-3">
          {REVIEWS.map((r, i) => (
            <figure
              key={r.name}
              className={cn(
                "mb-5 break-inside-avoid rounded-2xl border-2 p-7",
                i % 3 === 1 ? "border-espresso bg-espresso text-alabaster" : "border-espresso/15 bg-alabaster",
              )}
            >
              <Quote className={cn("h-7 w-7", i % 3 === 1 ? "text-bronze-soft" : "text-bronze")} />
              <blockquote className="mt-4 font-display text-xl leading-snug">{r.quote}</blockquote>
              <figcaption className="mt-6 flex items-end justify-between gap-3">
                <span>
                  <span className="block font-semibold">{r.name}</span>
                  <span className={cn("block text-sm", i % 3 === 1 ? "text-alabaster/70" : "text-muted-foreground")}>
                    {r.role} · {r.place}
                  </span>
                </span>
                <span className={cn("rounded-full px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wider", i % 3 === 1 ? "bg-bronze text-alabaster" : "bg-beige text-bronze")}>
                  {r.kind}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
