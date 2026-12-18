"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormField, OptionSelect } from "@/components/molecules";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Schemas } from "@/modules/doctor/api";
import { OFFLINE, useKeyedAction } from "@/modules/doctor/useKeyedAction";
import { buildGcpMonitoringConfig, EMPTY_GCP_MONITORING, GCP_MONITORING_DRAFT_KEY, gcloudMonitoringCommands, readGcpMonitoringDraft, validName, validProject, type GcpMonitoringDraft } from "@/modules/doctor/wizard";
import { useHref, useSay, useT } from "@/modules/i18n";
import type { Text } from "@/modules/i18n/types";
import { cn } from "@/lib/utils";
import { createConnector, testNewConnection } from "../actions";
import { CredentialField } from "../CredentialField";
import { CopyCommand, TestOutcome, WizardActions, WizardDone, WizardStep } from "./WizardParts";

type TestResult = Schemas["TestResult"];

function store(key: string, draft: GcpMonitoringDraft) {
  try { sessionStorage.setItem(key, JSON.stringify(draft)); } catch { /* No sessionStorage: only the progress is lost. */ }
}

/** The Google Cloud Monitoring wizard. The draft (without the credential) lives in the tab, one
 * per Organization; the credential and the tests stay in memory only: going back to the page
 * asks for the key again. Metrics and thresholds live elsewhere: this screen only sets up the
 * collection. */
export function GcpMonitoringWizard({ tenantId, integrations }: { tenantId: string; integrations: { id: string; label: string }[] }) {
  const t = useT();
  const say = useSay();
  const href = useHref();
  const router = useRouter();
  const key = `${GCP_MONITORING_DRAFT_KEY}:${tenantId}`;
  const [draft, setDraft] = useState<GcpMonitoringDraft>(EMPTY_GCP_MONITORING);
  const [credential, setCredential] = useState<string | null>(null);
  const [connection, setConnection] = useState<{ result: TestResult | null; error: Text | null }>({ result: null, error: null });
  const [preview, setPreview] = useState<{ result: TestResult | null; error: Text | null }>({ result: null, error: null });
  const [resumed, setResumed] = useState(false);
  const [busy, startBusy] = useTransition();
  const save = useKeyedAction();
  // Every change to the config or to the key invalidates the tests in progress: the answer of an
  // old test must not unlock the next step for what has not been tested yet.
  const round = useRef(0);
  const restored = useRef(false);
  const clear = { result: null, error: null };
  const untest = () => { round.current += 1; setConnection(clear); setPreview(clear); };
  const unpreview = () => { round.current += 1; setPreview(clear); };
  const titles = [t("site.doctor.wizard.gcp.step1"), t("site.doctor.wizard.gcp.step2"), t("site.doctor.wizard.gcpMonitoring.step3"), t("site.doctor.wizard.step4")];

  useEffect(() => {
    // Once only: the page redrawn by the server (on activation, for instance) does not restore the step.
    if (restored.current) return;
    restored.current = true;
    let saved = EMPTY_GCP_MONITORING;
    try { saved = readGcpMonitoringDraft(sessionStorage.getItem(key)); } catch { /* No sessionStorage: start from scratch. */ }
    // The Integration of the draft may have been archived since then.
    if (!integrations.some(({ id }) => id === saved.integration_id)) saved = { ...saved, integration_id: "" };
    // Without the credential (which is not kept), whoever passed step 2 goes back to it.
    setResumed(saved.step > 2);
    setDraft({ ...saved, step: saved.step > 2 ? 2 : saved.step });
  }, [key, integrations]);

  const update = (change: Partial<GcpMonitoringDraft>) => {
    const next = { ...draft, ...change };
    setDraft(next);
    if (save.error) save.reset();
    store(key, next);
  };
  const go = (step: GcpMonitoringDraft["step"]) => { update({ step }); setResumed(false); };
  const config = buildGcpMonitoringConfig(draft);
  const test = (set: typeof setConnection) => {
    if (credential === null) return;
    const mine = round.current;
    startBusy(async () => {
      const outcome = await testNewConnection("gcp_monitoring", config, credential).catch(() => ({ ok: false as const, error: OFFLINE }));
      if (mine !== round.current) return;
      set(outcome.ok ? { result: outcome.value, error: null } : { result: null, error: outcome.error });
    });
  };
  const activate = () => {
    if (credential === null) return;
    const request = {
      provider: "gcp_monitoring" as const, integration_id: draft.integration_id, name: draft.name.trim() || draft.project_id, config,
      credential,
    };
    let created: string | null = null;
    save.run(async (requestKey) => {
      const outcome = await createConnector(request, requestKey);
      if (!outcome.ok) return outcome.error;
      created = outcome.value.id;
      return null;
    }, () => {
      try { sessionStorage.removeItem(key); } catch { /* Without sessionStorage there is no draft. */ }
      if (created) router.push(href(`/doctor/connectors/${created}`));
    }, JSON.stringify(request));
  };
  const project = t("site.doctor.wizard.gcp.doneProject", { project: draft.project_id });

  return (
    <WizardStep provider="Google Cloud Monitoring" step={draft.step} titles={titles}>
      {draft.step === 1 && (
        <form className="grid gap-3" onSubmit={(event) => { event.preventDefault(); go(2); }}>
          <FormField label={t("site.doctor.wizard.gcp.project")} htmlFor="doctor-gcpm-project" hint={t("site.doctor.wizard.gcp.projectHint")}>
            <Input id="doctor-gcpm-project" required autoCapitalize="none" spellCheck={false} className="font-mono" value={draft.project_id}
              onChange={(event) => { update({ project_id: event.currentTarget.value.trim() }); untest(); }} />
          </FormField>
          <FormField label={t("site.doctor.wizard.name")} htmlFor="doctor-gcpm-name" error={validName(draft.name) ? null : t("site.doctor.connector.error.edit")}>
            <Input id="doctor-gcpm-name" minLength={2} maxLength={80} placeholder={draft.project_id || "acme-integracoes"} value={draft.name}
              onChange={(event) => update({ name: event.currentTarget.value })} />
          </FormField>
          <WizardActions>
            <Button asChild variant="outline"><Link href={href("/doctor/connectors")}>{t("common.cancel")}</Link></Button>
            <Button type="submit" disabled={!validProject(draft.project_id) || !validName(draft.name)}>{t("site.doctor.wizard.continue")}</Button>
          </WizardActions>
        </form>
      )}

      {/* Step 2 stays mounted hidden on the others: the chosen key stays visible when coming back. */}
      <div className={cn("grid gap-3", draft.step !== 2 && "hidden")}>
          {resumed && <p role="status" className="rounded-md border border-border bg-secondary px-3 py-2 text-sm">{t("site.doctor.wizard.resumed")}</p>}
          <p className="text-sm text-muted-foreground">{t("site.doctor.wizard.gcpMonitoring.keyHint")}</p>
          <p className="text-sm">{t("site.doctor.wizard.gcpMonitoring.commands")}</p>
          {gcloudMonitoringCommands(draft.project_id).map((command) => <CopyCommand key={command} command={command} />)}
          <CredentialField provider="gcp_monitoring" onChange={(value) => { setCredential(value); untest(); }} />
          <TestOutcome {...connection} />
          <Button variant="outline" className="justify-self-start" loading={busy} disabled={credential === null} onClick={() => test(setConnection)}>{t("site.doctor.connector.test")}</Button>
          <WizardActions>
            <Button variant="outline" onClick={() => go(1)}>{t("site.doctor.wizard.back")}</Button>
            <Button disabled={!connection.result?.ok} onClick={() => go(3)}>{t("site.doctor.wizard.continue")}</Button>
          </WizardActions>
        </div>

      {draft.step === 3 && (
        <div className="grid gap-3">
          <WizardDone items={[project, t("site.doctor.wizard.doneTested")]} />
          <FormField label={t("site.doctor.wizard.gcp.services")} htmlFor="doctor-gcpm-services">
            <Input id="doctor-gcpm-services" autoCapitalize="none" spellCheck={false} placeholder="api-gateway, orders-api" value={draft.services}
              onChange={(event) => { update({ services: event.currentTarget.value }); unpreview(); }} />
          </FormField>
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField label={t("site.doctor.wizard.gcpMonitoring.window")} htmlFor="doctor-gcpm-window">
              <OptionSelect id="doctor-gcpm-window" value={String(draft.bucket_seconds)} onChange={(value) => { update({ bucket_seconds: value === "900" ? 900 : 300 }); unpreview(); }}
                options={[{ value: "300", label: t("site.doctor.wizard.gcpMonitoring.window.5m") }, { value: "900", label: t("site.doctor.wizard.gcpMonitoring.window.15m") }]} />
            </FormField>
            <FormField label={t("site.doctor.wizard.gcp.backfill")} htmlFor="doctor-gcpm-backfill">
              <OptionSelect id="doctor-gcpm-backfill" value={String(draft.backfill_hours)} onChange={(value) => { update({ backfill_hours: value === "168" ? 168 : 24 }); unpreview(); }}
                options={[{ value: "24", label: t("site.doctor.executions.period.24h") }, { value: "168", label: t("site.doctor.executions.period.7d") }]} />
            </FormField>
          </div>
          <section aria-labelledby="doctor-gcpm-preview" className="grid gap-2 rounded-lg border border-border bg-card px-4 py-3">
            <h3 id="doctor-gcpm-preview" className="text-sm font-medium">{t("site.doctor.wizard.gcp.preview")}</h3>
            {!preview.result && !preview.error && <p className="text-sm text-muted-foreground">{t("site.doctor.wizard.gcpMonitoring.previewHint")}</p>}
            <TestOutcome {...preview} />
            <Button variant="outline" className="justify-self-start" loading={busy} disabled={credential === null} onClick={() => test(setPreview)}>{t("site.doctor.wizard.gcp.previewRun")}</Button>
          </section>
          <WizardActions>
            <Button variant="outline" onClick={() => go(2)}>{t("site.doctor.wizard.back")}</Button>
            <Button disabled={!preview.result?.ok} onClick={() => go(4)}>{t("site.doctor.wizard.continue")}</Button>
          </WizardActions>
        </div>
      )}

      {draft.step === 4 && (
        <div className="grid gap-3">
          <WizardDone items={[project, t("site.doctor.wizard.doneTested"), t("site.doctor.wizard.gcp.donePreview")]} />
          <FormField label={t("site.doctor.wizard.integration")} htmlFor="doctor-gcpm-integration">
            <OptionSelect id="doctor-gcpm-integration" value={draft.integration_id || "none"} onChange={(value) => update({ integration_id: value === "none" ? "" : value })}
              options={[{ value: "none", label: t("site.doctor.wizard.choose"), disabled: true }, ...integrations.map((item) => ({ value: item.id, label: item.label }))]} />
          </FormField>
          <p className="text-sm text-muted-foreground">{t(draft.backfill_hours === 168 ? "site.doctor.wizard.gcp.activateHint7d" : "site.doctor.wizard.gcp.activateHint24h")}</p>
          {save.error && <p role="alert" className="text-sm text-destructive">{say(save.error)}</p>}
          <WizardActions>
            <Button variant="outline" onClick={() => go(3)}>{t("site.doctor.wizard.back")}</Button>
            <Button loading={save.busy} disabled={draft.integration_id === "" || credential === null} onClick={activate}>{t("site.doctor.wizard.activate")}</Button>
          </WizardActions>
        </div>
      )}
    </WizardStep>
  );
}
