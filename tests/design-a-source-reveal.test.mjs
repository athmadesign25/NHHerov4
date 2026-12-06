import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import ts from "typescript";

const sourceUrl = new URL("../src/features/booking/designA/sourceReveal.ts", import.meta.url);
registerHooks({
  load(url, context, nextLoad) {
    if (url === sourceUrl.href) return { format: "module", shortCircuit: true,
      source: ts.transpileModule(readFileSync(sourceUrl, "utf8"), {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      }).outputText };
    return nextLoad(url, context);
  },
});
const { visibleBookingSource } = await import(sourceUrl.href);
const viewport = { left: 0, top: 120, right: 1440, bottom: 900 };

test("the morph uses the source at its current viewport position", () => {
  assert.deepEqual(visibleBookingSource({ left: 80, top: 200, right: 400, bottom: 720 }, viewport),
    { left: 80, top: 200, width: 320, height: 520 });
});

test("a partially visible card morphs from the area below the toolbar and above the fold", () => {
  assert.deepEqual(visibleBookingSource({ left: 80, top: -140, right: 400, bottom: 380 }, viewport),
    { left: 80, top: 120, width: 320, height: 260 });
  assert.deepEqual(visibleBookingSource({ left: 80, top: 850, right: 400, bottom: 1250 }, viewport),
    { left: 80, top: 850, width: 320, height: 50 });
});

test("an offscreen source lets the dialog enter in place", () => {
  assert.equal(visibleBookingSource({ left: 80, top: 950, right: 400, bottom: 1450 }, viewport), null);
});
