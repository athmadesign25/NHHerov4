import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { register } from "node:module";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
register("./emergency-profile-loader.mjs", import.meta.url);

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
