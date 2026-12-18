import type { Key } from "@/modules/i18n";

/** The metric signals (deliveries 6 to 8): what the incident detail shows and what the
 * signal-settings screen validates. The API contract of B5 (spec section 7.1) is the source
 * of truth; until its OpenAPI lands, the types below mirror the written contract.
 * Not tested against real GCP. */

export const SIGNAL_KINDS = ["latency", "errors", "timeout", "stopped", "volume", "backlog"] as const;
export type SignalKind = (typeof SIGNAL_KINDS)[number];

export const kindKey = (kind: string): Key | null =>
  (SIGNAL_KINDS as readonly string[]).includes(kind) ? (`site.doctor.signal.kind.${kind}` as Key) : null;

/** One bucket of the incident series (the connector writes one point per service and window,
 * only when the Monitoring read returned a series); the mirrors of the generated `SignalPoint`:
 * an aggregate the connector did not produce is absent. */
export interface SignalPoint {
  bucket_start: string;
  bucket_seconds: number;
  request_count?: number | null;
  error_count?: number | null;
  timeout_count?: number | null;
  latency_p50_ms?: number | null;
  latency_p95_ms?: number | null;
}

export interface SignalDetail {
  kind: SignalKind | string;
  app_type: string;
  service: string;
  window_minutes: number;
  threshold: number;
  unit: string;
  observed: number;
  peak: number;
  first_breach_at: string;
  last_breach_at: string;
  series: SignalPoint[];
}

/** The value the chart draws for each kind (spec 7.2): latency draws the p95, errors the
 * percentage of 5xx over requests, the others a count of requests. */
export function pointValue(kind: string, point: SignalPoint): number {
  if (kind === "latency") return point.latency_p95_ms ?? 0;
  if (kind === "errors") return (point.request_count ?? 0) > 0 ? (100 * (point.error_count ?? 0)) / (point.request_count ?? 0) : 0;
  if (kind === "timeout") return point.timeout_count ?? 0;
  return point.request_count ?? 0;
}

/** The y axis unit of the chart (a key part of the accessible description). */
export function chartUnit(kind: string): Key {
  if (kind === "latency") return "site.doctor.signal.unit.ms";
  if (kind === "errors") return "site.doctor.signal.unit.percent";
  if (kind === "timeout") return "site.doctor.signal.unit.timeouts";
  return "site.doctor.signal.unit.requests";
}

/** A number in the signal unit, in the reader's locale: milliseconds as a duration, the error
 * rate as a percentage, the rest as plain numbers. */
export function formatSignalValue(locale: string, unit: string, value: number): string {
  if (unit === "ms") {
    if (value < 1000) return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value)} ms`;
    return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value / 1000)} s`;
  }
  if (unit === "percent") return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value)}%`;
  return new Intl.NumberFormat(locale).format(value);
}

/** The line and table of the series: the chart is a drawing, the table is the data. */
export function pointsInOrder(series: SignalPoint[]): SignalPoint[] {
  return [...series].sort((a, b) => a.bucket_start.localeCompare(b.bucket_start));
}


/** Signal kinds that stay OFF by default; the screen shows them off and says they need a
 * metrics connector reading (spec 4.2). */
export const DEFAULT_OFF_KINDS: readonly string[] = ["stopped", "volume"];

/** Volume only makes sense with a range: without a bound, enabling it does nothing. */
export function volumeHasRange(params: Record<string, number>): boolean {
  return (params.min_requests ?? 0) > 0 || (params.max_requests ?? 0) > 0;
}

/** The connector state the signal-settings screen shows on top: the distinction between "the
 * service stopped" and "the connector stopped reading" (spec 4.1). */
export interface SignalConnectorStatus {
  id: string;
  status: string;
  last_sync_at: string | null;
  read_until: string | null;
  reading: boolean;
}

export interface SignalSettingItem {
  kind: string;
  enabled: boolean;
  customized: boolean;
  params: Record<string, number>;
  defaults: Record<string, number>;
}

export interface SignalSettings {
  connector: SignalConnectorStatus | null;
  items: SignalSettingItem[];
}

/** The form fields of each kind, with the range the API accepts (spec 4.2). The volume bounds
 * have no range in the spec: the site accepts 1 to 100000, like the other request counts. */
export interface SignalParamField {
  name: string;
  min: number;
  max: number;
}

export const SIGNAL_PARAM_FIELDS: Record<string, SignalParamField[]> = {
  latency: [
    { name: "p95_ms", min: 100, max: 600000 },
    { name: "minutes", min: 5, max: 120 },
    { name: "min_requests", min: 1, max: 100000 },
  ],
  errors: [
    { name: "threshold_pct", min: 1, max: 100 },
    { name: "minutes", min: 5, max: 120 },
    { name: "min_requests", min: 1, max: 10000 },
  ],
  timeout: [
    { name: "count", min: 1, max: 1000 },
    { name: "minutes", min: 5, max: 120 },
  ],
  stopped: [
    { name: "minutes", min: 15, max: 1440 },
  ],
  volume: [
    { name: "min_requests", min: 1, max: 100000 },
    { name: "max_requests", min: 1, max: 100000 },
    { name: "minutes", min: 5, max: 1440 },
  ],
};

export const paramKey = (name: string) => `site.doctor.signal.param.${name}` as Key;

/** A whole number inside the field range; empty or junk means "not informed" and is not an
 * error here (a kind that needs the value blocks the save instead). */
export function parseParamValue(raw: string, field: SignalParamField): number | null {
  if (raw.trim() === "") return null;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < field.min || value > field.max) return null;
  return value;
}

/** What the screen refuses before calling the API: a field outside its range, a volume range
 * backwards, or volume without any bound. Returns the offending field names. */
export function validateSignalParams(kind: string, params: Record<string, number>): string[] {
  const invalid: string[] = [];
  const fields = SIGNAL_PARAM_FIELDS[kind] ?? [];
  for (const field of fields) {
    const value = params[field.name];
    if (value === undefined) continue;
    if (!Number.isInteger(value) || value < field.min || value > field.max) invalid.push(field.name);
  }
  if (kind === "volume") {
    if (!volumeHasRange(params)) invalid.push("min_requests");
    const { min_requests: min, max_requests: max } = params;
    if (min !== undefined && max !== undefined && min >= max) invalid.push("max_requests");
  }
  return invalid;
}

/** The params filled from the fields of the kind: only declared names, only whole numbers. */
export function buildSignalParams(kind: string, values: Record<string, string>): Record<string, number> {
  const params: Record<string, number> = {};
  for (const field of SIGNAL_PARAM_FIELDS[kind] ?? []) {
    const value = parseParamValue(values[field.name] ?? "", field);
    if (value !== null) params[field.name] = value;
  }
  return params;
}
