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
- Card logic (templates, PIN rules, WhatsApp text, link encoding) lives in `src/lib/vault.ts` with tests in `vault.test.ts` — keep it pure so rules stay testable.
- Shared cards travel in the URL fragment of `/card#...`, PIN-locked ones AES-GCM encrypted in the browser — the fragment never reaches a server, which is the product's privacy promise.
- No backend/database for card contents; workspace state is in-memory only.
- Site components live in `src/components/neevly/`; brand/founder names and the SVG logo (`NeevlyLogo`, with a light tone for dark surfaces) live in `brand.tsx`; `public/favicon.svg` mirrors the logo.
<!-- AGENT-MEMORY:END -->
