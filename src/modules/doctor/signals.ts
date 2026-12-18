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
 * only when the Monitoring read returned a series). */
export interface SignalPoint {
  bucket_start: string;
  bucket_seconds: number;
  request_count: number;
  error_count: number | null;
  timeout_count: number | null;
  latency_p50_ms: number | null;
  latency_p95_ms: number | null;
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
  if (kind === "errors") return point.request_count > 0 ? (100 * (point.error_count ?? 0)) / point.request_count : 0;
  if (kind === "timeout") return point.timeout_count ?? 0;
  return point.request_count;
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
export function seriesRows(series: SignalPoint[]): SignalPoint[] {
  return [...series].sort((a, b) => a.bucket_start.localeCompare(b.bucket_start));
}

export const MAX_SERIES_POINTS = 144;

/** Signal kinds that stay OFF by default; the screen shows them off and says they need a
 * metrics connector reading (spec 4.2). */
export const DEFAULT_OFF_KINDS: readonly string[] = ["stopped", "volume"];

/** Volume only makes sense with a range: without a bound, enabling it does nothing. */
export function volumeHasRange(params: Record<string, number>): boolean {
  return (params.min_requests ?? 0) > 0 || (params.max_requests ?? 0) > 0;
}
