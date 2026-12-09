import { afterEach, describe, expect, it } from "vitest";
import { functionUrl, MISSING_SUPABASE, requireSupabaseEnv, supabaseEnv } from "./config";

/** The site must never fall back to a fixed project: the fallback used to be
 * the JayV one, which means a missing variable read another product's data. */
const saved = { url: process.env.NEXT_PUBLIC_SUPABASE_URL, key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY };

function set(url?: string, key?: string) {
  if (url === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  else process.env.NEXT_PUBLIC_SUPABASE_URL = url;
  if (key === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  else process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = key;
}

afterEach(() => {
  set(saved.url, saved.key);
});

describe("the Supabase configuration", () => {
  it("invents no project when the variable is missing", () => {
    set(undefined, undefined);
    expect(supabaseEnv()).toBeNull();
    expect(requireSupabaseEnv).toThrow(MISSING_SUPABASE);
    expect(functionUrl("mods")).toBe("");
  });

  it("does not accept half a configuration", () => {
    set("https://gllbvpxudusuluygmwvp.supabase.co", undefined);
    expect(supabaseEnv()).toBeNull();
    set(undefined, "sb_publishable_x");
    expect(supabaseEnv()).toBeNull();
  });

  it("reads both variables and drops the trailing slash", () => {
    set("https://gllbvpxudusuluygmwvp.supabase.co/", " sb_publishable_x ");
    expect(supabaseEnv()).toEqual({ url: "https://gllbvpxudusuluygmwvp.supabase.co", key: "sb_publishable_x" });
    expect(functionUrl("mods")).toBe("https://gllbvpxudusuluygmwvp.supabase.co/functions/v1/mods");
  });

  it("the message says what to do and which project is dev/QA", () => {
    set(undefined, undefined);
    expect(MISSING_SUPABASE).toContain(".env.local");
    expect(MISSING_SUPABASE).toContain("gllbvpxudusuluygmwvp");
    expect(MISSING_SUPABASE).not.toContain("exvsozyemolrjbjetqww");
  });
});
