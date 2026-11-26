#!/usr/bin/env node
/**
 * Visual regression check for the componentization work.
 *
 *   node scripts/check-visual.mjs baseline     capture the reference set
 *   node scripts/check-visual.mjs check        re-capture and compare
 *   node scripts/check-visual.mjs approve <id> accept a diff, with a reason
 *
 * Captures run against a dev server (VISUAL_BASE, default :3110) through
 * headless Chrome over CDP. No package dependencies — same constraint as
 * check-tokens.mjs.
 *
 * Baselines are PNGs and are NOT committed; regenerate them from the ref you
 * are comparing against. Approvals ARE committed: they are the record of which
 * visual changes someone decided were intended.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ENTRIES, VIEWPORTS, SOFT } from "./visual/manifest.mjs";
import { launchChrome, connect, gotoFrozen, placeElement, shoot, save, diff, BASE }
  from "./visual/harness.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = { baseline: path.join(root, ".visual/baseline"),
              current: path.join(root, ".visual/current"),
              report: path.join(root, ".visual") };
const APPROVALS = path.join(root, "scripts/visual/approved.json");

const c = { dim: s => `\x1b[2m${s}\x1b[0m`, red: s => `\x1b[31m${s}\x1b[0m`,
            green: s => `\x1b[32m${s}\x1b[0m`, yellow: s => `\x1b[33m${s}\x1b[0m`,
            bold: s => `\x1b[1m${s}\x1b[0m` };

const approvals = existsSync(APPROVALS)
  ? JSON.parse(readFileSync(APPROVALS, "utf8")) : {};

/** Every capture the manifest asks for, flattened. */
function* plan() {
  for (const e of ENTRIES)
    for (const vp of VIEWPORTS)
      for (const state of e.states)
        yield { ...e, vp, state, name: `${e.id}__${vp.name}__${state}` };
}

async function captureAll(outDir) {
  await launchChrome();
  const cdp = await connect();
  const got = new Map(); const missing = [];
  for (const job of plan()) {
    // A fresh navigation per capture. Sharing a page between entries lets each
    // one inherit the previous scroll offset and lazy-load state, which is
    // where almost all of this harness's noise came from.
    const deadline = (promise, ms, label) => Promise.race([promise,
      new Promise((_, rej) => setTimeout(() => rej(new Error(`${label} timed out`)), ms))]);
    let box;
    try {
      await deadline(gotoFrozen(cdp, job.path, job.vp, job.settle ?? 5000), 60000, "navigate");
      box = await deadline(placeElement(cdp, job.selector, job.state), 45000, "place");
    } catch (e) {
      missing.push({ ...job, why: e.message });
      process.stdout.write(c.red("x"));
      continue;
    }
    if (!box) { missing.push(job); process.stdout.write(c.dim("·")); continue; }
    const buf = await shoot(cdp, box, { state: job.state, pad: job.pad ?? 8 });
    save(outDir, job.name, buf);
    got.set(job.name, buf.toString("base64"));
    process.stdout.write(".");
  }
  process.stdout.write("\n");
  cdp.close();
  return { got, missing };
}

const cmd = process.argv[2] || "check";

if (cmd === "baseline") {
  console.log(c.bold(`\nCapturing baseline from ${BASE}`));
  console.log(c.dim(`${ENTRIES.length} entries · ${[...plan()].length} captures\n`));
  const { got, missing } = await captureAll(DIR.baseline);
  console.log(`\n${c.green("✓")} ${got.size} captured → ${c.dim(".visual/baseline")}`);
  if (missing.length) {
    console.log(c.yellow(`! ${missing.length} selector(s) not found:`));
    for (const m of missing) console.log(c.dim(`    ${m.name}  ${m.selector}`));
    console.log(c.dim("  Fix the selector, or add the id to SOFT in manifest.mjs."));
  }
  console.log(c.dim("\nBaselines are gitignored. Re-run this on the ref you compare against.\n"));

} else if (cmd === "check") {
  if (!existsSync(DIR.baseline) || !readdirSync(DIR.baseline).length) {
    console.error(c.red("No baseline. Run: node scripts/check-visual.mjs baseline"));
    process.exit(2);
  }
  console.log(c.bold(`\nChecking against baseline`));
  const { got, missing } = await captureAll(DIR.current);
  const cdp = await connect();

  const fail = [], ok = [], accepted = [], gone = [];
  for (const [name, b64] of got) {
    const basePath = path.join(DIR.baseline, `${name}.png`);
    if (!existsSync(basePath)) { continue; }
    const baseB64 = readFileSync(basePath).toString("base64");
    const d = await diff(cdp, baseB64, b64);
    const entry = { name, ...d, guards: ENTRIES.find(e => name.startsWith(e.id + "__"))?.guards ?? [] };
    if (d.sizeChanged || d.changed > 0) {
      if (approvals[name]) accepted.push({ ...entry, reason: approvals[name].reason });
      else fail.push(entry);
    } else ok.push(entry);
  }
  for (const m of missing) if (!SOFT.has(m.id)) gone.push(m.name);
  cdp.close();

  console.log(`\n  ${c.green(`${ok.length} unchanged`)}`);
  if (accepted.length) {
    console.log(`  ${c.dim(`${accepted.length} approved`)}`);
    for (const a of accepted) console.log(c.dim(`    ${a.name} — ${a.reason}`));
  }
  if (gone.length) {
    console.log(`  ${c.red(`${gone.length} disappeared`)}  ${c.dim("(selector no longer matches — a rename or a removed element)")}`);
    for (const g of gone) console.log(c.red(`    ${g}`));
  }
  if (fail.length) {
    console.log(`  ${c.red(`${fail.length} changed`)}\n`);
    for (const f of fail) {
      const where = f.sizeChanged
        ? `size ${f.a.join("×")} → ${f.b.join("×")}`
        : `${f.pct}% of pixels, region ${f.box.join(",")}`;
      console.log(`    ${c.red("✗")} ${c.bold(f.name)}`);
      console.log(c.dim(`      ${where}`));
      console.log(c.dim(`      guards ${f.guards.join(", ")} · .visual/baseline/${f.name}.png vs .visual/current/${f.name}.png`));
    }
    writeFileSync(path.join(DIR.report, "report.json"),
      JSON.stringify({ at: new Date().toISOString(), fail, gone, accepted }, null, 2));
    console.log(c.dim(`\n  Report: .visual/report.json`));
    console.log(c.dim(`  Intended? node scripts/check-visual.mjs approve <name> "why"\n`));
    process.exit(1);
  }
  if (gone.length) process.exit(1);
  console.log(c.green("\n  No visual drift.\n"));

} else if (cmd === "approve") {
  const name = process.argv[3], reason = process.argv[4];
  if (!name || !reason) {
    console.error('Usage: node scripts/check-visual.mjs approve <capture-name> "why it changed"');
    process.exit(2);
  }
  approvals[name] = { reason, at: new Date().toISOString() };
  mkdirSync(path.dirname(APPROVALS), { recursive: true });
  writeFileSync(APPROVALS, JSON.stringify(approvals, null, 2) + "\n");
  // Promote the new capture so later runs compare against the accepted look.
  const cur = path.join(DIR.current, `${name}.png`);
  if (existsSync(cur)) writeFileSync(path.join(DIR.baseline, `${name}.png`), readFileSync(cur));
  console.log(c.green(`✓ approved ${name}`));
  console.log(c.dim(`  ${reason}`));
  console.log(c.dim(`  Baseline updated. Commit scripts/visual/approved.json.`));

} else if (cmd === "selftest") {
  // Measure the harness's own noise floor before trusting any result.
  // Two captures of an unchanged tree should be identical; whatever moves is
  // non-determinism we have not pinned, not drift.
  console.log(c.bold("\nSelf-test: capturing twice against an unchanged tree\n"));
  const a = await captureAll(path.join(root, ".visual/selftest-a"));
  const b = await captureAll(path.join(root, ".visual/selftest-b"));
  const cdp = await connect();
  const noisy = [];
  for (const [name, bufB] of b.got) {
    const bufA = a.got.get(name); if (!bufA) continue;
    const d = await diff(cdp, bufA, bufB);
    if (d.sizeChanged || d.changed > 0) noisy.push({ name, ...d });
  }
  cdp.close();
  const total = b.got.size;
  if (!noisy.length) {
    console.log(c.green(`\n  Noise floor clean — ${total}/${total} captures stable.\n`));
  } else {
    console.log(c.yellow(`\n  ${noisy.length} of ${total} captures are non-deterministic:\n`));
    for (const n of noisy.sort((x, y) => (y.pct ?? 0) - (x.pct ?? 0)))
      console.log(`    ${c.yellow("~")} ${n.name}  ${c.dim(n.sizeChanged ? "size varies" : n.pct + "% varies")}`);
    console.log(c.dim("\n  Pin these, or mark them UNSTABLE in manifest.mjs so they are"));
    console.log(c.dim("  captured for eyeballing but never fail the check.\n"));
  }

} else {
  console.error(`Unknown command "${cmd}" — use baseline, check, approve or selftest`);
  process.exit(2);
}
