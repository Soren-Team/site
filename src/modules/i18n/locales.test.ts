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
});
