import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/neevly/legal-page";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Zero-Data Privacy Policy — Neevly" },
      {
        name: "description",
        content:
          "Neevly never collects, stores or transmits your family's card data. Read exactly what happens in your browser.",
      },
      { property: "og:title", content: "Zero-Data Privacy Policy — Neevly" },
      { property: "og:description", content: "Your family's details never reach any Neevly server." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalPage eyebrow="Legal" title="Zero-Data Privacy Policy" updated="19 November 2026">
      <section>
        <h2>Your family's data never reaches us</h2>
        <p>
          Everything you type into Neevly — card titles, medicines, phone numbers, Wi-Fi
          passwords, recipes and your family PIN — is processed only inside your own browser. We
          have no accounts, no database and no server that receives this information. We do not
          collect, store, sell or transmit it.
        </p>
      </section>
      <section>
        <h2>How sharing works</h2>
        <p>
          When you copy a private link, the card is packed into the part of the web address after
          the “#”. Browsers do not send that part to any website, including ours. With a family PIN,
          the card is encrypted in your browser first and can only be opened with that PIN. Anyone
          you give both the link and the PIN to can read the card, so share them with care. A
          4-digit PIN keeps casual eyes out; it is not meant for bank passwords or similar secrets.
        </p>
        <p className="mt-3">
          Copied WhatsApp summaries go to your device's clipboard. Once you paste them into WhatsApp
          or another app, that app's own privacy terms apply.
        </p>
      </section>
      <section>
        <h2>Anonymous visit statistics</h2>
        <p>
          To understand how the site is used, we use Lovable's built-in visitor analytics. It uses no
          cookies, stores nothing on your device, doesn't keep IP addresses and doesn't identify
          visitors. Lovable collects this data for us.{" "}
          <a href="https://lovable.dev/privacy" target="_blank" rel="noreferrer">
            Lovable's privacy policy
          </a>{" "}
          explains how it handles it.
        </p>
        <p className="mt-3">It records, for every visitor:</p>
        <ul>
          <li>the pages visited and where visitors came from;</li>
          <li>their country, browser, operating system and device type;</li>
          <li>how long they stay, how fast pages load, and errors;</li>
          <li>which buttons and links are clicked.</li>
        </ul>
        <p className="mt-3">
          It never sees what you type into a card. Detailed data is kept for 90 days and daily
          summaries for a year.
        </p>
      </section>
      <section>
        <h2>Fonts</h2>
        <p>
          Our typefaces are loaded from Google Fonts. To deliver them, Google receives your browser's
          request, including your IP address, under{" "}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">
            Google's privacy policy
          </a>
          . No card content is ever part of that request.
        </p>
      </section>
      <section>
        <h2>Children and changes</h2>
        <p>
          Neevly is meant for families and is safe to use without sharing any personal details with
          us. If this policy changes, we will update the date at the top of this page.
        </p>
      </section>
    </LegalPage>
  );
}
