import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/** The site service on Railway is described in two places that must agree: the
 * Infrastructure as Code file, which the CLI applies, and the operations page,
 * which the member follows. A health check path that names a route that moved,
 * or a variable the code no longer reads, fails here instead of at the first
 * deploy. Nothing in this test talks to Railway. */
const root = process.cwd();
const iac = readFileSync(join(root, ".railway/railway.ts"), "utf8");
const doc = readFileSync(join(root, "docs/operations/railway-site.md"), "utf8");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
  engines?: { node?: string };
  scripts: Record<string, string>;
};

function sourceFiles(at: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(at, { withFileTypes: true })) {
    const path = join(at, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", ".next", "__snapshots__"].includes(entry.name)) continue;
      out.push(...sourceFiles(path));
    } else if (/\.(ts|tsx)$/.test(entry.name) && !path.endsWith("railway.test.ts")) {
      out.push(path);
    }
  }
  return out;
}

/** Names the code reads: `process.env.X`, plus the git providers, which are read
 * through a variable index, so they appear as strings. */
function readNames(): Set<string> {
  const names = new Set<string>();
  for (const path of sourceFiles(join(root, "src"))) {
    const text = readFileSync(path, "utf8");
    for (const match of text.matchAll(/process\.env\.([A-Z0-9_]+)/g)) names.add(match[1]);
    for (const match of text.matchAll(/"(GIT_[A-Z0-9_]+)"/g)) names.add(match[1]);
  }
  return names;
}

/** NextAuth reads `AUTH_URL` itself; `PORT` and `NODE_ENV` come from Railway. */
const PLATFORM = new Set(["AUTH_URL", "PORT", "NODE_ENV"]);

function documented(): Set<string> {
  const names = new Set<string>();
  for (const match of doc.matchAll(/`([A-Z][A-Z0-9_]{2,})`/g)) names.add(match[1]);
  return names;
}

describe("the Railway service of the site", () => {
  it("points the health check at a route that exists", () => {
    const path = /healthcheck:\s*"([^"]+)"/.exec(iac)?.[1];
    expect(path).toBe("/api/health");
    expect(existsSync(join(root, "src/app", path!.slice(1), "route.ts"))).toBe(true);
  });

  it("builds and starts with the scripts of the repository", () => {
    expect(iac).toContain('build: "npm ci && npm run build"');
    expect(iac).toContain('start: "npm start"');
    // `next start` reads PORT, which is what Railway provides.
    expect(pkg.scripts.build).toBe("next build");
    expect(pkg.scripts.start).toBe("next start");
  });

  it("pins Node 22 in both places a builder reads", () => {
    expect(readFileSync(join(root, ".nvmrc"), "utf8").trim()).toBe("22");
    expect(pkg.engines?.node).toContain("22");
  });

  it("documents every variable the code reads, and invents none", () => {
    const names = readNames();
    const doc = documented();
    expect([...names].filter((name) => !doc.has(name))).toEqual([]);
    expect([...doc].filter((name) => !names.has(name) && !PLATFORM.has(name))).toEqual([]);
  });

  it("says which variables are read at build time", () => {
    const build = doc.slice(doc.indexOf("| Name |"), doc.indexOf("Railway also sets"));
    for (const name of ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]) {
      const row = build.split("\n").find((line) => line.includes(name));
      expect(row).toContain("| build |");
    }
  });
});
