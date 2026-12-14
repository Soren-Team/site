/** Current privacy policy version accepted with a demo request (#131). */
export const CONSENT_VERSION = "2026-12-14";

export const SYSTEM_VALUES = ["sap", "salesforce", "google-cloud", "other"] as const;
export type SystemValue = (typeof SYSTEM_VALUES)[number];

export const DEMO_LIMITS = {
  name: 200,
  email: 254,
  company: 200,
  role: 200,
  phone: 50,
  message: 2000,
  website: 200,
} as const;

export type DemoRequest = {
  name: string;
  email: string;
  company: string;
  role: string;
  systems: SystemValue[];
  phone: string;
  message: string;
  consent: boolean;
  website: string;
};

export type DemoField = "name" | "email" | "company" | "role" | "systems" | "consent";
export type DemoValidationCode = "required" | "email" | "systems" | "consent";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Trim text fields and keep only known systems, in the UI order. */
export function normalizeDemo(input: DemoRequest): DemoRequest {
  const chosen = new Set(input.systems);
  return {
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    company: input.company.trim(),
    role: input.role.trim(),
    systems: SYSTEM_VALUES.filter((value) => chosen.has(value)),
    phone: input.phone.trim(),
    message: input.message.trim(),
    consent: input.consent,
    website: input.website.trim(),
  };
}

/** Validate a demo request in the browser before sending it. The API repeats
 * every check; this only gives each field its own message. */
export function validateDemo(input: DemoRequest): Partial<Record<DemoField, DemoValidationCode>> {
  const data = normalizeDemo(input);
  const errors: Partial<Record<DemoField, DemoValidationCode>> = {};
  if (!data.name || data.name.length > DEMO_LIMITS.name) errors.name = "required";
  if (!data.email || data.email.length > DEMO_LIMITS.email) errors.email = "required";
  else if (!EMAIL.test(data.email)) errors.email = "email";
  if (!data.company || data.company.length > DEMO_LIMITS.company) errors.company = "required";
  if (!data.role || data.role.length > DEMO_LIMITS.role) errors.role = "required";
  if (data.systems.length === 0) errors.systems = "systems";
  if (!data.consent) errors.consent = "consent";
  return errors;
}

export function toDemoPayload(input: DemoRequest, locale = "pt-BR") {
  const data = normalizeDemo(input);
  return {
    name: data.name,
    email: data.email,
    company: data.company,
    role: data.role,
    systems: data.systems,
    phone: data.phone || null,
    message: data.message || null,
    consent: data.consent,
    website: data.website || null,
    locale,
  };
}
