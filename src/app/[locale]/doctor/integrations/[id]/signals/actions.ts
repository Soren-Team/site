"use server";

import { revalidatePath } from "next/cache";
import { doctorFetch, type Schemas } from "@/modules/doctor/api";
import type { Text } from "@/modules/i18n/types";

const PAGE = "/[locale]/doctor/integrations/[id]/signals";
const KNOWN: Record<string, string> = {
  forbidden: "site.doctor.error.forbidden",
  mfa_required: "site.doctor.error.mfaRequired",
  membership_revoked: "site.doctor.error.revoked",
  not_found: "site.doctor.error.notFound",
  rate_limited: "site.doctor.error.rateLimited",
};

const path = (integration: string, kind?: string) =>
  `/integrations/${encodeURIComponent(integration)}/signal-settings${kind ? `/${encodeURIComponent(kind)}` : ""}`;

export type SaveOutcome = { ok: true; item: Schemas["SignalSettingItem"] } | { ok: false; error: Text; field: string | null };

/** The 422 comes with the offending field name, so the message shows next to the input; without
 * it, the screen falls back to the generic check-your-values message. */
export async function saveSignalSettings(
  integration: string, kind: string, enabled: boolean, params: Record<string, number>, key: string,
): Promise<SaveOutcome> {
  const response = await doctorFetch(path(integration, kind), {
    method: "PUT",
    body: JSON.stringify({ enabled, params }),
    headers: { "Idempotency-Key": key },
  }).catch(() => null);
  if (!response) return { ok: false, error: { key: "site.doctor.error.offline" }, field: null };
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { code?: string; field?: string };
    if (body.code === "validation_error") {
      return { ok: false, error: { key: "site.doctor.signals.error.invalid" }, field: typeof body.field === "string" ? body.field : null };
    }
    return { ok: false, error: { key: KNOWN[body.code ?? ""] ?? "site.doctor.error.generic" }, field: null };
  }
  const item = (await response.json().catch(() => null)) as Schemas["SignalSettingItem"] | null;
  revalidatePath(PAGE, "page");
  return item ? { ok: true, item } : { ok: false, error: { key: "site.doctor.error.generic" }, field: null };
}

/** Back to the defaults: the row leaves the table, and the effective item is the code default. */
export async function resetSignalSettings(integration: string, kind: string, key: string): Promise<Text | null> {
  const response = await doctorFetch(path(integration, kind), {
    method: "DELETE",
    headers: { "Idempotency-Key": key },
  }).catch(() => null);
  if (!response) return { key: "site.doctor.error.offline" };
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { code?: string };
    return { key: KNOWN[body.code ?? ""] ?? "site.doctor.error.generic" };
  }
  revalidatePath(PAGE, "page");
  return null;
}
