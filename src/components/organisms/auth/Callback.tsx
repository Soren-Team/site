"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LoadingNote } from "@/components/atoms";
import { Button } from "@/components/ui/button";
import { nextStep, useHandoff } from "@/modules/auth/handoff";
import { safeNext } from "@/modules/auth/next";
import { otpDestination, otpType } from "@/modules/auth/otp";
import { useFeedback } from "@/modules/feedback";
import { useHref, useT } from "@/modules/i18n";
import { browserSupabase } from "@/modules/supabase/browser";
import { AuthShell } from "./AuthShell";
import { SecondFactorForm } from "./SecondFactorForm";

/** A volta do provedor, da confirmação de e-mail ou do link de recuperação.
 * O supabase-js troca o código pela sessão com o verificador do PKCE que
 * guardou; a recuperação segue para a senha nova com a sessão ainda no
 * navegador, e o resto passa para o NextAuth. O link do e-mail também chega
 * aqui, com `token_hash` e `type` em vez do código: é o formato dos modelos do
 * Supabase e não depende do navegador que pediu o e-mail. */
export function Callback() {
  const t = useT();
  const href = useHref();
  const router = useRouter();
  const query = useSearchParams();
  const handoff = useHandoff();
  const { report } = useFeedback();
  const [state, setState] = useState<"working" | "secondFactor" | "failed">("working");
  const [email, setEmail] = useState<string | null>(null);
  const started = useRef(false);
  const next = safeNext(query.get("next"), href("/dashboard"));
  // A senha nova e o segundo fator acontecem depois: guarda o destino já
  // resolvido para o formulário do código não ter de refazer a conta.
  const target = useRef(next);

  useEffect(() => {
    // O modo estrito do React roda o efeito duas vezes; o código só vale uma.
    if (started.current) return;
    started.current = true;
    const code = query.get("code");
    const tokenHash = query.get("token_hash");
    const otp = otpType(query.get("type"));
    // O link de troca de senha que o admin manda (página Usuários) não tem
    // PKCE — abre num navegador que não pediu nada — e traz a sessão no `#`.
    // Só vale para recuperação e só segue para a senha nova, que mostra de
    // que conta é: um link montado com a sessão de outra conta não entra
    // direto no site.
    const fragment = new URLSearchParams(window.location.hash.slice(1));
    const implicit = !code && fragment.get("type") === "recovery" && next === href("/new-password") && fragment.get("access_token") && fragment.get("refresh_token")
      ? { access_token: fragment.get("access_token")!, refresh_token: fragment.get("refresh_token")! }
      : null;
    if (query.get("error") || fragment.get("error") || (tokenHash && !otp) || (!code && !implicit && !tokenHash)) {
      setState("failed");
      return;
    }
    void (async () => {
      const supabase = browserSupabase();
      const { data, error } = tokenHash && otp
        ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type: otp })
        : code
          ? await supabase.auth.exchangeCodeForSession(code)
          : await supabase.auth.setSession(implicit!);
      if (implicit) window.history.replaceState(null, "", window.location.pathname + window.location.search);
      if (error || !data.session) {
        setState("failed");
        return;
      }
      setEmail(data.session.user.email ?? null);
      const destination = otp ? otpDestination(otp, next, href("/new-password")) : next;
      target.current = destination;
      if (destination === href("/new-password")) {
        router.replace(destination);
        return;
      }
      if ((await nextStep()) === "secondFactor") {
        setState("secondFactor");
        return;
      }
      await handoff(destination, data.session).catch((failure) => {
        report(failure);
        setState("failed");
      });
    })();
  }, [query, next, href, router, handoff, report]);

  if (state === "secondFactor") return <SecondFactorForm email={email} onVerified={() => handoff(target.current)} onCancel={() => router.replace(href("/login"))} />;
  if (state === "failed") {
    return (
      <AuthShell title={t("auth.title")}>
        <p role="alert" className="text-center text-sm text-muted-foreground">{t("site.callback.failed")}</p>
        <Button asChild variant="outline"><Link href={href("/login")}>{t("auth.backToSignIn")}</Link></Button>
      </AuthShell>
    );
  }
  return <LoadingNote>{t("site.callback.working")}</LoadingNote>;
}
