import { functionUrl } from "@/modules/supabase/config";

/** The `releases` edge function, built when it is used. */
export function releasesApi(): string {
  return functionUrl("releases");
}
