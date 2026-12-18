import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink, PageHeading } from "@/components/molecules";
import { readSignalSettings } from "@/modules/doctor/signalSettings";
import { listIntegrations } from "@/modules/doctor/lists";
import { canManage } from "@/modules/doctor/labels";
import { getT } from "@/modules/i18n/server";
import { requireDoctor } from "../../../access";
import { DoctorShell } from "../../../DoctorShell";
import { Unavailable, UnavailablePage } from "../../../Unavailable";
import { SignalsBoard } from "./SignalsBoard";

export async function generateMetadata({ params }: PageProps<"/[locale]/doctor/integrations/[id]/signals">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getT(locale);
  return { title: `${t("site.doctor.signals.pageTitle")} · ${t("site.doctor.name")}`, robots: { index: false } };
}

/** The signal thresholds of one Integration (one card per signal kind the API returned, with the
 * connector state on top: the distinction between "the service stopped" and "the connector
 * stopped reading"). Every role reads; Owner and Admin (with MFA) edit. There are no metrics and
 * no thresholds in the connector wizard: this is the only screen for them. */
export default async function SignalSettingsPage({ params }: PageProps<"/[locale]/doctor/integrations/[id]/signals">) {
  const { locale, id } = await params;
  const access = await requireDoctor(locale, `/doctor/integrations/${id}/signals`);
  const t = await getT(locale);
  if (!access) return <UnavailablePage locale={locale} />;
  const [settings, integrations] = await Promise.all([
    readSignalSettings(id),
    // With the archived ones: an old link keeps opening (read-only).
    listIntegrations({ includeArchived: true }),
  ]);
  if (settings === "not_found") notFound();
  const integration = integrations?.find((item) => item.id === id);
  // An archived Integration keeps its thresholds readable, but nothing changes.
  const editable = canManage(access.me) && !integration?.archived_at;
  const back = <BackLink href={`/${locale}/doctor/integrations`}>{t("site.doctor.nav.integrations")}</BackLink>;
  if (settings === null || !integration) {
    return (
      <DoctorShell locale={locale} active={access.active} current="integrations">
        {back}
        <Unavailable locale={locale} title={t("site.doctor.signals.unavailable")} retry={`/doctor/integrations/${id}/signals`} />
      </DoctorShell>
    );
  }

  return (
    <DoctorShell locale={locale} active={access.active} current="integrations">
      {back}
      <PageHeading title={t("site.doctor.signals.pageTitle")} description={t("site.doctor.signals.intro", { name: integration.name })} />
      <SignalsBoard integrationId={id} settings={settings} editable={editable} />
    </DoctorShell>
  );
}
