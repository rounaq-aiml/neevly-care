import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FeaturePointers } from "@/components/neevly/feature-pointers";
import { FounderSection } from "@/components/neevly/founder-section";
import { Hero } from "@/components/neevly/hero";
import { SiteFooter } from "@/components/neevly/site-footer";
import { SiteHeader } from "@/components/neevly/site-header";
import { VaultWorkspace } from "@/components/neevly/vault-workspace";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Neevly — Your Family's Private Second Brain" },
      {
        name: "description",
        content:
          "Zero-server family cards for medicines, emergency contacts, Wi-Fi and recipes. Large senior-friendly text, PIN-locked links, nothing stored online.",
      },
      { property: "og:title", content: "Neevly — Your Family's Private Second Brain" },
      {
        property: "og:description",
        content: "Zero servers. Zero leaks. Private, PIN-locked family cards made in your browser.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <Hero />
        <FeaturePointers />
        <section id="vault" className="scroll-mt-16 border-t border-espresso/10 bg-alabaster pb-24 pt-20 md:pb-32">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="no-print mb-10 flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="eyebrow">The Family Vault</p>
                <h2 className="mt-3 text-4xl font-semibold md:text-5xl">Make a card in a minute.</h2>
                <p className="mt-3 max-w-xl text-lg text-espresso-soft">
                  Pick a template, fill in the lines, and lock it with a family PIN if you like.
                </p>
              </div>
              <Button asChild variant="hero" size="lg" className="h-12">
                <Link to="/workspace">
                  Open Full Workspace <ArrowUpRight />
                </Link>
              </Button>
            </div>
            <VaultWorkspace />
          </div>
        </section>
        <FounderSection />
      </main>
      <SiteFooter />
    </div>
  );
}
