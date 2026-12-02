export type DemoPayload = {
  email: string;
  first_name: string;
  last_name: string;
  website: string;
  message: string;
};

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type FieldErrors = Partial<Record<keyof DemoPayload, string>>;

/** Shared by the client (UX) and the server route (trust boundary). */
export function validate(v: DemoPayload): FieldErrors {
  const e: FieldErrors = {};
  if (!EMAIL_RE.test(v.email.trim())) e.email = "Enter a valid work email.";
  if (!v.first_name.trim()) e.first_name = "Required.";
  if (!v.last_name.trim()) e.last_name = "Required.";
  if (v.website.trim() && !/^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/.*)?$/i.test(v.website.trim()))
    e.website = "Enter a valid website, e.g. acme.com.";
  if (v.message.length > 2000) e.message = "Keep it under 2000 characters.";
  return e;
}
