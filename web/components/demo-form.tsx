"use client";

import { useState } from "react";
import { ArrowRight, Check, Loader2, Mail, Globe, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { validate, type DemoPayload, type FieldErrors } from "@/lib/demo-schema";

const EMPTY: DemoPayload = { email: "", first_name: "", last_name: "", website: "", message: "" };
const MAX = 2000;

export function DemoForm() {
  const [values, setValues] = useState<DemoPayload>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [serverError, setServerError] = useState("");

  const set = (k: keyof DemoPayload) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError("");
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setStatus("sending");
    try {
      const fd = new FormData(e.currentTarget);
      const res = await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, company_fax: fd.get("company_fax") ?? "" }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) return setStatus("done");
      if (res.status === 422 && data.errors) setErrors(data.errors);
      setServerError(data.error ?? "Something went wrong. Please try again.");
    } catch {
      setServerError("Network error. Check your connection and try again.");
    }
    setStatus("idle");
  }

  if (status === "done") {
    return (
      <div className="flex flex-col items-center gap-5 py-10 text-center">
        <div
          className="grid size-16 place-items-center rounded-full bg-primary/15 ring-1 ring-primary/40"
          style={{ animation: "pop .5s cubic-bezier(.2,1.4,.4,1) both" }}
        >
          <Check className="size-8 text-primary" strokeWidth={3} />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold tracking-tight">You&apos;re on the list, {values.first_name.trim()}.</h2>
          <p className="mx-auto max-w-sm text-balance text-muted-foreground">
            We&apos;re matching you with the right person on our team now. Watch <span className="text-foreground">{values.email.trim()}</span> — you&apos;ll hear from us in minutes.
          </p>
        </div>
        <Button variant="ghost" onClick={() => { setValues(EMPTY); setStatus("idle"); }}>
          Submit another request
        </Button>
      </div>
    );
  }

  const bad = (k: keyof DemoPayload) => !!errors[k];

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {/* honeypot */}
      <input type="text" name="company_fax" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />

      <FieldGroup className="gap-5">
        <Field data-invalid={bad("email")}>
          <FieldLabel htmlFor="email">Work email</FieldLabel>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="email" type="email" inputMode="email" autoComplete="email" placeholder="you@company.com"
              className="h-11 pl-9" aria-invalid={bad("email")} value={values.email} onChange={set("email")} />
          </div>
          {errors.email && <FieldError>{errors.email}</FieldError>}
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={bad("first_name")}>
            <FieldLabel htmlFor="first_name">First name</FieldLabel>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="first_name" autoComplete="given-name" placeholder="Ada" className="h-11 pl-9"
                aria-invalid={bad("first_name")} value={values.first_name} onChange={set("first_name")} />
            </div>
            {errors.first_name && <FieldError>{errors.first_name}</FieldError>}
          </Field>
          <Field data-invalid={bad("last_name")}>
            <FieldLabel htmlFor="last_name">Last name</FieldLabel>
            <Input id="last_name" autoComplete="family-name" placeholder="Lovelace" className="h-11"
              aria-invalid={bad("last_name")} value={values.last_name} onChange={set("last_name")} />
            {errors.last_name && <FieldError>{errors.last_name}</FieldError>}
          </Field>
        </div>

        <Field data-invalid={bad("website")}>
          <FieldLabel htmlFor="website">
            Company website <span className="font-normal text-muted-foreground">(optional)</span>
          </FieldLabel>
          <div className="relative">
            <Globe className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="website" inputMode="url" autoComplete="url" placeholder="acme.com" className="h-11 pl-9"
              aria-invalid={bad("website")} value={values.website} onChange={set("website")} />
          </div>
          {errors.website && <FieldError>{errors.website}</FieldError>}
        </Field>

        <Field data-invalid={bad("message")}>
          <div className="flex items-baseline justify-between">
            <FieldLabel htmlFor="message">What do you want to see?</FieldLabel>
            <span className={`text-xs tabular-nums ${values.message.length > MAX ? "text-destructive" : "text-muted-foreground"}`}>
              {values.message.length}/{MAX}
            </span>
          </div>
          <Textarea id="message" rows={4} placeholder="Tell us about your workflow, team size, or the problem you're solving…"
            className="resize-none" aria-invalid={bad("message")} value={values.message} onChange={set("message")} />
          {errors.message && <FieldError>{errors.message}</FieldError>}
        </Field>
      </FieldGroup>

      {serverError && (
        <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {serverError}
        </p>
      )}

      <Button type="submit" size="lg" disabled={status === "sending"} className="group h-12 w-full text-base shadow-lg shadow-primary/25">
        {status === "sending" ? (
          <><Loader2 className="size-4 animate-spin" /> Sending…</>
        ) : (
          <>Request my demo <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" /></>
        )}
      </Button>
      <p className="text-center text-xs text-muted-foreground">No spam. We&apos;ll only use your details to set up your demo.</p>
    </form>
  );
}
