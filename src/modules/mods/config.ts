import { functionUrl } from "@/modules/supabase/config";

/** The `mods` edge function. Built when it is used, not when the module loads,
 * so a build without the Supabase variables still compiles and the page shows
 * its empty state. */
export function modsApi(): string {
  return functionUrl("mods");
}
