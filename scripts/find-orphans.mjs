#!/usr/bin/env node
/**
 * Read-only orphan report: modules and stylesheets nothing reaches.
 *
 * Resolves imports through the TypeScript compiler rather than grepping for
 * basenames, so an alias, a re-export or a relative path all count as a
 * reference and a same-named file elsewhere does not. Same approach as
 * check-booking-health-boundaries.mjs, same zero-dependency constraint.
 *
 * Reachability starts from Next.js's own entry points -- a page is never
 * imported by anything, so a plain "who imports this" pass would call the
 * whole app dead.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rel = f => path.relative(root, f).split(path.sep).join("/");

const cfg = ts.readConfigFile(path.join(root, "tsconfig.json"), ts.sys.readFile);
const { options } = ts.parseJsonConfigFileContent(cfg.config, ts.sys, root);

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = path.join(dir, e);
    if (statSync(p).isDirectory()) { if (e !== "node_modules") walk(p, out); }
    else if (/\.(tsx?|css)$/.test(e)) out.push(p);
  }
  return out;
}
const all = walk(path.join(root, "src"));

/** Next.js reaches these without anything importing them. */
const ENTRY = /^src\/app\/.*\/(page|layout|template|loading|error|not-found|global-error|route|default|sitemap|robots|opengraph-image|icon|apple-icon)\.(tsx?|ts)$/;
const isEntry = f =>
  ENTRY.test(rel(f)) ||
  /^src\/app\/(layout|page|not-found|global-error|error|template)\.tsx?$/.test(rel(f)) ||
  rel(f) === "src/app/globals.css" ||
  rel(f).startsWith("src/stories/");          // Storybook; excluded from tsconfig

const edges = new Map();   // file -> Set(files it imports)
function imports(file) {
  if (edges.has(file)) return edges.get(file);
  const set = new Set();
  edges.set(file, set);
  if (file.endsWith(".css")) {               // CSS Modules: follow `composes: ... from "x"`
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/composes:[^;]*?from\s+["']([^"']+)["']/g)) {
      const t = resolve(file, m[1]);
      if (t) set.add(t);
    }
    return set;
  }
  const sf = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const visit = n => {
    let spec;
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) spec = n.moduleSpecifier;
    else if (ts.isCallExpression(n) &&
             (n.expression.kind === ts.SyntaxKind.ImportKeyword ||
              (ts.isIdentifier(n.expression) && n.expression.text === "require"))) spec = n.arguments[0];
    else if (ts.isImportTypeNode(n) && ts.isLiteralTypeNode(n.argument)) spec = n.argument.literal;
    if (spec && ts.isStringLiteralLike(spec)) {
      const t = resolve(file, spec.text);
      if (t) set.add(t);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return set;
}

function resolve(from, spec) {
  // Resolve stylesheets by hand. TypeScript answers a .css specifier through
  // the ambient `*.css` declaration in next-env.d.ts, so asking it returns a
  // .d.ts rather than the stylesheet -- which made every CSS module look
  // unreferenced on the first run of this script.
  if (!/\.css$/.test(spec)) {
    const r = ts.resolveModuleName(spec, from, options, ts.sys).resolvedModule;
    if (r && !r.resolvedFileName.includes("node_modules")) return path.resolve(r.resolvedFileName);
  }
  let p = null;
  if (spec.startsWith("@/")) p = path.resolve(root, "src", spec.slice(2));
  else if (spec.startsWith(".")) p = path.resolve(path.dirname(from), spec);
  if (!p) return null;
  for (const c of [p, p + ".ts", p + ".tsx", p + "/index.ts", p + "/index.tsx"]) {
    try { if (statSync(c).isFile()) return path.resolve(c); } catch {}
  }
  return null;
}

const reached = new Set();
const queue = all.filter(isEntry);
while (queue.length) {
  const f = queue.pop();
  if (reached.has(f)) continue;
  reached.add(f);
  for (const t of imports(f)) if (!reached.has(t)) queue.push(t);
}

const orphans = all.filter(f => !reached.has(f) && !isEntry(f));
const byKind = { tsx: [], ts: [], css: [] };
for (const o of orphans) {
  const k = o.endsWith(".css") ? "css" : o.endsWith(".tsx") ? "tsx" : "ts";
  byKind[k].push(o);
}
const lines = f => readFileSync(f, "utf8").split("\n").length;

console.log(`reachable from Next entry points : ${reached.size}`);
console.log(`unreachable                      : ${orphans.length}\n`);
let total = 0;
for (const [k, list] of Object.entries(byKind)) {
  if (!list.length) continue;
  const n = list.reduce((a, f) => a + lines(f), 0);
  total += n;
  console.log(`${k}  ${list.length} files, ${n} lines`);
  for (const f of list.sort()) console.log(`   ${lines(f).toString().padStart(5)}  ${rel(f)}`);
  console.log("");
}
console.log(`total: ${orphans.length} files, ${total} lines`);
