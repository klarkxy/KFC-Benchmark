#!/usr/bin/env node
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const errors = [];

function walkFiles(dir, predicate) {
  const out = [];
  if (!statSync(dir, { throwIfNoEntry: false })?.isDirectory()) return out;
  const walk = (cur) => {
    for (const entry of readdirSync(cur, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name === "dist" || entry.name.startsWith(".")) continue;
      const full = join(cur, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (predicate(full, entry.name)) out.push(full);
    }
  };
  walk(dir);
  return out;
}

function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:\\])\/\/.*$/gm, "$1");
}

for (const dir of ["packages/core/src", "packages/scen/src"]) {
  for (const file of walkFiles(join(ROOT, dir), (_, name) => name.endsWith(".ts"))) {
    const code = stripComments(readFileSync(file, "utf8"));
    for (const pattern of [/\bMath\.random\s*\(/, /\bDate\.now\s*\(/]) {
      if (pattern.test(code)) {
        errors.push(`[determinism] ${relative(ROOT, file)} matches forbidden ${pattern}`);
      }
    }
  }
}

for (const dir of ["packages/contracts/src", "packages/core/src", "packages/game/src", "site/src"]) {
  for (const file of walkFiles(join(ROOT, dir), (_, name) => /\.(ts|tsx|mts)$/.test(name))) {
    const code = stripComments(readFileSync(file, "utf8"));
    if (/(?:from|import)\s+["']node:/.test(code)) {
      errors.push(`[browser-boundary] ${relative(ROOT, file)} imports a node:* module`);
    }
  }
}

const submissionFiles = walkFiles(join(ROOT, "submissions"), (_, name) => name === "submission.ts");
for (const file of submissionFiles) {
  const code = stripComments(readFileSync(file, "utf8"));
  const rel = relative(ROOT, file);

  for (const line of code.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (/^import\s+/.test(trimmed) && !/^import\s+type\b/.test(trimmed)) {
      errors.push(`[submission] ${rel}: runtime import forbidden: ${trimmed}`);
    }
  }

  const forbidden = [
    /\bMath\.random\s*\(/,
    /\bDate\.now\s*\(/,
    /\bperformance\.now\s*\(/,
    /\bsetTimeout\s*\(/,
    /\bsetInterval\s*\(/,
    /\bfetch\s*\(/,
    /\bWebSocket\b/,
    /\bXMLHttpRequest\b/,
    /\basync\s+decide\s*\(/,
    /\bdecide\s*:\s*async\b/,
  ];
  for (const pattern of forbidden) {
    if (pattern.test(code)) {
      errors.push(`[submission] ${rel}: matches forbidden ${pattern}`);
    }
  }
}

if (errors.length > 0) {
  console.error("Invariant check failed:\n" + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}
console.log(`Invariant check passed (${submissionFiles.length} submission(s) scanned).`);
