# Inbound Speed-to-Lead System

**Read `handoff.md` first, every session.**

Goal: a demo request is enriched (Clay), scored, routed and logged in Attio in under 2 minutes. Two n8n workflows (A intake, B route/act) plus a 10-min fallback job, joined by `lead_id`. Full spec: `Inbound Speed-to-Lead System Build Guide.pdf`.

## Rules
- Never commit `.env`.
- Every external call has retries; every Attio write uses the assert (upsert) endpoint.
- n8n is the free self-hosted Community Edition in Docker: no `$vars` (use `$env`), no built-in Git source control. Keep workflows as JSON in `workflows/`.
- Docker Desktop's disk can fill up ("no space left on device" on pull): run `docker builder prune -af`; don't prune images/volumes without asking.
- Scripts are TypeScript run directly by Node 22 (no tsx, no build): `node --env-file=.env scripts/<name>.ts`. No enums/namespaces.
- Tag test leads `lead_source: Load test` so they can be filtered and deleted.
- PDF text extraction: no poppler installed; use a pypdf venv in the scratchpad.

- `web/` is a Next.js 16 + shadcn form (own README). Run `cd web && npm run dev`; env in `web/.env.local` (`N8N_INTAKE_URL`, `N8N_WEBHOOK_SECRET`, server-only). Next 16 has breaking changes: read `web/node_modules/next/dist/docs/` before framework-level changes; no `export const runtime` in routes (cacheComponents).
- Never run `git init` in a subfolder (create-next-app does this: delete the nested `.git` or the parent tracks only a gitlink).

## Local setup
- `docker compose up -d` -> n8n at http://localhost:5678 (data in volume `n8n_data`).
- Clay needs a public URL: run `ngrok http --url=https://citation-foster-trustful.ngrok-free.dev 5678` (n8n port is 5678, not 80). `WEBHOOK_URL` in `.env` is already set to that domain.
- Run ngrok with `--traffic-policy-file policy.yaml` (gitignored; may hold a password). Policy must only expose `/webhook*`; use the editor at http://localhost:5678, never via the tunnel.
- n8n env (via docker-compose): `ATTIO_API_KEY`, `CLAY_WEBHOOK_URL`; `$env` access needs `N8N_BLOCK_ENV_ACCESS_IN_NODE=false`. Code nodes: no global `crypto`, use `require('crypto')` (allowed by `NODE_FUNCTION_ALLOW_BUILTIN=crypto`).
- Header Auth credential "Intake webhook secret" (id `credIntakeSecret`) lives only in n8n; its value is `N8N_WEBHOOK_SECRET`.
- Deploy a workflow: `docker compose cp workflows/<f>.json n8n:/tmp/w.json`, then `docker compose exec n8n n8n import:workflow --input=/tmp/w.json`, `... n8n publish:workflow --id=<id>`, `docker compose restart n8n`.

## Attio attributes (created by `node --env-file=.env scripts/attio-setup.ts`, idempotent)
- people: `lead_id` (text), `lead_status` (select: Enriching/Enterprise/SMB/Disqualified), `lead_source` (select: Demo form/Load test), `demo_message` (text), `submitted_at` (timestamp), `routed_at` (timestamp), `speed_to_lead_seconds` (number), `route_reason` (text)
- companies: `clay_employee_count` (number), `clay_industry` (text), `clay_country` (text)
- Saved views (manual, in Attio UI): "Inbound — today" (lead_source = Demo form), "Stuck enriching" (lead_status = Enriching).

## TODO (fill in as built)
- Clay callback payload (Step 4), routing rules (Step 5).
