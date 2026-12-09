import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BRAND, themeColor } from "./brand";

/** As cores que existem em dois arquivos não podem divergir em silêncio: o
 * navegador pinta com a do `brand.ts` antes de o CSS carregar, e a diferença
 * aparece como um piscar de outra cor ao abrir a página. */
const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");

function lightToken(name: string) {
  const root = css.slice(css.indexOf(":root {"), css.indexOf(".dark {"));
  return new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`).exec(root)?.[1]?.toLowerCase();
}

function darkToken(name: string) {
  const dark = css.slice(css.indexOf(".dark {"));
  return new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`).exec(dark)?.[1]?.toLowerCase();
}

describe("brand", () => {
  it("paints the first screen with the background of each theme", () => {
    expect(themeColor.light).toBe(lightToken("background"));
    expect(themeColor.dark).toBe(darkToken("background"));
    expect(BRAND.background).toBe(lightToken("background"));
  });

  it("keeps the mark on the signature colour of the light theme", () => {
    expect(BRAND.accent).toBe(lightToken("accent"));
  });

  it("writes the card of the link with the text colours of the light theme", () => {
    expect(BRAND.foreground).toBe(lightToken("foreground"));
    expect(BRAND.muted).toBe(lightToken("muted-foreground"));
    expect(BRAND.onAccent).toBe(lightToken("accent-foreground"));
  });
});
