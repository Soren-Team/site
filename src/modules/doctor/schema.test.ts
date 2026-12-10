import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/** The site talks to two schemas of the Soren database: `soren_read` for the
 * product screens and `soren` for the live updates. The old names worked on the
 * JayV database and are gone from the baseline, so a screen that still used one
 * would fail on dev/QA with a permission error that reads like an outage. */
const OLD_SCHEMAS = ["doctor" + "_read", "doctor"];
const NEW_SCHEMAS = ["soren_read", "soren"];

function sourceFiles(at: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(at, { withFileTypes: true })) {
    const path = join(at, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", ".next", "__snapshots__"].includes(entry.name)) continue;
      out.push(...sourceFiles(path));
    } else if (/\.(ts|tsx)$/.test(entry.name) && !path.endsWith("schema.test.ts")) {
      out.push(path);
    }
  }
  return out;
}

const files = sourceFiles(join(process.cwd(), "src"));

describe("the schemas the site reads", () => {
  it("names no schema that the baseline does not have", () => {
    const stale = files.filter((path) => {
      const text = readFileSync(path, "utf8");
      return new RegExp(`(["'\`])${OLD_SCHEMAS[0]}\\1`).test(text) || /schema:\s*["']doctor["']/.test(text);
    });
    expect(stale).toEqual([]);
  });

  it("reads the product screens through soren_read", () => {
    const read = readFileSync(join(process.cwd(), "src/modules/doctor/read.ts"), "utf8");
    expect(read).toContain(`schema("${NEW_SCHEMAS[0]}")`);
  });

  it("listens to the live updates of soren", () => {
    const live = readFileSync(join(process.cwd(), "src/components/organisms/doctor/LiveRefresh.tsx"), "utf8");
    expect(live).toContain(`schema: "${NEW_SCHEMAS[1]}"`);
  });
});
