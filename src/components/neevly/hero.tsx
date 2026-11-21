import { Link } from "@tanstack/react-router";
import { ArrowRight, ScanLine, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { exampleFamily } from "@/lib/neevly/model";
import { EmergencyIdCard } from "./emergency-id-card";

const demo = { ...exampleFamily()[0]!, id: "neevly-demo-card" };

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-hero">
      <div aria-hidden className="paper-grain pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 pb-24 pt-10 md:px-8 lg:grid-cols-[1.1fr_1fr] lg:pb-28 lg:pt-14">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          <Button asChild variant="hero" size="xl" className="px-7">
            <Link to="/workspace">
              Open Family Vault & Card Studio <ArrowRight />
            </Link>
          </Button>

          <p className="eyebrow mt-10">Zero-server family emergency & memory system</p>
          <h1 className="mt-4 text-5xl font-semibold leading-[1.03] md:text-6xl xl:text-[4.4rem]">
            In a medical emergency, <span className="italic text-bronze">every second counts.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-espresso-soft md:text-xl">
            —and scattered records shouldn't stand between your loved ones and life-saving care. Neevly is the world's
            first zero-server family emergency and memory system, ensuring blood groups, critical allergies, and medical
            histories are ready in one scan when resources cannot fail you.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-bronze/40 bg-alabaster/70 px-4 py-2 text-sm font-semibold text-bronze">
            <ShieldCheck className="h-4 w-4 shrink-0" /> Your data remains with you — stored strictly on your device.
          </p>

          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-espresso/15 pt-6">
            {[
              ["1 scan", "to read a full profile"],
              ["0", "servers or sign-ups"],
              ["8-digit", "lock for private data"],
            ].map(([n, l]) => (
              <div key={l}>
                <dt className="font-display text-2xl font-semibold md:text-3xl">{n}</dt>
                <dd className="mt-1 text-sm text-muted-foreground">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-lg">
          <div className="animate-float" style={{ ["--tilt" as string]: "1.5deg" }}>
            <EmergencyIdCard member={demo} className="shadow-lift" />
          </div>
          <div className="animate-float absolute -bottom-9 -left-2 flex items-center gap-3 rounded-full border-2 border-espresso bg-alabaster py-2.5 pl-2.5 pr-5 shadow-lift sm:-left-8" style={{ animationDelay: "-2s" }}>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-espresso text-alabaster">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold">Zero servers</span>
              <span className="block text-xs text-muted-foreground">Lives only on your family's device</span>
            </span>
          </div>
          <div className="animate-float absolute -right-3 -top-6 hidden items-center gap-2 rounded-full border border-alert/40 bg-alert-soft px-4 py-2 text-sm font-semibold text-alert shadow-card sm:flex" style={{ animationDelay: "-4s" }}>
            <ScanLine className="h-4 w-4" /> Scan — no PIN needed
          </div>
        </div>
      </div>
    </section>
  );
}
