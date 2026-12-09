# Decisions

## 2026-12-01
- **n8n edition/hosting: self-hosted Community Edition in Docker, local first.** Why: free; matches the guide's Step 0. Not chosen: n8n Cloud (trial only, paid); deploying to EC2 immediately (build locally first, deploy for the final demo).
- **Tunnel deferred until Step 4.** Why: only Clay needs a public URL; Workflow A can be tested locally. Superseded by the ngrok decision below.
- **Cleared Docker build cache only.** Why: regenerable, 21+ GB, fixed the full disk. Not chosen: pruning images/volumes (may hold user data).
- **Config via env vars, not n8n Variables.** Why: Variables are paid-only (unverified against current docs).
- **Tunnel: ngrok with free static domain `citation-foster-trustful.ngrok-free.dev`.** Why: user already installed it; stable URL, built-in request inspector (localhost:4040) helps debug Clay callbacks. Not chosen: cloudflared (stable URL needs a domain on Cloudflare; no inspector). Supersedes the cloudflared candidate above.
- **Tunnel exposure: allow only `/webhook*` on the public URL; deny the rest (editor via localhost only).** Why: blanket basic auth broke nothing but re-prompted on every editor request, and Clay/the form can't send basic auth (they use `X-Webhook-Secret`). Not chosen: basic auth on everything (blocks callbacks), basic auth on non-webhook paths (constant prompts), no policy (editor exposed). Supersedes the basic-auth approach tried earlier today. Status: applied; user fixed the policy.yaml syntax and confirmed it works.

## 2026-12-01 (later)
- **Attio schema created by an idempotent script (`scripts/attio-setup.ts`), run directly with Node 22 type stripping.** Why: guide asks for a rebuildable workspace in one command; skips existing attributes/options; no extra tooling. Not chosen: tsx/ts-node (extra install, not needed); clicking through Attio settings (not reproducible).
- **Attio saved views made manually in the UI.** Why: believed the API can't create views (not verified). Not chosen: scripting them.

## 2026-12-02
- **Form: Next.js app in `web/` with shadcn/ui; POST goes through a server route (`web/app/api/demo/route.ts`).** Why: keeps `X-Webhook-Secret` out of the browser (guide requirement); `submitted_at` is stamped server-side so the speed-to-lead clock is trustworthy; route validates again, retries 5xx/429/timeouts 3x, and has a honeypot field. Not chosen: Tally (no secret header, weaker portfolio piece).
- **Secrets in `web/.env.local` (`N8N_INTAKE_URL`, `N8N_WEBHOOK_SECRET`), separate from root `.env`.** Why: Next loads env from its own dir; `.env.example` is committed, real files ignored.

## 2026-12-02 (later)
- **Light theme is the default, dark kept as a toggle (next-themes, class strategy).** Why: user found the first dark theme too dark, then asked to see light. Not chosen: dark-only (user disliked), system-preference only (less control for a demo).
- **Fixed the nested-repo problem by moving `web/.git` to `~/web-dotgit-backup` and re-adding `web/` as normal files.** Why: create-next-app git-inits; the parent saw only a gitlink so GitHub lacked the files. Not chosen: deleting/re-pushing on GitHub (same problem returns); a real submodule (unneeded complexity).
- **Project name: undecided.** (Repo name superseded, see 2026-12-08.) Suggested repo/Vercel name `speed-to-lead`; optional demo brand like "Relay".

## 2026-12-08
- **Repo name: `gtm-inbound-speed-to-lead` (set by the user).** Not chosen: the suggested `speed-to-lead`.
- **Workflow A is written as JSON and imported with the n8n CLI.** Why: reviewable in Git, no hand-clicking. Not chosen: building it in the editor.
- **Pass secrets to n8n as env vars and allow `$env` in nodes; webhook secret is an n8n Header Auth credential.** Why: Community Edition has no `$vars`. Trade-off: any workflow editor can read those env vars.
- **Company write failure does not block the person write; person is linked to its company.** Why: the lead must always be saved. Not chosen: failing the run (lead lost, since the form already got 200).
- **Disposable-domain leads skip the company write, like free-mail.** Why: avoids junk companies. Competitor leads still create one.
- **Junk leads get `route_reason`.** Why: shows why they were disqualified.

