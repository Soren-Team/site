import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { badgeVariants } from "@/components/ui/badge";
import { severityVariant, statusVariant } from "@/modules/doctor/labels";

/** A identidade só vale se as cores chegarem à tela.
 *
 * Este teste lê o `globals.css` de verdade e confere duas coisas que passaram
 * batido uma vez (#132): que os selos apontam para os tokens certos, e que os
 * tokens são diferentes entre si nos dois temas. Se alguém voltar a juntar
 * crítico e alto numa cor só, ou a pintar o inconclusivo de cinza, aqui falha.
 */

const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");

function block(start: string, end: string | null) {
  const from = css.indexOf(start);
  return css.slice(from, end ? css.indexOf(end, from) : undefined);
}

const themes = {
  claro: block(":root {", ".dark {"),
  escuro: block(".dark {", "@theme inline {"),
};

/** O valor de um token no tema, seguindo um `var(--outro)` quando for o caso. */
function token(theme: keyof typeof themes, name: string): string {
  const seen = new Set<string>();
  let current = name;
  for (;;) {
    if (seen.has(current)) throw new Error(`var() circular em --${current}`);
    seen.add(current);
    const found = new RegExp(`--${current}:\\s*([^;]+);`).exec(themes[theme]);
    if (!found) throw new Error(`--${current} não existe no tema ${theme}`);
    const value = found[1].trim();
    const alias = /^var\(--([\w-]+)\)$/.exec(value);
    if (!alias) return value;
    current = alias[1];
  }
}

function rgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace("#", "");
  return [0, 2, 4].map((at) => parseInt(clean.slice(at, at + 2), 16)) as [number, number, number];
}

function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** A razão de contraste do WCAG 2.x entre duas cores. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** A cor que sobra ao pintar `fg` com opacidade `alpha` sobre `bg`, do jeito que
 * o selo faz com `bg-<token>/10`: é essa a superfície que o texto realmente vê. */
function tint(fg: string, bg: string, alpha: number): string {
  const [f, b] = [rgb(fg), rgb(bg)];
  const channel = (at: number) => Math.round(f[at] * alpha + b[at] * (1 - alpha));
  return `#${[0, 1, 2].map((at) => channel(at).toString(16).padStart(2, "0")).join("")}`;
}

/** O matiz em graus, para distinguir âmbar de vermelho e de cinza. */
function hue(hex: string): number | null {
  const [r, g, b] = rgb(hex).map((c) => c / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  if (delta === 0) return null; // cinza não tem matiz
  const h = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return (h * 60 + 360) % 360;
}

const SURFACES = ["card", "background", "secondary"] as const;

/** Os tokens que viram selo: os 4 de severidade, os 4 de status e os 6 do Diagnóstico. */
const BADGES = [
  "sev-critical", "sev-high", "sev-medium", "sev-low",
  "status-open", "status-investigating", "status-resolved", "status-dismissed",
  "diag-queued", "diag-running", "diag-published", "diag-inconclusive", "diag-failed-llm", "diag-failed",
];

describe.each(Object.keys(themes) as (keyof typeof themes)[])("identidade no tema %s", (theme) => {
  it("dá uma cor a cada grau de severidade, e crítico não é igual a alto", () => {
    const colors = ["sev-critical", "sev-high", "sev-medium", "sev-low"].map((name) => token(theme, name));
    expect(new Set(colors).size).toBe(4);
    expect(token(theme, "sev-critical")).not.toBe(token(theme, "sev-high"));
  });

  it("dá uma cor a cada status do Incidente", () => {
    const colors = ["status-open", "status-investigating", "status-resolved", "status-dismissed"].map((name) => token(theme, name));
    expect(new Set(colors).size).toBe(4);
  });

  it("dá uma cor a cada status do Diagnóstico", () => {
    const colors = BADGES.slice(8).map((name) => token(theme, name));
    expect(new Set(colors).size).toBe(6);
  });

  it("pinta o inconclusivo de âmbar, não de cinza nem de vermelho", () => {
    const amber = token(theme, "diag-inconclusive");
    expect(amber).not.toBe(token(theme, "diag-failed"));
    expect(amber).not.toBe(token(theme, "diag-queued"));
    // Âmbar fica entre o amarelo e o laranja; o vermelho passa de ~350°.
    const angle = hue(amber);
    expect(angle).not.toBeNull();
    expect(angle!).toBeGreaterThan(30);
    expect(angle!).toBeLessThan(70);
  });

  it("mantém texto legível (4,5:1) em toda superfície", () => {
    const texts = ["foreground", "muted-foreground", ...BADGES];
    for (const name of texts) {
      for (const surface of SURFACES) {
        const ratio = contrast(token(theme, name), token(theme, surface));
        expect(ratio, `--${name} sobre --${surface} (${theme})`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("mantém o texto do selo legível sobre a própria tinta (4,5:1)", () => {
    // O selo pinta o fundo com a própria cor a 10%; medir só contra o cartão
    // esconde o pior caso, que é a tinta sobre o fundo da página.
    for (const name of BADGES) {
      const color = token(theme, name);
      for (const surface of SURFACES) {
        const ratio = contrast(color, tint(color, token(theme, surface), 0.1));
        expect(ratio, `--${name} sobre a tinta dele em --${surface} (${theme})`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("deixa a borda de campo visível (3:1) em toda superfície", () => {
    for (const surface of SURFACES) {
      const ratio = contrast(token(theme, "input"), token(theme, surface));
      expect(ratio, `--input sobre --${surface} (${theme})`).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("selos ligados aos tokens", () => {
  it("usa o token de cada grau de severidade", () => {
    expect(severityVariant("critical")).toBe("sev-critical");
    expect(severityVariant("high")).toBe("sev-high");
    expect(severityVariant("medium")).toBe("sev-medium");
    expect(severityVariant("low")).toBe("sev-low");
  });

  it("não junta crítico e alto na mesma variante", () => {
    expect(severityVariant("critical")).not.toBe(severityVariant("high"));
    const critical = badgeVariants({ variant: "sev-critical" });
    const high = badgeVariants({ variant: "sev-high" });
    expect(critical).not.toBe(high);
    expect(critical).toContain("text-sev-critical");
    expect(high).toContain("text-sev-high");
    // O selo de crítico não pode voltar para a cor genérica de erro.
    expect(critical).not.toContain("destructive");
  });

  it("usa o token de cada status do Incidente", () => {
    expect(statusVariant("open")).toBe("status-open");
    expect(statusVariant("investigating")).toBe("status-investigating");
    expect(statusVariant("resolved")).toBe("status-resolved");
    expect(statusVariant("dismissed")).toBe("status-dismissed");
  });

  it("deixa um valor desconhecido em cinza, sem inventar cor", () => {
    expect(severityVariant("catastrophic")).toBe("secondary");
    expect(statusVariant("archived")).toBe("secondary");
  });
});
