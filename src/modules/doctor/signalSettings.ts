import "server-only";
import { doctorGet, type Schemas } from "./api";

/** The signal thresholds of one Integration (the connector state and one item per signal kind
 * with a collector), from the B5 API. `null` when the API did not answer; "not_found" when the
 * Integration is not in this Organization. */
export async function readSignalSettings(integrationId: string): Promise<Schemas["SignalSettings"] | "not_found" | null> {
  return doctorGet<Schemas["SignalSettings"]>(`/integrations/${encodeURIComponent(integrationId)}/signal-settings`);
}
