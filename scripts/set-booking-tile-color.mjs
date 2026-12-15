import { readFileSync, writeFileSync } from "node:fs";

const [color, ...extra] = process.argv.slice(2);
if (!/^#[\da-f]{6}$/i.test(color ?? "") || extra.length) {
  console.error('Usage: npm run booking:tile-color -- "#E2E8F0"');
  process.exit(1);
}

const file = new URL("../src/app/globals.css", import.meta.url);
const css = readFileSync(file, "utf8");
const declaration = /^(  --color-booking-row-icon-bg: )[^;\n]+;/gm;
if ([...css.matchAll(declaration)].length !== 1) {
  throw new Error("Expected one booking row icon color declaration in globals.css.");
}

const value = color.toUpperCase();
const updated = css.replace(declaration, (_, prefix) => prefix + value + ";");
if (updated !== css) writeFileSync(file, updated);
console.log(`Booking row icon tiles use ${value}.`);
