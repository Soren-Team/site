import { describe, expect, it } from "vitest";
import {
  declaredName,
  declaredObject,
  ptWords,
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

  // The member kept the seeded translations in the database, so a migration's
  // literals are data. Its comments are still code, and a Portuguese one fails.
  it("lets a seeded translation in a migration pass, and still fails its comment", () => {
    const row = `    ('pt-BR', 'site.doctor.name', 'Orquestração de integrações'),`; // english-ok
    expect(looksPortuguese(row, ".sql", true)).toBe(false);
    expect(looksPortuguese("-- isto aqui está em português de propósito", ".sql", true)).toBe(true); // english-ok
    expect(looksPortuguese("create table soren.incidents (id uuid)", ".sql", true)).toBe(false);
  });

  // Rewriting an old Portuguese comment, a rename for instance, is not new
  // Portuguese. The gate compares the words with the ones it replaced.
  it("tells a rewritten Portuguese line from a new one", () => {
    const old = "// Leitura direta da função do schema `doctor_read`, com o RLS."; // english-ok
    const renamed = "// Leitura direta da função do schema `soren_read`, com o RLS."; // english-ok
    const fresh = "// Agora a tela também mostra o tempo de espera das integrações."; // english-ok
    const was = ptWords(old, ".ts");
    expect([...ptWords(renamed, ".ts")].every((word) => was.has(word))).toBe(true);
    expect([...ptWords(fresh, ".ts")].every((word) => was.has(word))).toBe(false);
  });

  // A comment after a literal is still a comment: blanking the literals before
  // looking for `--` keeps both the comment and the literal that holds a dash.
  it("reads a SQL comment that follows a literal or a quoted name", () => {
    const afterLiteral = "insert into t values ('x'); -- isto aqui em português"; // english-ok
    const afterName = 'select "coluna"; -- nota em português'; // english-ok
    expect(looksPortuguese(afterLiteral, ".sql", true)).toBe(true);
    expect(looksPortuguese(afterName, ".sql", true)).toBe(true);
    expect(looksPortuguese("insert into t values ('a--b');", ".sql", true)).toBe(false);
    // A dash inside a literal is data, not the start of a comment.
    expect(looksPortuguese("insert into t values ('a-- isto é dado');", ".sql", true)).toBe(false); // english-ok
  });

  // DDL names are code, so they follow the same rule as a Python function name.
  it("checks the name an object statement declares", () => {
    expect(declaredObject("create table soren.relatorios (id uuid)")).toBe("soren.relatorios");
    expect(declaredObject("create or replace view soren_read.relatorios as select 1")).toBe("soren_read.relatorios");
    expect(declaredObject("create index concurrently if not exists idx_relatorios on soren.x (id)")).toBe("idx_relatorios");
    expect(declaredObject("create table if not exists soren.incidents (id uuid)")).toBe("soren.incidents");
    expect(declaredObject("alter table soren.incidents add column id uuid")).toBeNull();
    expect(declaredObject("execute 'create table soren.relatorios (id uuid)'")).toBeNull();
    expect(declaredObject('create policy "relatorios_select" on soren.reports for select using (true)')).toBe("relatorios_select");
    expect(declaredObject("alter table soren.x rename to relatorios")).toBe("relatorios");
    expect(declaredObject("-- rename to relatorios")).toBeNull();
    expect(looksPortugueseName("soren.relatorios")).toBe(true);
    expect(looksPortugueseName("soren.incidents")).toBe(false);
  });

  // A host name used to fail an English line, because it holds a stop word.
  it("does not read a host name as Portuguese words", () => {
    expect(looksPortuguese("Set the key in the supabase.com dashboard.", ".md")).toBe(false);
    expect(looksPortuguese("-- see https://supabase.com/dashboard for the key", ".sql")).toBe(false);
    expect(looksPortuguese("alter publication supabase_realtime add table soren.incidents;", ".sql")).toBe(false);
  });
});
