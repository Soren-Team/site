import type { SignalPoint } from "@/modules/doctor/signals";

/** The series chart as a simple SVG (no chart library): one line for the signal value, one
 * dashed line for the limit. The table of points next to it carries the same data as text,
 * so the screen never relies on color alone. */
export function SignalChart({ points, values, threshold, unit, axisLabel, limitText, summary, zeroNote }: {
  points: SignalPoint[];
  values: number[];
  /** In the same space as the drawn values; `null` draws no limit line (stopped: the zero band). */
  threshold: number | null;
  unit: string;
  axisLabel: string;
  /** The limit as text (the dashed line named, not only drawn). */
  limitText: string | null;
  summary: string;
  zeroNote: string | null;
}) {
  const width = 560;
  const height = 160;
  const padX = 8;
  const padTop = 12;
  const padBottom = 20;
  const max = Math.max(threshold ?? 0, ...values, 1);
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;
  const x = (index: number) => padX + (points.length <= 1 ? innerW / 2 : (innerW * index) / (points.length - 1));
  const y = (value: number) => padTop + innerH - (innerH * value) / max;
  const line = values.map((value, index) => `${x(index).toFixed(1)},${y(value).toFixed(1)}`).join(" ");
  // Stopped: the whole window sits at zero; the band makes the flat zero visible.
  const zeroBand = zeroNote && (
    <rect x={padX} y={y(0)} width={innerW} height={Math.max(2, height - padBottom - y(0))} className="fill-chart-band" />
  );
  return (
    <figure className="grid gap-2">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={summary} className="w-full max-w-2xl">
        <title>{summary}</title>
        <line x1={padX} y1={height - padBottom} x2={width - padX} y2={height - padBottom} className="stroke-chart-axis" strokeWidth="1" />
        {zeroBand}
        <polyline points={line} fill="none" className="stroke-chart-1" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {threshold !== null && (
          <line x1={padX} y1={y(threshold).toFixed(1)} x2={width - padX} y2={y(threshold).toFixed(1)} className="stroke-chart-5" strokeWidth="1.5" strokeDasharray="6 4" />
        )}
        <text x={width - padX} y={height - 6} textAnchor="end" className="fill-chart-axis" fontSize="10">{unit}</text>
      </svg>
      <figcaption className="text-xs text-muted-foreground">{[axisLabel, limitText, zeroNote].filter(Boolean).join(" · ")}</figcaption>
    </figure>
  );
}
