import { Link } from "@tanstack/react-router";
import { ArrowDown, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TEMPLATES } from "@/lib/vault";
import { FamilyCardView } from "./family-card-view";

const medicine = { ...TEMPLATES.medicine.sample, largeText: false };
const emergency = { ...TEMPLATES.emergency.sample, largeText: false };

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-hero">
      <div aria-hidden className="paper-grain pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 pb-24 pt-16 md:px-8 lg:grid-cols-[1.1fr_1fr] lg:pb-32 lg:pt-24">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          <p className="eyebrow">Zero-Server AI Family Second-Brain</p>
          <h1 className="mt-5 text-5xl font-semibold leading-[1.02] md:text-6xl xl:text-7xl">
            Your Family's Private Second Brain.
            <span className="mt-2 block italic text-bronze">Zero Servers. Zero Leaks.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-espresso-soft">
            Medicines, emergency numbers, Wi-Fi and Didima's recipes — kept on large, clear cards
            that live only in your browser and travel as PIN-locked links.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Button asChild variant="hero" size="xl">
              <a href="#vault">
                Launch Family Vault App <ArrowDown />
              </a>
            </Button>
            <Button asChild variant="quiet" size="xl">
              <Link to="/workspace">Open Full Workspace</Link>
            </Button>
          </div>
          <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-espresso/15 pt-6">
            {[
              ["0", "servers"],
              ["0", "sign-ups"],
              ["100%", "on your device"],
            ].map(([n, l]) => (
              <div key={l}>
                <dt className="font-display text-3xl font-semibold">{n}</dt>
                <dd className="text-sm text-muted-foreground">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div
            className="animate-float absolute -left-6 top-10 hidden w-[78%] opacity-90 sm:block"
            style={{ ["--tilt" as string]: "-6deg", animationDelay: "-3s" }}
            aria-hidden
          >
            <FamilyCardView card={emergency} compact />
          </div>
          <div
            className="animate-float relative ml-auto w-[88%]"
            style={{ ["--tilt" as string]: "2deg" }}
          >
            <FamilyCardView card={medicine} />
          </div>

          <div className="animate-float absolute -bottom-8 left-2 flex items-center gap-3 rounded-full border-2 border-espresso bg-alabaster py-2.5 pl-2.5 pr-5 shadow-lift sm:left-8" style={{ animationDelay: "-1.5s" }}>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-espresso text-alabaster">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold">Privacy-first</span>
              <span className="block text-xs text-muted-foreground">Nothing ever leaves this device</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
