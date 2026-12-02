// Idempotent Attio schema setup. Run: node --env-file=.env scripts/attio-setup.ts
// (Node >= 22.18 strips TypeScript types natively; no build step.)
// Creates custom attributes on people and companies, plus select options.
// Safe to re-run: existing attributes and options are skipped.

const API = "https://api.attio.com/v2";
const KEY = process.env.ATTIO_API_KEY;
if (!KEY) {
  console.error("ATTIO_API_KEY is not set (run with --env-file=.env)");
  process.exit(1);
}

type AttrType = "text" | "number" | "select" | "timestamp";
interface AttrSpec {
  object: "people" | "companies";
  slug: string;
  title: string;
  type: AttrType;
  description: string;
  options?: string[];
}

const SPECS: AttrSpec[] = [
  { object: "people", slug: "lead_id", title: "Lead ID", type: "text", description: "Joins Workflow A to Workflow B" },
  { object: "people", slug: "lead_status", title: "Lead Status", type: "select", description: "Where the lead is now", options: ["Enriching", "Enterprise", "SMB", "Disqualified"] },
  { object: "people", slug: "lead_source", title: "Lead Source", type: "select", description: "Lets you filter out test data later", options: ["Demo form", "Load test"] },
  { object: "people", slug: "demo_message", title: "Demo Message", type: "text", description: "What the lead typed in the form" },
  { object: "people", slug: "submitted_at", title: "Submitted At", type: "timestamp", description: "When the form was sent" },
  { object: "people", slug: "routed_at", title: "Routed At", type: "timestamp", description: "When routing finished" },
  { object: "people", slug: "speed_to_lead_seconds", title: "Speed To Lead Seconds", type: "number", description: "routed_at minus submitted_at" },
  { object: "people", slug: "route_reason", title: "Route Reason", type: "text", description: 'The rule that fired, e.g. "employees >= 500"' },
  { object: "companies", slug: "clay_employee_count", title: "Clay Employee Count", type: "number", description: "From Clay" },
  { object: "companies", slug: "clay_industry", title: "Clay Industry", type: "text", description: "From Clay" },
  { object: "companies", slug: "clay_country", title: "Clay Country", type: "text", description: "From Clay" },
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Every external call retries on network errors, 429 and 5xx with backoff.
async function attio(method: string, path: string, body?: unknown): Promise<any> {
  const maxAttempts = 5;
  for (let attempt = 1; ; attempt++) {
    let res: Response | undefined;
    try {
      res = await fetch(API + path, {
        method,
        headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (err) {
      if (attempt >= maxAttempts) throw err;
      await sleep(500 * 2 ** attempt);
      continue;
    }
    if (res.ok) return res.json();
    const retryable = res.status === 429 || res.status >= 500;
    if (retryable && attempt < maxAttempts) {
      const retryAfter = Number(res.headers.get("retry-after"));
      await sleep(retryAfter > 0 ? retryAfter * 1000 : 500 * 2 ** attempt);
      continue;
    }
    const text = await res.text();
    if (res.status === 403) {
      throw new Error(`403 on ${method} ${path}: key needs the object_configuration:read-write scope. ${text}`);
    }
    throw new Error(`${res.status} on ${method} ${path}: ${text}`);
  }
}

async function ensureAttribute(spec: AttrSpec, existing: Set<string>) {
  const label = `${spec.object}.${spec.slug}`;
  if (existing.has(spec.slug)) {
    console.log(`skip    ${label} (exists)`);
  } else {
    await attio("POST", `/objects/${spec.object}/attributes`, {
      data: {
        title: spec.title,
        description: spec.description,
        api_slug: spec.slug,
        type: spec.type,
        is_required: false,
        is_unique: false,
        is_multiselect: false,
        default_value: null,
        config: {},
      },
    });
    console.log(`created ${label} (${spec.type})`);
  }

  if (spec.options) {
    const opts = await attio("GET", `/objects/${spec.object}/attributes/${spec.slug}/options?show_archived=true`);
    const have = new Set<string>(opts.data.map((o: any) => o.title));
    for (const title of spec.options) {
      if (have.has(title)) {
        console.log(`skip    ${label} option "${title}" (exists)`);
        continue;
      }
      await attio("POST", `/objects/${spec.object}/attributes/${spec.slug}/options`, { data: { title } });
      console.log(`created ${label} option "${title}"`);
    }
  }
}

async function main() {
  const existingByObject = new Map<string, Set<string>>();
  for (const object of new Set(SPECS.map((s) => s.object))) {
    const res = await attio("GET", `/objects/${object}/attributes?limit=500`);
    existingByObject.set(object, new Set(res.data.map((a: any) => a.api_slug)));
  }
  for (const spec of SPECS) {
    await ensureAttribute(spec, existingByObject.get(spec.object)!);
  }
  console.log("done");
}

main().catch((err) => {
  console.error(String(err instanceof Error ? err.message : err));
  process.exit(1);
});
