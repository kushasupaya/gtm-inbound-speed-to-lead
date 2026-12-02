Last updated: 2026-12-02

## Where we are
n8n 3.4.1 runs locally in Docker (http://localhost:5678). ngrok static domain `https://citation-foster-trustful.ngrok-free.dev` forwards to it with a deny-all-but-`/webhook*` policy (`policy.yaml`, gitignored; working). `WEBHOOK_URL` is set. Attio key verified (200). Attio schema (Step 1) is created via `scripts/attio-setup.ts` and slugs are in CLAUDE.md. Not a git repo, no GitHub remote. Step 2 form is built in `web/` (Next.js 16 + shadcn, tested against a mock receiver; not yet pointed at n8n/webhook.site, not deployed). Workflow A, Clay, router, Workflow B, fallback not built.

## What we did
- Confirmed the ngrok deny policy works (user fixed the yaml syntax).
- Verified the Attio key; wrote and ran the idempotent `scripts/attio-setup.ts` (11 attributes + select options); documented slugs.
- Restarted n8n via `docker compose restart`.

## What's next
1. In Attio UI, make two saved views: "Inbound — today" (`lead_source` = Demo form) and "Stuck enriching" (`lead_status` = Enriching). Glance at the new fields to confirm they appear.
2. Create the n8n owner account at http://localhost:5678 (if not done).
3. Step 2 remainder: copy `web/.env.example` to `web/.env.local`, set `N8N_INTAKE_URL` (webhook.site first) and `N8N_WEBHOOK_SECRET`; `cd web && npm run dev`; submit once and check the JSON. Deploy to Vercel later.
4. Step 3: Workflow A in n8n (webhook, normalize, junk check, Attio assert company/person, IF junk, send to Clay); test with webhook.site first; export JSON to `workflows/`.
5. Steps 4-8: Clay table, router + tests, Workflow B + fallback, load test, README/Loom.

Open items: git/GitHub repo not set up; Docker has ~21 GB reclaimable images if the disk fills again; fill CLAUDE.md TODOs (Clay payload, routing rules) as built.
