# Inbound Speed-to-Lead System

A demo request is enriched (Clay), scored, routed and logged in Attio in under 2 minutes.

```
Demo form (web/) ──POST──▶ n8n Workflow A (intake) ──▶ Attio (lead = Enriching) ──▶ Clay (enrich)
                                                                                      │ callback
                      Attio (routed, speed_to_lead_seconds) ◀── n8n Workflow B (route/act) ◀┘
                      10-min fallback job re-routes anything stuck in "Enriching"
```

Workflows A and B and the fallback job are joined by `lead_id`. Full spec: `Inbound Speed-to-Lead System Build Guide.pdf`.

## Status

| Step | What | State |
|---|---|---|
| 0 | n8n in Docker, ngrok tunnel | Done |
| 1 | Attio schema (`scripts/attio-setup.ts`) | Done |
| 2 | Demo form (`web/`) | Built, not yet pointed at n8n |
| 3 | Workflow A (intake) | Not started |
| 4-8 | Clay table, router, Workflow B, fallback, load test | Not started |

See `handoff.md` for the current state and next steps, and `decisions.md` for why things are the way they are.

## Layout

| Path | Purpose |
|---|---|
| `web/` | Next.js demo request form ([README](web/README.md)) |
| `scripts/` | TypeScript scripts run directly by Node 22 |
| `workflows/` | n8n workflow JSON exports (to be added) |
| `docker-compose.yml` | Self-hosted n8n Community Edition |
| `handoff.md`, `decisions.md`, `CLAUDE.md` | Project state, decision log, working rules |

## Setup

Requires Docker Desktop, Node 22, an Attio API key and ngrok.

1. `cp .env.example .env` and set `ATTIO_API_KEY` (and `WEBHOOK_URL` to your ngrok domain with a trailing slash).
2. Start n8n: `docker compose up -d`, then open http://localhost:5678 and create the owner account.
3. Create the Attio attributes (idempotent, safe to re-run):
   ```
   node --env-file=.env scripts/attio-setup.ts
   ```
4. In the Attio UI, create two saved views by hand: "Inbound — today" (`lead_source` = Demo form) and "Stuck enriching" (`lead_status` = Enriching).
5. Run the form: see [`web/README.md`](web/README.md).

### Public URL for Clay

Clay needs to reach n8n, so expose only the webhook paths:

```
ngrok http --url=https://<your-static-domain> --traffic-policy-file policy.yaml 5678
```

`policy.yaml` (gitignored) must allow only `/webhook*`. Use the editor at http://localhost:5678, never through the tunnel.

## Attio data model

- **people:** `lead_id`, `lead_status` (Enriching / Enterprise / SMB / Disqualified), `lead_source` (Demo form / Load test), `demo_message`, `submitted_at`, `routed_at`, `speed_to_lead_seconds`, `route_reason`
- **companies:** `clay_employee_count`, `clay_industry`, `clay_country`

## Conventions

- Never commit `.env`.
- Every external call has retries; every Attio write uses the assert (upsert) endpoint.
- n8n Community Edition: use `$env`, not `$vars`. Keep workflows as JSON in `workflows/`.
- Scripts are TypeScript run by Node 22 directly: no tsx, no build step, no enums or namespaces.
- If Docker's disk fills, run `docker builder prune -af`. Don't prune images or volumes without checking.
