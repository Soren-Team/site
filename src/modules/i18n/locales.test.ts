import { describe, expect, it } from "vitest";
import { ptBR } from "./messages/pt-BR";
import { BUILT_IN } from "./render";

describe("bundled locales", () => {
  it("offers only pt-BR and English, in that order", () => {
    expect(BUILT_IN.map((option) => option.id)).toEqual(["pt-BR", "en"]);
  });

  it("bundles the Portuguese dictionary in the repository", () => {
    expect(ptBR["auth.title"]).toBe("Entrar no Soren");
    expect(ptBR["site.nav.signIn"]).toBeDefined();
  });

  it("keeps the Soren landing and its form translated in pt-BR", () => {
    expect(ptBR["site.landing.h1"]).toBe("Saiba por que sua integração falhou, com a prova."); // english-ok: pt-BR translation assertion
    expect(ptBR["site.landing.formSubmit"]).toBe("Enviar pedido"); // english-ok: pt-BR translation assertion
    expect(ptBR["site.landing.formConsentRequired"]).toBeDefined();
    expect(ptBR["theme.label"]).toBe("Tema");
  });
});
