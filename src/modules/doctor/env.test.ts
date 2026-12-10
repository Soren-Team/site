import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/** The product renamed its variables with the brand (issue #127). Nothing was
 * published yet, so the old names are gone rather than aliased: a deployment
 * that sets one configuration and a code that reads another fails at the first
 * page, with a message about a missing address that looks like an outage. */
const OLD = ["DOCTOR" + "_API_URL", "DOCTOR" + "_VAPID_PUBLIC_KEY"];
const NEW = ["SOREN_API_URL", "SOREN_VAPID_PUBLIC_KEY"];

function files(at: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(at, { withFileTypes: true })) {
    const path = join(at, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", ".next", "__snapshots__"].includes(entry.name)) continue;
      out.push(...files(path));
    } else if (/\.(ts|tsx)$/.test(entry.name) && !path.endsWith("env.test.ts")) {
      out.push(path);
    }
  }
  return out;
}

const sources = files(join(process.cwd(), "src"));
const docs = [".env.example", "README.md", "AGENTS.md"].map((name) => join(process.cwd(), name));

describe("the API configuration of the site", () => {
  it("reads no variable with the old name", () => {
    const stale = [...sources, ...docs].filter((path) => {
      const text = readFileSync(path, "utf8");
      return OLD.some((name) => text.includes(name));
    });
    expect(stale).toEqual([]);
  });

  it("reads the API address and the push key by the new name", () => {
    const api = readFileSync(join(process.cwd(), "src/modules/doctor/api.ts"), "utf8");
    const management = readFileSync(join(process.cwd(), "src/modules/doctor/management.ts"), "utf8");
    expect(api).toContain(`process.env.${NEW[0]}`);
    expect(management).toContain(`process.env.${NEW[1]}`);
  });

  it("documents both names in the example environment", () => {
    const example = readFileSync(join(process.cwd(), ".env.example"), "utf8");
    for (const name of NEW) expect(example).toContain(`${name}=`);
  });
});
