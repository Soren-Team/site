import { Suspense } from "react";
import { Callback } from "@/components/organisms/auth/Callback";

export const metadata = { robots: { index: false } };

/** The address the Supabase email templates open
 * (`/auth/confirm?token_hash=…&type=…`). No locale in the address: the proxy
 * puts the visitor's language in before the page loads. It does the same as the
 * callback, with the same component, so there is one way in. */
export default function ConfirmPage() {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense><Callback /></Suspense>
    </main>
  );
}
