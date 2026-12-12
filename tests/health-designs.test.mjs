import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync(new URL("../src/features/health-checkups/healthDesigns.ts", import.meta.url), "utf8");
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { HEALTH_DESIGNS, resolveHealthDesign } = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);

test("the catalogue and toolbar cart are available alongside earlier listing previews", () => {
  assert.deepEqual(HEALTH_DESIGNS.map(design => design.id), ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);
  for (const design of HEALTH_DESIGNS) assert.equal(resolveHealthDesign(design.id), design.id);
});

test("unspecified, unknown and repeated query values keep the default listing", () => {
  for (const value of [undefined, null, "", "0", "11", "old", " 1 ", ["1"], ["1", "2"]]) {
    assert.equal(resolveHealthDesign(value), "8");
  }
});
