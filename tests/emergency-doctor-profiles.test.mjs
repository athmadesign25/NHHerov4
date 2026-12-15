import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
registerHooks({
  resolve(specifier, context, nextResolve) {
    const candidate = specifier.startsWith("@/") ? path.join(root, "src", specifier.slice(2))
      : specifier.startsWith(".") && context.parentURL?.startsWith(pathToFileURL(root).href) && !context.parentURL.includes("/node_modules/")
        ? fileURLToPath(new URL(specifier, context.parentURL)) : null;
    if (candidate) {
      for (const extension of ["", ".ts", ".tsx"]) {
        if (existsSync(candidate + extension)) return nextResolve(pathToFileURL(candidate + extension).href, context);
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (!url.startsWith(pathToFileURL(root).href) || url.includes("/node_modules/")) return nextLoad(url, context);
    if (url.endsWith(".module.css")) return { format: "module", shortCircuit: true,
      source: "export default new Proxy({}, { get: (_, key) => String(key) });" };
    if (url.endsWith(".json")) return { format: "module", shortCircuit: true,
      source: "export default " + readFileSync(fileURLToPath(url), "utf8") + ";" };
    if (/\.tsx?$/.test(url)) return { format: "module", shortCircuit: true,
      source: ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
      }).outputText };
    return nextLoad(url, context);
  },
});

const { getEmergencyDoctorProfile } = await import("../src/app/emergency/doctor-profiles.ts");
const { doctorProfileSlug } = await import("../src/features/search/doctorProfileUrl.ts");
const { defaultDoctorListingUrl } = await import("../src/features/design-preview/doctorJourney.ts");
const { design20Directory } = await import("../src/features/search/design20Directory.ts");
const { getCityId } = await import("../src/lib/searchService.ts");
const locations = JSON.parse(readFileSync(path.join(root, "src/app/emergency/emergency-locations.json"), "utf8"));

test("each emergency card resolves to its own clinician, city and supplied qualifications", () => {
  const paths = new Set();
  for (const location of locations) for (const source of location.doctors) {
    const slug = doctorProfileSlug({ id: String(source.id), name: source.name });
    assert.equal(paths.has(slug), false, `ambiguous profile: ${slug}`);
    paths.add(slug);
    const doctor = getEmergencyDoctorProfile(slug);
    assert.equal(doctor.name, source.name);
    assert.equal(doctor.city, location.city);
    assert.equal(doctor.hospital, source.hospital);
    assert.equal(doctor.degrees, source.qualifications.join(", "));
    assert.equal(design20Directory.some(existing => doctorProfileSlug(existing) === slug), false, slug);
    assert.deepEqual(doctor.availability, {});
    assert.deepEqual(doctor.modes, { hospital: null, video: null });
    assert.equal(doctor.fee, "");
    assert.equal(doctor.experience, "");
  }
});

test("unknown profile URLs remain unclaimed", () => {
  for (const slug of ["", "unknown", "dr-not-in-directory", "__proto__"]) assert.equal(getEmergencyDoctorProfile(slug), null);
});

test("every emergency city supports a populated generic doctor listing with only a location filter", () => {
  for (const location of locations) {
    const url = new URL(defaultDoctorListingUrl(new URLSearchParams({ location: location.city })), "https://nh.local");
    assert.deepEqual([...url.searchParams.keys()].sort(), ["design", "location"]);
    assert.equal(url.searchParams.get("location"), location.city);
    assert(design20Directory.some(doctor => getCityId(doctor.city) === getCityId(location.city)), location.city);
  }
});
