import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync(new URL("../src/features/health-checkups/healthDesigns.ts", import.meta.url), "utf8");
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { HEALTH_DESIGNS, isUnitCatalogueDesign, resolveCartPreview, resolveHealthDesign } = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);

test("the catalogue and toolbar cart are available alongside earlier listing previews", () => {
  assert.deepEqual(HEALTH_DESIGNS.map(design => design.id), ["1", "2", "3", "4", "5", "6", "7", "8", "9", "11", "12", "13", "14", "15"]);
  assert.deepEqual(HEALTH_DESIGNS.filter(design => isUnitCatalogueDesign(design.id)).map(design => design.id), ["13", "14", "15"]);
  for (const design of HEALTH_DESIGNS) assert.equal(resolveHealthDesign(design.id), design.id);
});

test("unspecified, unknown and repeated query values keep the default listing", () => {
  for (const value of [undefined, null, "", "0", "16", "old", " 1 ", ["1"], ["1", "2"]]) {
    assert.equal(resolveHealthDesign(value), "15");
  }
});

test("cart presentation is independent of the listing, including legacy centred-cart links", () => {
  const layout = query => resolveCartPreview(new URLSearchParams(query));
  assert.equal(layout(""), undefined);
  assert.equal(layout("cartPreview=unknown"), undefined);
  assert.equal(resolveHealthDesign("10"), "8");
  assert.equal(layout("design=10"), "centred");
  assert.equal(layout("design=10&cartPreview=drawer"), "drawer");
  for (const { id } of HEALTH_DESIGNS) {
    assert.equal(layout(`design=${id}`), "drawer");
    assert.equal(layout(`design=${id}&cartPreview=centred`), "centred");
  }
});
