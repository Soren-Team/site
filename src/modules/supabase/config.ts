/** The Supabase project of this environment.
 *
 * There is no fallback project on purpose. A fallback silently points a deploy
 * at someone else's database: the site used to fall back to the JayV project
 * `exvsozyemolrjbjetqww`, so a missing variable read and wrote production data
 * of another product. Without the two variables the site says what is missing
 * instead of guessing.
 *
 * The dev/QA project is `gllbvpxudusuluygmwvp` (see `.env.example`); production
 * does not exist yet and will be a different project. The publishable key only
 * names the project; the secret key never goes here. */

export type SupabaseEnv = { url: string; key: string };

/** What to say when the variables are missing. Short, and tells the next step. */
export const MISSING_SUPABASE =
  "NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are not set. " +
  "Copy .env.example to .env.local and fill both; the Soren dev/QA project is gllbvpxudusuluygmwvp.";

/** The configuration, or null when it is not set, for callers that can render
 * without a database (the build, a page that shows an empty state). */
export function supabaseEnv(): SupabaseEnv | null {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  const key = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "").trim();
  return url && key ? { url, key } : null;
}

/** The configuration, or an error that says what to do. For the paths that
 * cannot work without a database: login, the API, the live refresh. */
export function requireSupabaseEnv(): SupabaseEnv {
  const env = supabaseEnv();
  if (!env) throw new Error(MISSING_SUPABASE);
  return env;
}

/** The address of a Supabase edge function, for the modules that build API
 * URLs. Empty without the configuration, so the caller renders its empty state
 * instead of fetching someone else's project. */
export function functionUrl(name: string): string {
  const env = supabaseEnv();
  return env ? `${env.url}/functions/v1/${name}` : "";
}
