Last updated: 2026-12-08

## Where we are
Steps 0-3 are built. Workflow A (`workflows/a-intake.json`) is published in local n8n (Docker, http://localhost:5678) and tested with direct webhook calls. The form in `web/` is configured to post to it, but no real form submission is confirmed yet. Clay, router, Workflow B and fallback are not built. ngrok domain `https://citation-foster-trustful.ngrok-free.dev` forwards only `/webhook*`.

## What we did
- Built and tested Workflow A: auth, normalize, junk check, Attio company/person upserts, send to Clay.
- Wired env vars into n8n and created the webhook secret (`.env`, `web/.env.local`).

## What's next
1. Submit once from the form (`cd web && npm run dev`) and check Attio. Expect "Send to Clay" to fail until step 2.
2. Step 4: create the Clay table with a Webhook source; put its URL in `.env` as `CLAY_WEBHOOK_URL`; `docker compose up -d`. Save the callback payload to `fixtures/clay-callback.json` and CLAUDE.md.
3. Deploy `web/` to Vercel (root dir `web/`; intake URL = ngrok `/webhook/demo-intake`; same secret).
4. Step 5: router + tests. Step 6: Workflow B + fallback. Steps 7-8: load test, README/Loom.

## Open items
- Delete the `wfa-*` test people in Attio (lead_source = Load test).
- Consider error alerts for Workflow A; a resubmission resets a routed lead to Enriching (handle with Workflow B).
- Competitor domain list is empty.
- This work is on branch `session-2026-12-02-handoff`, not merged to `main`.
- `~/web-dotgit-backup` is safe to delete. Docker has ~21 GB reclaimable images if disk fills (ask first).
