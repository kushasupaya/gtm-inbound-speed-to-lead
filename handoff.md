Last updated: 2026-12-02

## Where we are
n8n 3.4.1 runs locally in Docker (http://localhost:5678); ngrok static domain `https://citation-foster-trustful.ngrok-free.dev` forwards only `/webhook*`. Attio schema (Step 1) is done and the two saved views exist. The Step 2 form is built in `web/` (Next.js 16 + shadcn, light default + dark toggle) and pushed to GitHub (`kushasupaya/gtm-inbound-speed-to-lead`); tested only against a mock receiver. Root and `web/` READMEs exist. Workflow A, Clay, router, Workflow B, fallback not built.

## What we did
- Built the form and its server route (validation, server-side `submitted_at`, secret header, retries, honeypot); verified with a mock receiver.
- Restyled: lighter dark theme, then a light default theme with toggle.
- Fixed `web/` missing on GitHub (nested `.git` removed; backup at `~/web-dotgit-backup`, safe to delete).
- Wrote READMEs; added fake `ATTIO_API_KEY` to `.env.example`.

## What's next
1. Look at the UI in a browser (`cd web && npm run dev`); tweak colors in the `Brand` block of `web/app/globals.css` if needed.
2. `cp web/.env.example web/.env.local`, set `N8N_INTAKE_URL` (webhook.site first) and `N8N_WEBHOOK_SECRET`; submit once and check the JSON.
3. Confirm the n8n owner account exists.
4. Step 3: Workflow A in n8n (webhook with Header Auth, normalize, junk check, Attio assert company/person, IF junk, send to Clay); test with webhook.site; export JSON to `workflows/`.
5. Deploy `web/` to Vercel (root dir `web/`, set both env vars) once Workflow A is live.
6. Steps 4-8: Clay table, router + tests, Workflow B + fallback, load test, README/Loom.

Open items: pick project/brand name (suggested `speed-to-lead`); fill CLAUDE.md TODOs (Clay payload, routing rules) as built; Docker has ~21 GB reclaimable images if disk fills.
