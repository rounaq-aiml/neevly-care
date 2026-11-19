import { createFileRoute } from "@tanstack/react-router";

import { SiteHeader } from "@/components/neevly/site-header";
import { VaultWorkspace } from "@/components/neevly/vault-workspace";

export const Route = createFileRoute("/workspace")({
  head: () => ({
    meta: [
      { title: "Family Vault Workspace — Neevly" },
      {
        name: "description",
        content:
          "Build medicine schedules, emergency contacts, Wi-Fi guest cards and family recipes — privately, in your browser.",
      },
      { property: "og:title", content: "Family Vault Workspace — Neevly" },
      {
        property: "og:description",
        content: "The full-screen Neevly card maker. No sign-up, nothing uploaded.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WorkspacePage,
});

function WorkspacePage() {
  return (
    <div className="min-h-screen bg-alabaster">
      <SiteHeader />
      <main>
        <h1 className="sr-only">Neevly Family Vault Workspace</h1>
        <VaultWorkspace fullscreen />
      </main>
    </div>
  );
}
