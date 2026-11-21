import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Hero } from "@/components/neevly/hero";
import { QuadrantShowcase } from "@/components/neevly/quadrant-showcase";
import { Reviews } from "@/components/neevly/reviews";
import { SiteFooter } from "@/components/neevly/site-footer";
import { SiteHeader } from "@/components/neevly/site-header";
import { WhyNeevly } from "@/components/neevly/why-neevly";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Neevly — Zero-Server Family Emergency & Memory System" },
      {
        name: "description",
        content:
          "Emergency health ID cards with scannable QR codes, allergy alerts and medicine stacks for every family member — stored only on your device.",
      },
      { property: "og:title", content: "Neevly — In a medical emergency, every second counts" },
      {
        property: "og:description",
        content: "Blood groups, critical allergies and medical histories, ready in one scan. Zero servers, zero leaks.",
      },
      { property: "og:url", content: "https://neevly-care.lovable.app" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://neevly-care.lovable.app" }],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <Hero />
        <QuadrantShowcase />
        <WhyNeevly />
        <Reviews />
        <section className="bg-alabaster py-24">
          <div className="mx-auto max-w-4xl px-5 text-center md:px-8">
            <p className="eyebrow">Ready in ten minutes</p>
            <h2 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">Make the card you hope you'll never need.</h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-espresso-soft">
              Add your family, print the cards, and keep a backup. No sign-up, nothing uploaded.
            </p>
            <Button asChild variant="hero" size="xl" className="mt-8 px-7">
              <Link to="/workspace">
                Open Family Vault & Card Studio <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
