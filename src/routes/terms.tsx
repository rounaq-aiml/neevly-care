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
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalPage eyebrow="Legal" title="Terms of Use" updated="19 November 2026">
      <section>
        <h2>Using Neevly</h2>
        <p>
          Neevly is a free tool for making family information cards in your browser. You may use it
          for personal and household purposes. No sign-up is needed, and no user data is collected,
          stored or transmitted to any Neevly server.
        </p>
      </section>
      <section>
        <h2>Not medical advice</h2>
        <p>
          Medicine schedules and contacts are only as accurate as what you enter. Always follow your
          doctor's or pharmacist's instructions, and in an emergency call your local emergency number.
        </p>
      </section>
      <section>
        <h2>Your responsibility</h2>
        <p>
          Because we never hold your cards, we cannot recover a lost link or a forgotten PIN. Keep a
          printed fridge copy of anything important. You decide who receives your links and PINs and
          are responsible for sharing them safely.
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
