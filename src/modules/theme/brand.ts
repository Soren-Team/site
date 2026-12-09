/** A marca em um lugar só: o que aparece fora da tela (aba do navegador, ícone
 * ao instalar, cartão do link) e as cores que o navegador pinta antes de o CSS
 * carregar. As mesmas cores do `globals.css`: o teste ao lado confere se os dois
 * arquivos continuam de acordo. */
export const BRAND = {
  name: "Soren",
  /** O fundo da marca: o mesmo `--background` do tema. */
  background: "#f5f7fa",
  /** O traço da assinatura: o mesmo `--accent` no claro. */
  accent: "#02796f",
} as const;

/** A cor da barra do navegador no celular, por tema. */
export const themeColor = { light: "#f5f7fa", dark: "#0d141b" } as const;
