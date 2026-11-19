import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Copy, Printer } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { FamilyCardView } from "@/components/neevly/family-card-view";
import { LockedCard } from "@/components/neevly/locked-card";
import { SiteHeader } from "@/components/neevly/site-header";
import { decodeCard, isLockedToken, whatsappSummary, type FamilyCard } from "@/lib/vault";

export const Route = createFileRoute("/card")({
  head: () => ({
    meta: [
      { title: "A Family Card — Neevly" },
      { name: "description", content: "A private Neevly family card, opened in your browser." },
      { property: "og:title", content: "A Family Card — Neevly" },
      { property: "og:description", content: "Someone shared a private Neevly card with you." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CardPage,
});

type State =
  | { kind: "loading" }
  | { kind: "missing" }
  | { kind: "locked"; token: string }
  | { kind: "open"; card: FamilyCard }
  | { kind: "error"; message: string };

function CardPage() {
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    const token = window.location.hash.slice(1);
    if (!token) return setState({ kind: "missing" });
    if (isLockedToken(token)) return setState({ kind: "locked", token });
    decodeCard(token)
      .then((card) => setState({ kind: "open", card }))
      .catch((e: Error) => setState({ kind: "error", message: e.message }));
  }, []);

  return (
    <div className="min-h-screen bg-beige">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-5 py-14">
        <p className="eyebrow no-print text-center">Shared privately with you</p>
        <h1 className="no-print mt-2 text-center text-3xl font-semibold">Your family card</h1>
        <div className="mt-8">
          {state.kind === "loading" && <p className="text-center text-muted-foreground">Opening…</p>}
          {(state.kind === "missing" || state.kind === "error") && (
            <div className="rounded-xl border-2 border-espresso bg-alabaster p-10 text-center">
              <p className="text-lg">
                {state.kind === "error" ? state.message : "This link has no card in it."}
              </p>
              <Button asChild variant="hero" className="mt-6">
                <Link to="/workspace">Make a card</Link>
              </Button>
            </div>
          )}
          {state.kind === "locked" && (
            <LockedCard
              onAttempt={async (pin) => {
                try {
                  const card = await decodeCard(state.token, pin);
                  setState({ kind: "open", card });
                  return true;
                } catch {
                  return false;
                }
              }}
            />
          )}
          {state.kind === "open" && (
            <>
              <FamilyCardView card={state.card} className="print-area" />
              <div className="no-print mt-6 grid gap-2 sm:grid-cols-2">
                <Button
                  variant="bronze"
                  onClick={() =>
                    navigator.clipboard
                      .writeText(whatsappSummary(state.card))
                      .then(() => toast.success("WhatsApp summary copied."))
                  }
                >
                  <Copy /> Copy WhatsApp Summary
                </Button>
                <Button variant="panel" className="rounded-full" onClick={() => window.print()}>
                  <Printer /> Print / Save Fridge Copy
                </Button>
              </div>
            </>
          )}
        </div>
        <p className="no-print mt-10 text-center text-sm text-muted-foreground">
          This card was opened entirely in your browser. Neevly never received it.
        </p>
      </main>
    </div>
  );
}
