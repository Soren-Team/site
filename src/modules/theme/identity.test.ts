import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { en } from "@/modules/i18n/messages/en";
import { ptBR } from "@/modules/i18n/messages/pt-BR";

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

describe("Sinal identity", () => {
  it("leaves no old brand in the user-facing dictionaries", () => {
    const old = /\bJayV\b/;
    expect(strings(en).filter((text) => old.test(text))).toEqual([]);
    expect(strings(ptBR).filter((text) => old.test(text))).toEqual([]);
  });

  it("uses the mark with tokens instead of hardcoded colors", () => {
    const source = readFileSync(join(process.cwd(), "src/components/atoms/BrandMark.tsx"), "utf8");
    expect(source).toContain("<svg");
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}/);
  });

  it("shows Soren in the header and footer", () => {
    const header = readFileSync(join(process.cwd(), "src/components/organisms/SiteHeader.tsx"), "utf8");
    const footer = readFileSync(join(process.cwd(), "src/components/organisms/SiteFooter.tsx"), "utf8");
    expect(header).toContain("<span>Soren</span>");
    expect(footer).toContain("<span>Soren</span>");
    expect(header).not.toContain("JayV");
    expect(footer).not.toContain("JayV");
  });
});
