import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/neevly/legal-page";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Use — Neevly" },
      {
        name: "description",
        content: "The plain-language terms for using Neevly, the zero-server family card vault.",
      },
      { property: "og:title", content: "Terms of Use — Neevly" },
      { property: "og:description", content: "Plain-language terms for Neevly family cards." },
      { property: "og:url", content: "https://neevly-care.lovable.app/terms" },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://neevly-care.lovable.app/terms" }],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalPage eyebrow="Legal" title="Terms of Use" updated="20 November 2026">
      <section>
        <h2>Using Neevly</h2>
        <p>
          Neevly is a free tool for keeping family emergency health cards and a private household vault in your
          browser. You may use it for personal and household purposes. No sign-up is needed, and no user data is
          collected, stored or transmitted to any Neevly server.
        </p>
      </section>
      <section>
        <h2>Not medical advice</h2>
        <p>
          Emergency cards, allergy lists and medicine stacks are only as accurate as what you enter — keep them up to
          date. Neevly does not give medical advice, and Buy Now links are web searches, not recommendations of any
          seller. Always follow your doctor's or pharmacist's instructions, and in an emergency call your local
          emergency number.
        </p>
      </section>
      <section>
        <h2>Your responsibility</h2>
        <p>
          Because we never hold your data, we cannot recover cleared browser data or a forgotten vault password.
          Export a .neevly backup regularly and keep printed copies of anything important. Emergency cards are
          readable by anyone who sees or scans them, so you decide where to keep and share them.
        </p>
      </section>
      <section>
        <h2>No warranty</h2>
        <p>
          Neevly is provided “as is”, without warranties of any kind. To the extent permitted by
          law, we are not liable for any loss arising from the use of cards made with it.
        </p>
      </section>
    </LegalPage>
  );
}
