import { Suspense } from "react";
import { Callback } from "@/components/organisms/auth/Callback";

export const metadata = { robots: { index: false } };

/** O endereço que os modelos de e-mail do Supabase abrem
 * (`/auth/confirmar?token_hash=…&type=…`). Sem o idioma no endereço: o proxy
 * põe o da pessoa antes de a página carregar. Faz o mesmo que o callback, com o
 * mesmo componente, para não haver dois jeitos de entrar. */
export default function ConfirmPage() {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense><Callback /></Suspense>
    </main>
  );
}
