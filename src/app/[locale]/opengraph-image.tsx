import { ImageResponse } from "next/og";
import { BRAND } from "@/modules/theme/brand";

export const alt = "Soren";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** O cartão do link: o que aparece no WhatsApp, no LinkedIn e no Slack quando
 * alguém cola soren.dev. Sem texto traduzido, porque uma imagem só serve aos
 * dois idiomas: a marca, o traço e o endereço. */
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: BRAND.background,
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* a marca: o traço com o ponto da Evidência no alto */}
          <svg width="64" height="64" viewBox="0 0 64 64">
            <rect width="64" height="64" rx="14" fill={BRAND.accent} />
            <path d="M10 42h12l10-20 10 20h12" fill="none" stroke={BRAND.onAccent} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="32" cy="22" r="5" fill={BRAND.onAccent} />
          </svg>
          <div style={{ fontSize: 42, fontWeight: 600, color: BRAND.foreground, letterSpacing: -1 }}>Soren</div>
        </div>

        {/* o sinal: reto, sobe uma vez e volta ao lugar */}
        <svg width="1056" height="180" viewBox="0 0 1056 180" fill="none">
          <path d="M0 150h300l120-128 120 128h516" stroke={BRAND.accent} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="420" cy="22" r="14" fill={BRAND.accent} />
        </svg>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", color: BRAND.muted, fontSize: 28 }}>
          <div>soren.dev</div>
          <div style={{ display: "flex", gap: 28 }}>
            <div>SAP</div>
            <div>Salesforce</div>
            <div>Google Cloud</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
