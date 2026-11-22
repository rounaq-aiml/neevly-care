import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/neevly/legal-page";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Guarantee — Neevly" },
      {
        name: "description",
        content:
          "Neevly never collects, stores or transmits your family's card data. Read exactly what happens in your browser.",
      },
      { property: "og:title", content: "Privacy Guarantee — Neevly" },
      { property: "og:description", content: "Your family's details never reach any Neevly server." },
      { property: "og:url", content: "https://neevly-care.lovable.app/privacy" },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://neevly-care.lovable.app/privacy" }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalPage eyebrow="Legal" title="Privacy Guarantee" updated="20 November 2026">
      <section>
        <h2>Our privacy guarantee</h2>
        <p>
          Everything you enter into Neevly — names, blood groups, allergies, medical history, medicines, addresses,
          contacts and every household vault entry — is processed and saved only inside the browser on your own
          device. Neevly has no accounts, no database and no server that receives this information. We do not collect,
          store, sell or transmit it.
        </p>
      </section>
      <section>
        <h2>Where your data is kept</h2>
        <ul>
          <li>
            <strong>Emergency cards</strong> are saved in your browser's local storage on this device so they are there
            next time you open the studio. Clearing your browser data deletes them.
          </li>
          <li>
            <strong>The household vault</strong> is encrypted in your browser (AES-256) with your 8-digit password
            before it is saved. Nobody, including Neevly, can open it without that password, and it cannot be reset.
          </li>
          <li>
            <strong>Backup files (.neevly)</strong> are created on your device and downloaded to it. They contain your
            emergency cards and attached reports in readable form and the vault still encrypted. Keep them somewhere
            safe.
          </li>
          <li>
            <strong>Attached report scans and PDFs</strong> are saved in this browser's on-device file storage
            (IndexedDB), never uploaded. They are not part of the QR code; only the dated history entries are.
          </li>
          <li>
            <strong>Usage counts</strong> — how many history entries were added, report attachments tried and reviews
            submitted — are plain numbers kept in this browser only. They never include what you typed or uploaded.
          </li>
        </ul>
      </section>
      <section>
        <h2>What is open on purpose</h2>
        <p>
          Emergency ID cards and their QR codes are deliberately readable without a PIN so helpers can act fast. Anyone
          who scans a printed card, sees a downloaded card image or receives a copied WhatsApp summary can read the
          details on it. Keep passwords and other secrets in the locked vault, never on the emergency card.
        </p>
      </section>
      <section>
        <h2>When you choose to leave Neevly</h2>
        <p>
          The Buy Now button opens a Google search for that medicine's name in a new tab, so Google receives the
          medicine name you clicked under{" "}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">
            Google's privacy policy
          </a>
          . Copied summaries go to your clipboard; once pasted into WhatsApp or another app, that app's own terms
          apply. Email links open your own email app.
        </p>
        <p className="mt-3">
          Reviews are sent by your own email app to neevly.care@hotmail.com and published only after a person verifies
          them. When the site owner uses the optional AI verification helper, only the pasted review text is sent to an
          AI service through Lovable to list missing details and summarise it. No family or health data is ever part of
          that request.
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
          It never sees anything you type into Neevly. Detailed data is kept for 90 days and daily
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
          . None of your family data is ever part of that request.
        </p>
      </section>
      <section>
        <h2>Contact and changes</h2>
        <p>
          Questions about privacy? Write to <a href="mailto:neevly.care@hotmail.com">neevly.care@hotmail.com</a>. If this policy
          changes, we will update the date at the top of this page.
        </p>
      </section>
    </LegalPage>
  );
}
