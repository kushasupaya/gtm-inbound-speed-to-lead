# Demo request form

Single-page Next.js form (Next 16, React 19, Tailwind 4, shadcn/ui) that feeds the speed-to-lead pipeline. Light theme by default with a dark toggle.

## How it works

```
Browser ──POST /api/demo──▶ Next.js route ──POST + X-Webhook-Secret──▶ n8n intake webhook
```

- The browser only talks to `/api/demo`. The route in `app/api/demo/route.ts` holds the webhook secret, so it never reaches the client.
- Email is validated on the client and again on the server (`lib/demo-schema.ts`). Invalid input gets a 422 with per-field errors.
- `submitted_at` is stamped on the server: it starts the speed-to-lead clock.
- Calls to n8n retry up to 3 times with backoff on timeouts, 5xx and 429. 4xx responses are not retried.
- A hidden honeypot field (`company_fax`) silently drops bot submissions.

Payload sent to n8n:

```json
{
  "email": "ada@acme.com",
  "first_name": "Ada",
  "last_name": "Lovelace",
  "website": "acme.com",
  "message": "What do you want to see?",
  "submitted_at": "2026-12-02T17:41:18.628Z"
}
```

## Run locally

```
cd web
npm install
cp .env.example .env.local   # then edit the values
npm run dev                  # http://localhost:3000
```

| Variable | Meaning |
|---|---|
| `N8N_INTAKE_URL` | n8n webhook URL. Use `/webhook-test/<path>` while the editor is listening, `/webhook/<path>` once the workflow is active. A webhook.site URL works for a first test. |
| `N8N_WEBHOOK_SECRET` | Sent as the `X-Webhook-Secret` header. Must match the n8n Header Auth credential. |

Both are server-only (no `NEXT_PUBLIC_` prefix). `.env.local` is gitignored; `.env.example` is committed.

## Structure

| Path | Purpose |
|---|---|
| `app/page.tsx` | Landing layout: pitch on the left, form card on the right |
| `app/api/demo/route.ts` | Server route: validate, stamp, forward to n8n |
| `components/demo-form.tsx` | Form, inline errors, thank-you state |
| `components/theme-toggle.tsx` | Light/dark switch |
| `components/ui/` | shadcn components |
| `lib/demo-schema.ts` | Validation shared by client and server |
| `app/globals.css` | Theme tokens (see the `Brand` block at the bottom) |

## Scripts

`npm run dev`, `npm run build`, `npm start`, `npm run lint`.

## Deploy

Deploy to Vercel with root directory `web/` and set `N8N_INTAKE_URL` (the public ngrok or hosted n8n URL) and `N8N_WEBHOOK_SECRET` in the project's environment variables.

Note: this Next.js version has breaking changes from older releases. See `AGENTS.md` and `node_modules/next/dist/docs/` before changing framework-level code.
