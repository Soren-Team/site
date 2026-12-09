import { describe, expect, it } from "vitest";
import { looksPortuguese } from "./check-english.mjs";

/** The check has to catch Portuguese without touching English, because a false
 * positive blocks a pull request for the wrong reason. */
describe("check-english", () => {
  it("catches a comment in Portuguese", () => {
    expect(looksPortuguese("// A foto da conta: a que a pessoa escolheu.")).toBe(true); // english-ok
    expect(looksPortuguese("/** O que quem entrou pode abrir no painel. */")).toBe(true); // english-ok
  });

  it("catches Portuguese without accents", () => {
    expect(looksPortuguese("// troca o schema quando a sessao renova")).toBe(true); // english-ok
  });

  it("catches Portuguese inside a string, which is code too", () => {
    expect(looksPortuguese('const note = "sem permissão para ver o incidente";')).toBe(true); // english-ok
  });

  it("catches an accented line even with one word", () => {
    expect(looksPortuguese("// não")).toBe(true); // english-ok
  });

  it("lets English through, including the words it borrows", () => {
    for (const line of [
      "// The session is renewed when the organization changes.",
      "/** Reads the incident with the caller token, from the read schema. */",
      'const error = "invalid token";',
      "// no data, so the card stays empty",
      "// see https://example.com/docs for the callback",
      "const mais = 1;", // english-ok: a Portuguese-looking name, not prose
    ]) {
      expect(looksPortuguese(line), line).toBe(false);
    }
  });

  it("lets a line opt out with the marker", () => {
    expect(looksPortuguese("// Traduzido de propósito english-ok")).toBe(false); // english-ok
  });

  it("says nothing about Portuguese identifiers, which are keys and data", () => {
    expect(looksPortuguese("const planoDeContas = [];")).toBe(false);
  });
});
