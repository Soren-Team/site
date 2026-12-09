import { redirect } from "next/navigation";
import { confirmTarget } from "@/modules/auth/otp";

export const metadata = { robots: { index: false } };

/** The old address of the confirmation page, kept because the email templates
 * in the Supabase panel still open it. It forwards the token, the type and the
 * rest of the query to `/auth/confirm`, so a link already sent keeps working
 * while the templates move. */
export default async function LegacyConfirmPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  redirect(confirmTarget(await searchParams));
}
