import { describe, expect, it } from "vitest";
import {
  declaredName,
  looksPortuguese,
  looksPortugueseName,
  looksPortuguesePath,
} from "./check-english.mjs";

/** The gate has to catch Portuguese in all three repos without touching
 * English, because a false positive blocks a pull request for the wrong
 * reason. Site, backend and supabase each bring their own syntax. */
describe("check-english", () => {
  it("catches a TypeScript comment in Portuguese", () => {
    expect(looksPortuguese("// A foto da conta: a que a pessoa escolheu.", ".ts")).toBe(true); // english-ok
    expect(looksPortuguese("/** O que quem entrou pode abrir no painel. */", ".ts")).toBe(true); // english-ok
  });

  it("catches a Python comment and a docstring", () => {
    expect(looksPortuguese("# Usa os mesmos segredos do deploy", ".py")).toBe(true); // english-ok
    expect(looksPortuguese('""" Confere as migrations de um PR antes do merge. """', ".py")).toBe(true); // english-ok
  });

  it("catches a SQL comment", () => {
    expect(looksPortuguese("-- relatorio do incidente por dia", ".sql")).toBe(true); // english-ok
    expect(looksPortuguese("/* quota do provedor por organizacao */", ".sql")).toBe(true); // english-ok
  });

  it("catches Portuguese prose in a document", () => {
    expect(looksPortuguese("A foto da conta: a que a pessoa escolheu, sem ela a do provedor.", ".md")).toBe(true); // english-ok
  });

  it("catches Portuguese without accents, in a comment or a document", () => {
    expect(looksPortuguese("// troca o schema quando a sessao renova", ".ts")).toBe(true); // english-ok
    expect(looksPortuguese("O gate reprova nome de arquivo e pasta.", ".md")).toBe(true); // english-ok
  });

  it("catches Portuguese inside a string, which is code too", () => {
    expect(looksPortuguese('const note = "sem permissão para ver o incidente";', ".ts")).toBe(true); // english-ok
  });

  it("catches a Python test name and a Portuguese identifier", () => {
    expect(looksPortugueseName(declaredName("def test_erro_de_autenticacao(payload):") ?? "")).toBe(true); // english-ok
    expect(looksPortugueseName("diagnosticoDoIncidente")).toBe(true); // english-ok
    expect(looksPortugueseName(declaredName("def test_login_without_token():") ?? "")).toBe(false);
    expect(looksPortugueseName("severityVariant")).toBe(false);
  });

  it("catches a Portuguese file, folder or route name", () => {
    for (const path of [
      "src/app/[locale]/auth/confirmar/page.tsx", // english-ok
      "docs/guia/primeiros-passos.md", // english-ok
      "apps/api/tests/fixtures/imports/pedidos.json", // english-ok
      "supabase/migrations/20260101_politicas_de_rls.sql", // english-ok
    ]) {
      expect(looksPortuguesePath(path), path).toBe(true);
    }
    for (const path of [
      "src/app/[locale]/auth/confirm/page.tsx",
      "docs/guide/first-steps.md",
      "apps/api/tests/fixtures/imports/orders.json",
      "supabase/migrations/20260101_rls_policies.sql",
    ]) {
      expect(looksPortuguesePath(path), path).toBe(false);
    }
  });

  it("lets English through, in every language", () => {
    for (const [line, ext] of [
      ["// The session is renewed when the organization changes.", ".ts"],
      ["# The deploy runs only when the secret is present.", ".py"],
      ["-- daily incident report per organization", ".sql"],
      ["The incident report is generated once per day, then cached.", ".md"],
      ['const error = "invalid token";', ".ts"],
      ["// no data, so the card stays empty", ".ts"],
      ["// see https://example.com/docs for the callback", ".ts"],
      ["const mais = 1;", ".ts"], // english-ok: a Portuguese-looking name, not prose
    ]) {
      expect(looksPortuguese(line, ext), line).toBe(false);
    }
  });

  it("lets a line opt out with the marker", () => {
    expect(looksPortuguese("// Traduzido de propósito english-ok", ".ts")).toBe(false); // english-ok
  });

  it("says nothing about identifiers that are data, only about declarations", () => {
    expect(looksPortuguese("const planoDeContas = [];", ".ts")).toBe(false);
    expect(declaredName("const planoDeContas = [];")).toBe("planoDeContas");
  });
});
