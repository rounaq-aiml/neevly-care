import { ArrowRight, Eye, HeartHandshake, LockKeyhole, Vault } from "lucide-react";

import { useReveal } from "@/hooks/use-reveal";
import { cn } from "@/lib/utils";

const POINTERS = [
  {
    icon: Vault,
    kicker: "What this is",
    title: "A zero-login memory vault for the whole family.",
    body: "Daily medicines, emergency contacts, Wi-Fi details and family recipes — on clean cards you can make in a minute, with no account and no app to install.",
  },
  {
    icon: Eye,
    kicker: "How it helps daily",
    title: "Readable in seconds, by every generation.",
    body: "Large, high-contrast, senior-friendly type so parents and grandparents can find the right dose or number at a glance — on screen or on the fridge.",
  },
  {
    icon: LockKeyhole,
    kicker: "Privacy-first architecture",
    title: "100% browser-local. Nothing on any cloud.",
    body: "Cards are built in your browser and encoded directly into PIN-locked links. There is no server holding your family's details — so there is nothing to breach.",
  },
  {
    icon: HeartHandshake,
    kicker: "Market & social impact",
    title: "Easing eldercare for millions of families.",
    body: "Multi-generational homes juggle medicines, caregivers and visitors every day. Neevly removes that friction without asking anyone to trust a database.",
  },
];

function Pointer({ p, index }: { p: (typeof POINTERS)[number]; index: number }) {
  const { ref, visible } = useReveal<HTMLLIElement>(0.35);
  const Icon = p.icon;
  return (
    <li
      ref={ref}
      data-visible={visible}
      className="reveal relative grid grid-cols-[auto_1fr] gap-6 pb-16 last:pb-0 md:gap-10"
      style={{ transitionDelay: `${index * 60}ms` }}
    >
      <div className="relative flex flex-col items-center">
        <span
          className={cn(
            "relative z-10 grid h-16 w-16 place-items-center rounded-full border-2 border-espresso transition-colors duration-700",
            visible ? "bg-espresso text-alabaster" : "bg-alabaster text-espresso",
          )}
        >
          <Icon className="h-6 w-6" />
        </span>
        <span
          aria-hidden
          className={cn(
            "absolute top-16 h-full w-0.5 origin-top bg-bronze/50 transition-transform duration-1000 ease-out",
            visible ? "scale-y-100" : "scale-y-0",
            index === POINTERS.length - 1 && "hidden",
          )}
        />
      </div>
      <div className="pt-1">
        <p className="flex items-center gap-3">
          <span className="font-display text-sm font-semibold text-bronze">0{index + 1}</span>
          <span className="eyebrow">{p.kicker}</span>
          <ArrowRight className={cn("h-4 w-4 text-bronze", visible && "animate-nudge")} />
        </p>
        <h3 className="mt-3 text-2xl font-semibold leading-snug md:text-3xl">{p.title}</h3>
        <p className="mt-3 max-w-xl text-lg leading-relaxed text-espresso-soft">{p.body}</p>
      </div>
    </li>
  );
}

export function FeaturePointers() {
  return (
    <section id="how" className="scroll-mt-16 bg-alabaster py-24 md:py-32">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">How Neevly works</p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">
            Four things every family should know.
          </h2>
          <p className="mt-5 max-w-sm text-lg text-espresso-soft">
            Scroll through the essentials — then make your first card below.
          </p>
        </div>
        <ol>
          {POINTERS.map((p, i) => (
            <Pointer key={p.kicker} p={p} index={i} />
          ))}
        </ol>
      </div>
    </section>
  );
}
