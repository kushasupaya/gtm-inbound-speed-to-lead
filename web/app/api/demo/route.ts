import { NextResponse } from "next/server";
import { validate, type DemoPayload } from "@/lib/demo-schema";

const RETRIES = 3;

export async function POST(req: Request) {
  const url = process.env.N8N_INTAKE_URL;
  const secret = process.env.N8N_WEBHOOK_SECRET;
  if (!url || !secret) {
    console.error("N8N_INTAKE_URL or N8N_WEBHOOK_SECRET is not set");
    return NextResponse.json(
      { error: "Server misconfigured." },
      { status: 500 },
    );
  }

  let raw: Record<string, unknown>;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const str = (k: string) =>
    typeof raw[k] === "string" ? (raw[k] as string) : "";
  const input: DemoPayload = {
    email: str("email"),
    first_name: str("first_name"),
    last_name: str("last_name"),
    website: str("website"),
    message: str("message"),
  };

  // Honeypot: bots fill this; pretend success.
  if (str("company_fax")) return NextResponse.json({ ok: true });

  const errors = validate(input);
  if (Object.keys(errors).length) {
    return NextResponse.json(
      { error: "Validation failed.", errors },
      { status: 422 },
    );
  }

  const body = JSON.stringify({
    email: input.email.trim(),
    first_name: input.first_name.trim(),
    last_name: input.last_name.trim(),
    website: input.website.trim(),
    message: input.message.trim(),
    submitted_at: new Date().toISOString(), // stamped server-side: start of the speed-to-lead clock
  });

  let lastErr: unknown;
  for (let attempt = 1; attempt <= RETRIES; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Webhook-Secret": secret,
        },
        body,
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) return NextResponse.json({ ok: true });
      lastErr = new Error(`n8n responded ${res.status}`);
      if (res.status < 500 && res.status !== 429) break; // don't retry 4xx
    } catch (err) {
      lastErr = err;
    }
    await new Promise((r) => setTimeout(r, 300 * 2 ** (attempt - 1)));
  }
  console.error("Intake POST failed:", lastErr);
  return NextResponse.json(
    { error: "We couldn't submit your request. Please try again." },
    { status: 502 },
  );
}
