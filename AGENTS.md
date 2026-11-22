<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

<!-- AGENT-MEMORY:BEGIN -->
- Pure rules live in `src/lib/neevly/` (model, crypto, backup) with tests in `neevly.test.ts`; storage access only via `storage.ts` — keeps rules testable without a browser.
- Zero-server for family data: members persist in localStorage, report files in IndexedDB (`reportFiles` in storage.ts), the household vault is AES-GCM encrypted (PBKDF2 from the 8-digit password) — card and health data must never leave the device.
- The only server call is the AI review check (`review-check.functions.ts`, AI Gateway); it fails closed unless the caller sends the `REVIEW_MANAGER_PASSCODE` secret, so strangers can't spend credits.
- Report uploads update members with functional patches (`onPatch`), never a captured member — uploads finish after an await and must not overwrite edits made meanwhile.
- Usage analytics are local-only number counters (`local-stats.ts`, `countLocally`) — never store typed or uploaded content in them.
- Emergency QR encodes plain text (not a URL) so any camera reads it offline; byte-capped in `emergencyQrText` to stay scannable.
- `qrcode` and `html-to-image` are dynamically imported in the browser only — they must not load during SSR on the Worker.
- Home (/) is storytelling only; all tools live in /workspace (`family-studio.tsx`).
- Site components live in `src/components/neevly/`; brand name and the SVG logo (`NeevlyLogo`, light tone for dark surfaces) live in `brand.tsx`; `public/favicon.svg` mirrors the logo.
<!-- AGENT-MEMORY:END -->
