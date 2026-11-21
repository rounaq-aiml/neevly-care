import { createFileRoute } from "@tanstack/react-router";

import { FamilyStudio } from "@/components/neevly/family-studio";
import { SiteHeader } from "@/components/neevly/site-header";

export const Route = createFileRoute("/workspace")({
  head: () => ({
    meta: [
      { title: "Family Vault & Card Studio — Neevly" },
      {
        name: "description",
        content:
          "Create emergency health ID cards with QR codes for every family member, plus an 8-digit locked household vault — all on your device.",
      },
      { property: "og:title", content: "Family Vault & Card Studio — Neevly" },
      {
        property: "og:description",
        content: "Emergency ID cards, allergy alerts, medicine refills and a private vault. No sign-up, nothing uploaded.",
      },
      { property: "og:url", content: "https://neevly-care.lovable.app/workspace" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://neevly-care.lovable.app/workspace" }],
  }),
  component: WorkspacePage,
});

function WorkspacePage() {
  return (
    <div className="min-h-screen bg-alabaster">
      <SiteHeader />
      <main>
        <FamilyStudio />
      </main>
    </div>
  );
}
