#!/usr/bin/env node
// Everything in this repo is written in English, except the translation files
// under src/modules/i18n (pt-BR and en). This script enforces that for new
// work: by default it only looks at lines a change adds, so the Portuguese
// that already exists can be paid down in its own pull requests, file by file.
//
//   node scripts/check-english.mjs                 # lines added since BASE_REF (default origin/main)
//   node scripts/check-english.mjs --all           # the whole tree, for the final sweep
//   node scripts/check-english.mjs --all --quiet   # counts only
//
// A line can opt out with the marker `english-ok` in a comment.

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const CODE = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs|css|json|ya?ml|sql)$/;
const PROSE = /\.(md|mdx|txt)$/;
const SKIP = [
  /^node_modules\//,
  /^\.next\//,
  /^package-lock\.json$/,
  /^src\/modules\/i18n\/messages\//, // the translations themselves
  /^scripts\/check-english\.mjs$/, // this file's data IS Portuguese: the word list
  /^public\//, // images and generated assets
];

/** Portuguese function words that do not appear in English text: one of them
 * is enough to tell the line is not English. */
const STRONG = new Set([
  "que", "para", "não", "nao", "com", "uma", "dos", "das", "pelo", "pela",
  "pelos", "pelas", "quando", "sempre", "nunca", "então", "entao", "também",
  "tambem", "porque", "são", "sao", "está", "estao", "estão", "foram", "mais",
  "sem", "até", "ate", "só", "todo", "toda", "todos", "todas", "outro",
  "outra", "outros", "outras", "onde", "quem", "qual", "quais", "seu", "sua",
  "seus", "suas", "isso", "isto", "este", "esta", "estes", "estas", "esse",
  "essa", "esses", "essas", "agora", "ainda", "depois", "antes", "sobre",
  "pode", "podem", "deve", "devem", "precisa", "precisam", "tem", "têm",
  "você", "voce", "vocês", "voces", "nós", "eles", "elas", "ficam", "fica",
  "fazer", "será", "sera", "vão", "vao",
]);

/** Words that also exist in English, or are too short to decide alone: three
 * of these together are Portuguese. */
const WEAK = new Set([
  "como", "cada", "aqui", "hoje", "nada", "tudo", "bem", "mal", "usa", "usam",
  "vai", "ser", "nos", "por", "de", "do", "da", "em", "no", "na", "um", "uma",
  "as", "os", "se", "ao", "à", "é", "e", "o", "a",
]);

const ACCENT = /[ãõçáéíóúâêôàÃÕÇÁÉÍÓÚÂÊÔÀ]/;

/** Pull the text a person reads or comments: comments and string literals.
 * Keys and identifiers are English already, so they are ignored on purpose. */
function textOf(line) {
  const out = [];
  for (const m of line.matchAll(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g)) out.push(m[0]);
  const comment = /(^|[^:])\/\/(.*)$/.exec(line);
  if (comment) out.push(comment[2]);
  const block = /^\s*\*(.*)$/.exec(line) ?? /\/\*(.*?)(\*\/|$)/.exec(line);
  if (block) out.push(block[1]);
  return out.join(" ");
}

/** Portuguese in a line of comment or text? One accent is enough; without an
 * accent, ask for two of the distinctive words. */
export function looksPortuguese(line) {
  if (line.includes("english-ok")) return false;
  const text = textOf(line);
  if (!text.trim()) return false;
  if (ACCENT.test(text)) return true;
  // A link is not prose: strip it so its host does not count as words.
  const words = text.replace(/https?:\/\/\S+/g, " ").toLowerCase().match(/[a-zà-ÿ]+/g) ?? [];
  const strong = words.some((word) => STRONG.has(word));
  const weak = new Set(words.filter((word) => WEAK.has(word))).size;
  return strong || weak >= 3;
}

function checkable(path) {
  return (CODE.test(path) || PROSE.test(path)) && !SKIP.some((skip) => skip.test(path));
}

/** Added lines of a unified diff, as { path, line, text }. */
function addedLines(diff) {
  const result = [];
  let path = null;
  let next = 0;
  for (const raw of diff.split("\n")) {
    if (raw.startsWith("+++ ")) {
      const name = raw.slice(4).trim();
      path = name === "/dev/null" ? null : name.replace(/^b\//, "");
      continue;
    }
    const hunk = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(raw);
    if (hunk) {
      next = Number(hunk[1]);
      continue;
    }
    if (path === null) continue;
    if (raw.startsWith("+")) {
      result.push({ path, line: next, text: raw.slice(1) });
      next += 1;
    } else if (raw.startsWith(" ")) {
      next += 1;
    }
  }
  return result;
}

function baseRef() {
  return process.env.BASE_REF || "origin/main";
}

function diffLines(ref) {
  const diff = execFileSync("git", ["diff", "--unified=0", `${ref}...HEAD`], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  return addedLines(diff);
}

function allLines() {
  const files = execFileSync("git", ["ls-files"], { encoding: "utf8" }).split("\n").filter(Boolean);
  const result = [];
  for (const path of files) {
    if (!checkable(path)) continue;
    const lines = readFileSync(path, "utf8").split("\n");
    lines.forEach((text, at) => result.push({ path, line: at + 1, text }));
  }
  return result;
}

function main() {
const args = process.argv.slice(2);
const all = args.includes("--all");
const quiet = args.includes("--quiet");

let lines;
if (all) {
  lines = allLines();
} else {
  try {
    lines = diffLines(baseRef());
  } catch {
    console.error(`check-english: cannot read the diff against ${baseRef()}; use --all to scan the tree.`);
    process.exit(2);
  }
}

const offending = lines.filter((entry) => checkable(entry.path) && looksPortuguese(entry.text));

if (quiet) {
  console.log(offending.length);
  process.exit(offending.length === 0 ? 0 : 1);
}

if (offending.length === 0) {
  console.log("check-english: ok, no Portuguese outside the translation files.");
  process.exit(0);
}

const files = new Set(offending.map((entry) => entry.path));
console.error(`check-english: ${offending.length} line(s) in ${files.size} file(s) are not English.`);
console.error("Write comments, test names and documentation in English, or add `english-ok` to the line.\n");
for (const entry of offending.slice(0, 40)) {
  console.error(`  ${entry.path}:${entry.line}: ${entry.text.trim().slice(0, 100)}`);
}
if (offending.length > 40) console.error(`  ... and ${offending.length - 40} more`);
process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
