"use client";

import { useRef, useState, useTransition } from "react";
import { EmptyText } from "@/components/atoms";
import { ToggleRow } from "@/components/molecules";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Schemas } from "@/modules/doctor/api";
import {
  DEFAULT_OFF_KINDS, SIGNAL_PARAM_FIELDS, buildSignalParams, kindKey, paramKey, validateSignalParams, volumeHasRange,
  type SignalConnectorStatus, type SignalSettingItem,
} from "@/modules/doctor/signals";
import { utcDateTime } from "@/modules/doctor/labels";
import { useLocale, useSay, useT } from "@/modules/i18n";
import type { Text } from "@/modules/i18n/types";
import { resetSignalSettings, saveSignalSettings } from "./actions";

type Item = SignalSettingItem;
type SaveOutcome = Awaited<ReturnType<typeof saveSignalSettings>>;

/** The signal thresholds of one Integration: the connector state on top (the distinction between
 * "the service stopped" and "the connector stopped reading"), then one card per signal kind the
 * API returned. Managers edit; everyone else reads. */
export function SignalsBoard({ integrationId, settings, editable }: { integrationId: string; settings: { connector: SignalConnectorStatus | null; items: Item[] }; editable: boolean }) {
  const t = useT();
  const say = useSay();
  const locale = useLocale();
  const [items, setItems] = useState(settings.items);
  const connector = settings.connector;
  return (
    <div className="grid gap-4">
      {connector && (
        <p role="status" className="rounded-lg border border-border bg-secondary px-4 py-3 text-sm">
          {connector.reading
            ? t("site.doctor.signals.readingUntil", { time: connector.read_until ? utcDateTime(locale, connector.read_until) : t("site.doctor.signals.readingNow") })
            : t("site.doctor.signals.connectorStopped")}
        </p>
      )}
      {items.length === 0 && <EmptyText>{t("site.doctor.signals.noConnector")}</EmptyText>}
      <ul className="grid gap-3 @3xl:grid-cols-2">
        {items.map((item) => (
          <li key={item.kind}>
            <SignalCard
              integrationId={integrationId}
              item={item}
              editable={editable}
              onSaved={(saved) => setItems((current) => current.map((one) => (one.kind === saved.kind ? saved : one)))}
              onReset={(kind) => setItems((current) => current.map((one) => (one.kind === kind ? defaultItem(one) : one)))}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The item as it is before any customization: the code defaults, with the kinds that start off. */
function defaultItem(item: Item): Item {
  return { kind: item.kind, enabled: !DEFAULT_OFF_KINDS.includes(item.kind), customized: false, params: { ...item.defaults }, defaults: item.defaults };
}

function SignalCard({ integrationId, item, editable, onSaved, onReset }: {
  integrationId: string;
  item: Item;
  editable: boolean;
  onSaved: (item: Item) => void;
  onReset: (kind: string) => void;
}) {
  const t = useT();
  const say = useSay();
  const key = useRef<string | null>(null);
  const [enabled, setEnabled] = useState(item.enabled);
  const [values, setValues] = useState<Record<string, string>>(() => textValues(item.params));
  const [fieldErrors, setFieldErrors] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, startBusy] = useTransition();
  const kind = kindKey(item.kind);
  const fields = SIGNAL_PARAM_FIELDS[item.kind] ?? [];
  const params = buildSignalParams(item.kind, values);
  const rangeBlocked = item.kind === "volume" && !volumeHasRange(params);
  const save = (next: boolean) => {
    const invalid = validateSignalParams(item.kind, params);
    setFieldErrors(invalid);
    if (invalid.length > 0 || (next && rangeBlocked)) return;
    if (key.current === null) key.current = crypto.randomUUID();
    const current = key.current;
    startBusy(async () => {
      const outcome: SaveOutcome = await saveSignalSettings(integrationId, item.kind, next, params, current).catch(() => ({ ok: false as const, error: { key: "site.doctor.error.offline" } as Text, field: null }));
      if (!outcome.ok) {
        setError(say(outcome.error));
        setFieldErrors(outcome.field ? [outcome.field] : []);
        return;
      }
      key.current = null;
      setError(null);
      onSaved(outcome.item);
    });
  };
  const restore = () => {
    if (key.current === null) key.current = crypto.randomUUID();
    const current = key.current;
    startBusy(async () => {
      const failed = await resetSignalSettings(integrationId, item.kind, current).catch((): Text => ({ key: "site.doctor.error.offline" }));
      if (failed) { setError(say(failed)); return; }
      key.current = null;
      setError(null);
      onReset(item.kind);
    });
  };
  const change = (name: string, value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => current.filter((field) => field !== name));
  };

  return (
    <article aria-labelledby={`doctor-signal-${item.kind}`} className="grid h-full content-start gap-3 rounded-lg border border-border bg-card px-4 py-4">
      <h2 id={`doctor-signal-${item.kind}`} className="sr-only">{kind ? t(kind) : item.kind}</h2>
      <ToggleRow
        id={`doctor-signal-enabled-${item.kind}`}
        label={kind ? t(kind) : item.kind}
        hint={t(`site.doctor.signal.hint.${item.kind}` as Parameters<typeof t>[0])}
        checked={enabled}
        disabled={!editable || busy || rangeBlocked}
        onChange={(next) => { setEnabled(next); save(next); }}
      />
      {(DEFAULT_OFF_KINDS as readonly string[]).includes(item.kind) && (
        <p className="text-xs text-muted-foreground">{t("site.doctor.signals.metricsOnly")}</p>
      )}
      {item.kind === "volume" && rangeBlocked && (
        <p className="text-xs text-muted-foreground">{t("site.doctor.signals.volumeNeedsRange")}</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.name} className="grid gap-1">
            <label htmlFor={`doctor-signal-${item.kind}-${field.name}`} className="text-sm">
              {t(paramKey(field.name))}
              <span className="text-muted-foreground"> · {t("site.doctor.signals.default", { value: item.defaults[field.name] ?? "—" })}</span>
            </label>
            <Input
              id={`doctor-signal-${item.kind}-${field.name}`}
              type="number" inputMode="numeric" min={field.min} max={field.max}
              disabled={!editable || busy}
              aria-invalid={fieldErrors.includes(field.name) || undefined}
              aria-describedby={fieldErrors.includes(field.name) ? `doctor-signal-error-${item.kind}-${field.name}` : undefined}
              className="font-mono"
              value={values[field.name] ?? ""}
              onChange={(event) => change(field.name, event.currentTarget.value)}
            />
            {fieldErrors.includes(field.name) && (
              <p id={`doctor-signal-error-${item.kind}-${field.name}`} role="alert" className="text-xs text-destructive">
                {t("site.doctor.signals.error.range", { min: field.min, max: field.max })}
              </p>
            )}
          </div>
        ))}
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {editable && (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" loading={busy} onClick={() => save(enabled)}>{t("site.doctor.signals.save")}</Button>
          {item.customized && <Button variant="ghost" size="sm" loading={busy} onClick={restore}>{t("site.doctor.signals.restore")}</Button>}
        </div>
      )}
    </article>
  );
}

function textValues(params: Record<string, number>): Record<string, string> {
  return Object.fromEntries(Object.entries(params).map(([name, value]) => [name, String(value)]));
}
