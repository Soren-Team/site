import { Badge } from "@/components/ui/badge";
import { kindKey, formatSignalValue, pointValue, pointsInOrder, chartUnit, type SignalDetail } from "@/modules/doctor/signals";
import { utcDateTime } from "@/modules/doctor/labels";
import { getT } from "@/modules/i18n/server";
import { SignalChart } from "./SignalChart";

/** The "Signal" block of a metric incident (origin `signal`): what happened, the series chart
 * with the limit line and the table of points. The table repeats the chart data as text, so
 * the screen never relies on color alone. */
export async function SignalBlock({ locale, signal }: { locale: string; signal: SignalDetail }) {
  const t = await getT(locale);
  const kind = kindKey(signal.kind);
  const points = pointsInOrder(signal.series);
  const values = points.map((point) => pointValue(signal.kind, point));
  const unit = t(chartUnit(signal.kind));
  const observed = formatSignalValue(locale, signal.unit, signal.observed);
  const threshold = formatSignalValue(locale, signal.unit, signal.threshold);
  const peak = formatSignalValue(locale, signal.unit, signal.peak);
  const summary = t("site.doctor.signal.chart.summary", {
    kind: kind ? t(kind) : signal.kind,
    service: signal.service,
    observed,
    threshold,
  });
  const stopped = signal.kind === "stopped";
  const rows = [
    ["site.doctor.signal.kind", kind ? t(kind) : signal.kind],
    ["site.doctor.signal.service", signal.service],
    ["site.doctor.signal.observed", observed],
    ["site.doctor.signal.threshold", threshold],
    ["site.doctor.signal.peak", peak],
    ["site.doctor.signal.window", t("site.doctor.signal.windowMinutes", { count: signal.window_minutes })],
    ["site.doctor.signal.firstBreach", utcDateTime(locale, signal.first_breach_at)],
    ["site.doctor.signal.lastBreach", utcDateTime(locale, signal.last_breach_at)],
  ] as const;

  return (
    <section aria-labelledby="doctor-signal" className="grid content-start gap-2 rounded-lg border border-border bg-card px-4 py-4">
      <h2 id="doctor-signal" className="text-sm font-medium">{t("site.doctor.signal.title")}</h2>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        {rows.map(([key, value]) => (
          <div key={key} className="col-span-2 grid grid-cols-subgrid">
            <dt className="text-muted-foreground">{t(key as Parameters<typeof t>[0])}</dt>
            <dd className="break-words">{value}</dd>
          </div>
        ))}
      </dl>
      {points.length > 0 && (
        <>
          <SignalChart
            points={points}
            values={values}
            threshold={signal.kind === "stopped" ? null : signal.threshold}
            unit={unit}
            axisLabel={t("site.doctor.signal.chart.axis", { buckets: points.length, seconds: points[0].bucket_seconds })}
            limitText={signal.kind === "stopped" ? null : `${t("site.doctor.signal.chart.threshold")}: ${threshold}`}
            summary={summary}
            zeroNote={stopped ? t("site.doctor.signal.chart.zero") : null}
          />
          <details className="max-w-2xl">
            <summary className="cursor-pointer text-sm text-muted-foreground">{t("site.doctor.signal.table.title", { count: points.length })}</summary>
            <table className="mt-2 w-full text-left text-xs">
              <caption className="sr-only">{summary}</caption>
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="py-1 pe-3 font-medium">{t("site.doctor.signal.table.bucket")}</th>
                  <th scope="col" className="py-1 pe-3 font-medium">{t("site.doctor.signal.table.requests")}</th>
                  <th scope="col" className="py-1 pe-3 font-medium">{t("site.doctor.signal.table.errors")}</th>
                  <th scope="col" className="py-1 pe-3 font-medium">{t("site.doctor.signal.table.timeouts")}</th>
                  <th scope="col" className="py-1 pe-3 font-medium">{t("site.doctor.signal.table.p95")}</th>
                </tr>
              </thead>
              <tbody>
                {points.map((point) => (
                  <tr key={point.bucket_start} className="border-b border-border/50">
                    <td className="py-1 pe-3 font-mono">{utcDateTime(locale, point.bucket_start)}</td>
                    <td className="py-1 pe-3">{point.request_count}</td>
                    <td className="py-1 pe-3">{point.error_count ?? 0}</td>
                    <td className="py-1 pe-3">{point.timeout_count ?? 0}</td>
                    <td className="py-1 pe-3">{point.latency_p95_ms === null ? "—" : formatSignalValue(locale, "ms", point.latency_p95_ms)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
      <Badge variant="outline" className="justify-self-start">{signal.app_type} · {signal.service}</Badge>
    </section>
  );
}
