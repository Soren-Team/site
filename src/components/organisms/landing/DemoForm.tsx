"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRightIcon, CheckIcon } from "lucide-react";
import { useLocale, useT, type Key } from "@/modules/i18n";
import {
  normalizeDemo,
  toDemoPayload,
  validateDemo,
  SYSTEM_VALUES,
  type DemoField,
  type DemoRequest,
  type DemoValidationCode,
  type SystemValue,
} from "@/modules/landing/demo";

const EMPTY: DemoRequest = {
  name: "",
  email: "",
  company: "",
  role: "",
  systems: [],
  phone: "",
  message: "",
  consent: false,
  website: "",
};

const FIELD_ORDER: DemoField[] = ["name", "email", "company", "role", "systems", "consent"];
const SYSTEM_LABELS: Record<SystemValue, Key> = {
  sap: "site.landing.sysSap",
  salesforce: "site.landing.sysSf",
  "google-cloud": "site.landing.sysGcp",
  other: "site.landing.sysOther",
};
const ERROR_KEYS: Record<DemoValidationCode, Key> = {
  required: "site.landing.formRequired",
  email: "site.landing.formEmailInvalid",
  systems: "site.landing.formSystemsRequired",
  consent: "site.landing.formConsentRequired",
};

type Status =
  | { kind: "success" }
  | { kind: "error"; key: Key }
  | null;

export function DemoForm() {
  const t = useT();
  const locale = useLocale();
  const [values, setValues] = useState<DemoRequest>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<DemoField, DemoValidationCode>>>({});
  const [status, setStatus] = useState<Status>(null);
  const [busy, setBusy] = useState(false);

  const clearError = (field: DemoField) => {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const setField = <K extends keyof DemoRequest>(field: K, value: DemoRequest[K], errorField?: DemoField) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (errorField) clearError(errorField);
  };

  const toggleSystem = (system: SystemValue, checked: boolean) => {
    setValues((current) => ({
      ...current,
      systems: checked ? [...current.systems, system] : current.systems.filter((item) => item !== system),
    }));
    clearError("systems");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateDemo(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus({ kind: "error", key: "site.landing.formError" });
      const first = FIELD_ORDER.find((field) => found[field]);
      if (first) document.getElementById(`f-${first}`)?.focus();
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const response = await fetch("/api/demo-requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(toDemoPayload(values, locale)),
      });
      if (response.status === 201) {
        setValues(EMPTY);
        setErrors({});
        setStatus({ kind: "success" });
      } else if (response.status === 429) {
        setStatus({ kind: "error", key: "site.landing.formRateLimit" });
      } else if (response.status === 422) {
        setStatus({ kind: "error", key: "site.landing.formError" });
      } else {
        setStatus({ kind: "error", key: "site.landing.formServerError" });
      }
    } catch {
      setStatus({ kind: "error", key: "site.landing.formServerError" });
    } finally {
      setBusy(false);
    }
  };

  if (status?.kind === "success") {
    return (
      <div className="form-card grid gap-4" role="status" aria-live="polite">
        <span className="icon-box" aria-hidden="true"><CheckIcon /></span>
        <h3 className="text-[20px] leading-tight">{t("site.landing.formSuccessTitle")}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{t("site.landing.formSuccessBody")}</p>
        <button type="button" className="btn btn-outline btn-sm justify-self-start" onClick={() => setStatus(null)}>
          {t("site.landing.formSuccessAgain")}
        </button>
      </div>
    );
  }

  const errorId = (field: DemoField) => `f-${field}-error`;
  const errorText = (field: DemoField) => {
    const code = errors[field];
    return code ? <p id={errorId(field)} className="field-error">{t(ERROR_KEYS[code])}</p> : null;
  };

  return (
    <form className="form-card" id="demo-form" noValidate onSubmit={submit}>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="f-name">{t("site.landing.formName")}</label>
          <input
            id="f-name" name="name" type="text" required autoComplete="name"
            placeholder={t("site.landing.formNamePh")} maxLength={200}
            value={values.name} onChange={(event) => setField("name", event.target.value, "name")}
            aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? errorId("name") : undefined}
          />
          {errorText("name")}
        </div>
        <div className="field">
          <label htmlFor="f-email">{t("site.landing.formEmail")}</label>
          <input
            id="f-email" name="email" type="email" required autoComplete="email"
            placeholder={t("site.landing.formEmailPh")} maxLength={254}
            value={values.email} onChange={(event) => setField("email", event.target.value, "email")}
            aria-invalid={errors.email ? true : undefined} aria-describedby={errors.email ? errorId("email") : undefined}
          />
          {errorText("email")}
        </div>
        <div className="field">
          <label htmlFor="f-company">{t("site.landing.formCompany")}</label>
          <input
            id="f-company" name="company" type="text" required autoComplete="organization"
            placeholder={t("site.landing.formCompanyPh")} maxLength={200}
            value={values.company} onChange={(event) => setField("company", event.target.value, "company")}
            aria-invalid={errors.company ? true : undefined} aria-describedby={errors.company ? errorId("company") : undefined}
          />
          {errorText("company")}
        </div>
        <div className="field">
          <label htmlFor="f-role">{t("site.landing.formRole")}</label>
          <input
            id="f-role" name="role" type="text" required autoComplete="organization-title"
            placeholder={t("site.landing.formRolePh")} maxLength={200}
            value={values.role} onChange={(event) => setField("role", event.target.value, "role")}
            aria-invalid={errors.role ? true : undefined} aria-describedby={errors.role ? errorId("role") : undefined}
          />
          {errorText("role")}
        </div>
        <fieldset className="field full" aria-describedby={errors.systems ? errorId("systems") : undefined}>
          <legend>{t("site.landing.formSystems")}</legend>
          <div className="chips">
            {SYSTEM_VALUES.map((system) => (
              <label key={system} className="chip">
                <input
                  id={`f-systems-${system}`}
                  type="checkbox"
                  name="systems"
                  value={system}
                  checked={values.systems.includes(system)}
                  onChange={(event) => toggleSystem(system, event.target.checked)}
                />
                <span>{t(SYSTEM_LABELS[system])}</span>
              </label>
            ))}
          </div>
          {errorText("systems")}
        </fieldset>
        <div className="field full">
          <label htmlFor="f-phone">{t("site.landing.formPhone")}</label>
          <input
            id="f-phone" name="phone" type="tel" autoComplete="tel"
            placeholder={t("site.landing.formPhonePh")} maxLength={50}
            value={values.phone} onChange={(event) => setField("phone", event.target.value)}
          />
        </div>
        <div className="field full">
          <label htmlFor="f-message">{t("site.landing.formMessage")}</label>
          <textarea
            id="f-message" name="message" maxLength={2000}
            placeholder={t("site.landing.formMessagePh")}
            value={values.message} onChange={(event) => setField("message", event.target.value)}
          />
        </div>
        <label className="consent field full">
          <input
            id="f-consent"
            type="checkbox"
            name="consent"
            required
            checked={values.consent}
            onChange={(event) => setField("consent", event.target.checked, "consent")}
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? errorId("consent") : undefined}
          />
          <span>
            {t("site.landing.formConsent")}{" "}
            <Link href={`/${locale}/privacy`}>{t("site.landing.privacyLink")}</Link>.
          </span>
        </label>
        {errorText("consent")}
        <div className="hp" aria-hidden="true">
          <label htmlFor="f-website">Website</label>
          <input
            id="f-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={(event) => setField("website", event.target.value)}
          />
        </div>
      </div>
      <div className="form-foot">
        <p className="form-note">{t("site.landing.formNote")}</p>
        <button className="btn btn-primary" type="submit" disabled={busy}>
          <span>{busy ? t("site.landing.formSending") : t("site.landing.formSubmit")}</span>
          <ArrowRightIcon aria-hidden="true" />
        </button>
      </div>
      {status?.kind === "error" && (
        <p className="form-status error" role="alert">{t(status.key)}</p>
      )}
    </form>
  );
}
