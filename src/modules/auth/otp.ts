/** Os links que o e-mail manda, pelo `type` do modelo do Supabase. A ordem é a
 * do `EmailOtpType` do supabase-js; `email` é a troca de endereço. */
const OTP_TYPES = ["signup", "invite", "magiclink", "recovery", "email_change", "email"] as const;

export type OtpType = (typeof OTP_TYPES)[number];

/** O `type` da URL, ou `null` quando não é um dos que a gente aceita. Um valor
 * estranho não vira link válido: o link falha e a pessoa pede outro. */
export function otpType(value: string | null | undefined): OtpType | null {
  return OTP_TYPES.includes(value as OtpType) ? (value as OtpType) : null;
}

/** Para onde o link do e-mail leva depois de conferido.
 *
 * A recuperação sempre termina na senha nova, e não no `next` do endereço: o
 * modelo do Supabase manda `next=/redefinir-senha`, que não existe (a página é
 * `/new-password`), e a senha nova mostra de que conta é — um link trocado
 * entre contas não entra direto no site. O convite segue o caminho normal:
 * a conta já existe e o segundo fator, se houver, entra antes. */
export function otpDestination(type: OtpType, next: string, newPassword: string) {
  return type === "recovery" ? newPassword : next;
}
