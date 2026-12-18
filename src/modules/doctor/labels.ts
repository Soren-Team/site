import type { Key } from "@/modules/i18n";

/** Os rótulos do Doctor que não dependem de servidor nem de idioma: códigos, idades,
 * permissões e as chaves de tradução de cada valor da API. O texto sai pelo `t()` de
 * quem desenha. */

export const ROLES = ["owner", "admin", "analyst", "viewer"] as const;
export const SEVERITIES = ["critical", "high", "medium", "low"] as const;
export const STATUSES = ["open", "investigating", "resolved", "dismissed"] as const;
export const ENVIRONMENTS = ["prd", "hml", "dev"] as const;
export const PERIODS = ["24h", "7d", "30d"] as const;
export const CATEGORIES = [
  "TIMEOUT", "AUTH", "RATE_LIMIT", "VALIDATION", "BUSINESS_REJECTION", "DUPLICATE", "PENDING_CONFIRMATION",
  "DIVERGENCE", "SAP_LOCK", "IDOC_ERROR", "SAP_AUTHORIZATION", "MASTER_DATA", "UNCLASSIFIED",
  "SIGNAL_LATENCY", "SIGNAL_ERRORS", "SIGNAL_TIMEOUT", "SIGNAL_STOPPED", "SIGNAL_VOLUME", "SIGNAL_BACKLOG",
] as const;

export const ORIGINS = ["executions", "signal"] as const;
export const originKey = (origin: string) => keyOf(ORIGINS, "site.doctor.incident.origin", origin);

function keyOf<T extends string>(known: readonly T[], prefix: string, value: string): Key | null {
  return (known as readonly string[]).includes(value) ? (`${prefix}.${value}` as Key) : null;
}

/** A chave do rótulo, ou nulo para um valor que o site ainda não conhece (aí vale o valor). */
export const roleKey = (role: string) => keyOf(ROLES, "site.doctor.role", role);
/** O Papel na Organização do jayv-coder (os mesmos rótulos das Organizações do site). */
export const coderRoleKey = (role: string) => keyOf(["owner", "maintainer", "member"] as const, "org.role", role);
export const severityKey = (severity: string) => keyOf(SEVERITIES, "site.doctor.severity", severity);
export const statusKey = (status: string) => keyOf(STATUSES, "site.doctor.status", status);
export const environmentKey = (environment: string) => keyOf(ENVIRONMENTS, "site.doctor.env", environment);
export const categoryKey = (category: string) => keyOf(CATEGORIES, "site.doctor.category", category);

/** A cor do selo pela Severidade; o texto sempre acompanha. Cada grau tem a sua
 * cor (`--sev-*`): crítico e alto não podem sair iguais, senão o selo só diz
 * "grave" nos dois e o gestor não sabe o que atacar primeiro. */
export type SeverityVariant = "sev-critical" | "sev-high" | "sev-medium" | "sev-low";

const SEVERITY_VARIANT: Record<string, SeverityVariant> = {
  critical: "sev-critical",
  high: "sev-high",
  medium: "sev-medium",
  low: "sev-low",
};

/** A Severidade do selo; um valor que o site ainda não conhece fica em cinza. */
export function severityVariant(severity: string): SeverityVariant | "secondary" {
  return SEVERITY_VARIANT[severity] ?? "secondary";
}

/** A cor do selo pelo status do Incidente (`--status-*`). Aberto e em análise
 * pesam mais que resolvido e descartado. */
export type StatusVariant = "status-open" | "status-investigating" | "status-resolved" | "status-dismissed";

const STATUS_VARIANT: Record<string, StatusVariant> = {
  open: "status-open",
  investigating: "status-investigating",
  resolved: "status-resolved",
  dismissed: "status-dismissed",
};

/** O status do selo; um valor desconhecido fica em cinza. */
export function statusVariant(status: string): StatusVariant | "secondary" {
  return STATUS_VARIANT[status] ?? "secondary";
}

export function incidentCode(number: number): string {
  return `INC-${String(number).padStart(4, "0")}`;
}

/** Há quanto tempo, na maior unidade que cabe. */
export function ageParts(iso: string, now: Date): { unit: "minutes" | "hours" | "days"; count: number } {
  const minutes = Math.max(0, Math.round((now.getTime() - new Date(iso).getTime()) / 60_000));
  if (minutes < 60) return { unit: "minutes", count: minutes };
  if (minutes < 48 * 60) return { unit: "hours", count: Math.floor(minutes / 60) };
  return { unit: "days", count: Math.floor(minutes / (24 * 60)) };
}

export function mttrParts(minutes: number | null | undefined): { minutes: number } | { hours: number; minutes: string } | null {
  if (minutes === null || minutes === undefined) return null;
  const rounded = Math.round(minutes);
  if (rounded < 60) return { minutes: rounded };
  return { hours: Math.floor(rounded / 60), minutes: String(rounded % 60).padStart(2, "0") };
}

/** A seta diz a direção e o texto diz o quanto: a cor nunca é a única pista. */
export function changeArrow(change: number): "▲" | "▼" | "=" {
  return change > 0 ? "▲" : change < 0 ? "▼" : "=";
}

export function bucketLabel(iso: string, bucket: "hour" | "day"): string {
  const date = new Date(iso);
  if (bucket === "hour") return `${date.getUTCHours()}h`;
  return `${String(date.getUTCDate()).padStart(2, "0")}/${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function peak<T extends { failed: number }>(buckets: T[]): T | null {
  return buckets.reduce<T | null>((best, item) => (item.failed > (best?.failed ?? 0) ? item : best), null);
}

const MANAGER_ROLES = ["owner", "admin"];

/** Owner e Admin administram a Organização. */
export function isManager(role: string | null | undefined): boolean {
  return role != null && MANAGER_ROLES.includes(role);
}

/** Ações de escrita: Owner ou Admin com MFA (`aal2`), a mesma regra que a API confere. Sem
 * `aal2`, o botão só levaria a um erro no fim. */
export function canManage(me: { active_role?: string | null; aal?: string | null } | null | undefined): boolean {
  return isManager(me?.active_role) && me?.aal === "aal2";
}

const OPERATOR_ROLES = ["owner", "admin", "analyst"];

/** Owner, Admin e Analyst operam o Incidente (status, Diagnóstico, revisão, chamado, relatório). */
export function isOperator(role: string | null | undefined): boolean {
  return role != null && OPERATOR_ROLES.includes(role);
}

/** Data e hora curtas em UTC, no formato do idioma: o mesmo relógio para toda a equipe. */
export function utcDateTime(locale: string, iso: string): string {
  return `${new Intl.DateTimeFormat(locale, { dateStyle: "short", timeStyle: "short", timeZone: "UTC" }).format(new Date(iso))} UTC`;
}

/** Incidente ativo: aberto ou em análise. Resolvido ou descartado não é problema ativo. */
export function isOpenIncident(status: string): boolean {
  return status === "open" || status === "investigating";
}

/** A duração em texto, na maior unidade que cabe; `t` é o tradutor de quem desenha. */
export function durationText(t: (key: Key, params?: Record<string, string | number>) => string, locale: string, ms: number): string {
  const parts = durationParts(ms);
  if (parts.unit === "ms") return t("site.doctor.duration.ms", { value: parts.value });
  if (parts.unit === "s") {
    return t("site.doctor.duration.seconds", { value: new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(parts.value) });
  }
  return t("site.doctor.duration.minutesSeconds", { minutes: parts.minutes, seconds: parts.seconds });
}

/** Um nome que é marca (não se traduz) ou chave de texto: o texto final sai pelo `t`. */
export function nameOf(t: (key: Key) => string, found: { name: string } | { key: Key }): string {
  return "name" in found ? found.name : t(found.key);
}

/** As opções de Integração das telas: só as ativas, com o Ambiente no rótulo. */
export function integrationOptions(t: (key: Key) => string, integrations: readonly { id: string; name: string; environment: string; archived_at?: string | null }[]): { id: string; label: string }[] {
  return integrations.filter((item) => !item.archived_at).map((item) => {
    const environment = environmentKey(item.environment);
    return { id: item.id, label: `${item.name} · ${environment ? t(environment) : item.environment}` };
  });
}

export const SLUG_MAX = 40;

function plain(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function matchesSearch(name: string, query: string): boolean {
  return plain(name).includes(plain(query.trim()));
}

/** Sugestão de identificador; a regra final é a do banco (`public.organizations.slug`). */
export function slugify(name: string): string {
  return plain(name).replace(/[^a-z0-9]+/g, "-").slice(0, SLUG_MAX).replace(/^-+|-+$/g, "");
}

export function initials(name: string): string {
  return name.split(/\s+/).slice(0, 2).map((word) => word.charAt(0).toUpperCase()).join("");
}

export type IncidentStatus = (typeof STATUSES)[number];

/** Espelho de `doctor.check_incident_transition`: a tela só oferece o que o banco aceita. */
export const NEXT_STATUSES: Record<IncidentStatus, IncidentStatus[]> = {
  open: ["investigating", "resolved", "dismissed"],
  investigating: ["open", "resolved", "dismissed"],
  resolved: ["open"],
  dismissed: ["open"],
};

export const EXECUTION_STATUSES = ["failed", "success", "pending_confirmation", "unknown"] as const;
export const executionStatusKey = (status: string) => keyOf(EXECUTION_STATUSES, "site.doctor.execution.status", status);

export function executionStatusVariant(status: string): "destructive" | "success" | "warning" | "secondary" {
  if (status === "failed") return "destructive";
  if (status === "success") return "success";
  return status === "pending_confirmation" ? "warning" : "secondary";
}

export function durationParts(ms: number):
  { unit: "ms"; value: number } | { unit: "s"; value: number } | { unit: "min"; minutes: number; seconds: number } {
  if (ms < 1000) return { unit: "ms", value: ms };
  if (ms < 60_000) return { unit: "s", value: Math.floor(ms / 100) / 10 };
  const seconds = Math.round(ms / 1000);
  return { unit: "min", minutes: Math.floor(seconds / 60), seconds: seconds % 60 };
}

/** O nome da Execução pelos identificadores que a correlação achou; nulo sem eles (a tela usa
 * "Execução" + o começo do id). */
export function executionTitle(_id: string, keys: Record<string, string[] | undefined>): string | null {
  const parts = [keys.execution_id?.[0], keys.trace_id?.[0]].filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : null;
}
