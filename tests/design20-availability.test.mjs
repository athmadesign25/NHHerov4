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
      : specifier.startsWith(".") && context.parentURL?.startsWith(pathToFileURL(root).href)
        ? fileURLToPath(new URL(specifier, context.parentURL)) : null;
    if (candidate && existsSync(candidate + ".ts")) return nextResolve(pathToFileURL(candidate + ".ts").href, context);
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.startsWith(pathToFileURL(root).href) && url.endsWith(".ts") && !url.includes("/node_modules/")) {
      return { format: "module", shortCircuit: true, source: ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      }).outputText };
    }
    return nextLoad(url, context);
  },
});

const { getDesign20Availability } = await import("../src/features/search/design20Availability.ts");
const { design20Directory } = await import("../src/features/search/design20Directory.ts");
const { doctorHospitals } = await import("../src/features/search/doctorListing.ts");
const { getDesign3BookingSlots, isDesign3BookingSlotAvailable } = await import("../src/features/booking/design3Availability.ts");
const { indiaDate, indiaClock } = await import("../src/features/booking/appointmentTime.ts");
const now = new Date("2026-10-20T02:30:00Z");
const doctor = design20Directory.find(doctor => doctor.id === "dr-1");
const resolve = (value = doctor, mode = "hospital", date = "", filter = "any", instant = now) =>
  getDesign20Availability(value, mode, date, filter, instant);

test("both advertised modes correspond to bookable slots for the displayed practice", () => {
  for (const hospital of doctorHospitals(doctor)) {
    for (const mode of ["hospital", "video"]) {
      const slot = resolve({ ...doctor, hospital }, mode, "2026-10-23");
      assert.ok(slot, `${mode} at ${hospital}`);
      assert.equal(indiaDate(slot), "2026-10-23");
      assert.equal(isDesign3BookingSlotAvailable(doctor.id, indiaDate(slot), indiaClock(slot), mode, hospital, now, 21, "d20"), true);
      assert.equal(indiaClock(slot), getDesign3BookingSlots(doctor.id, "2026-10-23", mode, hospital, now, 21, "d20").find(slot => slot.available).time);
    }
  }
});

test("alternate-mode availability follows the chosen date instead of stale listing text", () => {
  const stale = { ...doctor, availability: { hospital: "2026-10-20, 10:30 AM", video: "2026-10-21, 04:00 PM" } };
  assert.equal(indiaDate(resolve(stale, "video", "2026-10-25")), "2026-10-25");
  assert.equal(indiaDate(resolve(stale, "hospital", "2026-10-25")), "2026-10-25");
});

test("today and tomorrow filters apply independently to both modes", () => {
  for (const mode of ["hospital", "video"]) {
    assert.equal(indiaDate(resolve(doctor, mode, "", "today")), indiaDate(now));
    assert.equal(indiaDate(resolve(doctor, mode, "", "tomorrow")), indiaDate(now, 1));
  }
  // A chosen calendar date supersedes the quick-date filter, as in listing.
  assert.equal(indiaDate(resolve(doctor, "video", "2026-10-25", "today")), "2026-10-25");
});

test("past, malformed and out-of-window dates cannot advertise a slot", () => {
  for (const date of ["2026-10-19", "2026-10-32", "2026-10-2", "2026-11-10"]) {
    assert.equal(resolve(doctor, "hospital", date), null, date);
    assert.equal(resolve(doctor, "video", date), null, date);
  }
  assert.equal(indiaDate(resolve(doctor, "hospital", "2026-11-09")), "2026-11-09");
});

test("unsupported and unknown modes never borrow the preview doctor's schedule", () => {
  for (const mode of ["hospital", "video"]) {
    for (const supported of [false, null]) {
      assert.equal(resolve({ ...doctor, modes: { ...doctor.modes, [mode]: supported } }, mode), null);
    }
  }
  assert.equal(resolve({ ...doctor, hospital: "An unrelated hospital", hospitals: ["An unrelated hospital"] }), null);
});

test("unknown IDs retain only supplied future availability and never receive generated slots", () => {
  const live = { ...doctor, id: "live-only", availability: { hospital: "2026-10-23, 10:30 AM", video: "2026-10-24, 04:00 PM" } };
  assert.equal(resolve(live, "hospital")?.toISOString(), "2026-10-23T05:00:00.000Z");
  assert.equal(resolve(live, "video")?.toISOString(), "2026-10-24T10:30:00.000Z");
  assert.equal(resolve(live, "video", "2026-10-23"), null);
  assert.equal(resolve(live, "hospital", "", "today"), null);
  assert.equal(resolve({ ...live, availability: {} }), null);
  assert.equal(resolve({ ...live, availability: { hospital: "2026-10-19, 10:30 AM" } }), null);
});

test("next-seven-days filters exclude an advertised eighth-day appointment", () => {
  const live = { ...doctor, id: "live-only", availability: { hospital: "2026-10-27, 10:30 AM" } };
  assert.equal(resolve(live, "hospital", "", "week"), null);
  assert.ok(resolve(live, "hospital"));
});

test("resolution leaves the card's fee, selected practice and source data unchanged", () => {
  const before = structuredClone(doctor);
  resolve(doctor, "hospital", "2026-10-25");
  resolve(doctor, "video", "2026-10-25");
  assert.deepEqual(doctor, before);
});

test("secondary hospitals advertise their own sessions and hand off the same next slot to booking", () => {
  const date = indiaDate(now, 1);
  for (const id of ["dr-ashley", "dr-3"]) {
    const source = design20Directory.find(entry => entry.id === id);
    const hospitals = doctorHospitals(source);
    assert.ok(hospitals.length > 1, `${id} has multiple demo practices`);
    for (const mode of ["hospital", "video"].filter(mode => source.modes[mode] === true)) {
      const advertised = hospitals.map(hospital => {
        const selected = { ...source, hospital, hospitals: [...hospitals].reverse() };
        const slot = resolve(selected, mode, date);
        assert.ok(slot, `${id}, ${hospital}, ${mode}`);
        const first = getDesign3BookingSlots(id, date, mode, hospital, now, 21, "d20").find(slot => slot.available);
        assert.equal(indiaClock(slot), first.time);
        assert.equal(isDesign3BookingSlotAvailable(id, date, first.time, mode, hospital, now, 21, "d20"), true);
        return slot.getTime();
      });
      assert.equal(new Set(advertised).size, hospitals.length, `${id}: ${mode} varies by practice`);
      const primarySlots = getDesign3BookingSlots(id, date, mode, hospitals[0], now, 21, "d20");
      assert.ok(primarySlots.some(slot => slot.available && slot.period === "morning"), "Primary session keeps its morning slots");
      if (source.isExecutive && mode === "hospital") {
        assert.ok(primarySlots.some(slot => slot.available && slot.isExecutive), "Primary session keeps its executive slots");
      }
    }
  }
});

test("hospital-specific sessions retain closed dates and never advertise an elapsed slot", () => {
  const source = design20Directory.find(entry => entry.id === "dr-3");
  const afterSessions = new Date("2026-10-20T16:00:00Z");
  for (const hospital of doctorHospitals(source)) {
    const selected = { ...source, hospital };
    assert.equal(resolve(selected, "hospital", indiaDate(now, 3)), null, "Closed date stays unavailable for each practice");
    assert.equal(resolve(selected, "hospital", "", "today", afterSessions), null);
    const slot = resolve(selected, "hospital", "", "any", afterSessions);
    assert.ok(slot && slot > afterSessions);
    assert.equal(isDesign3BookingSlotAvailable(source.id, indiaDate(slot), indiaClock(slot), "hospital", hospital, afterSessions, 21, "d20"), true);
  }
});

test("supplied per-practice availability is used for live doctors without borrowing another hospital's slot", () => {
  const locations = [
    { hospital: "Practice A", city: "Bangalore", fee: "₹1,000", availability: { hospital: "2026-10-23, 10:30 AM", video: "2026-10-23, 11:30 AM" } },
    { hospital: "Practice B", city: "Bangalore", fee: "₹1,200", availability: { hospital: "2026-10-24, 03:15 PM" } },
  ];
  const live = { ...doctor, id: "live-practice-specific", hospital: "Practice A", hospitals: locations.map(location => location.hospital), practiceLocations: locations, availability: locations[0].availability };
  const before = structuredClone(live);
  assert.equal(resolve(live)?.toISOString(), "2026-10-23T05:00:00.000Z");
  assert.equal(resolve({ ...live, hospital: "Practice B" })?.toISOString(), "2026-10-24T09:45:00.000Z");
  assert.equal(resolve({ ...live, hospital: "Practice B" }, "video"), null, "Missing practice video slot must not use Practice A's slot");
  assert.deepEqual(live, before);
});


test("hospital travel includes stable demo kilometres for every clinic and the correct destination", async () => {
  const { getDesign16HospitalPreview } = await import("../src/features/search/design16HospitalPreview.ts");
  const name = "Narayana ONE Clinic, Demo locality";
  const first = getDesign16HospitalPreview(name);
  assert.ok(first.distanceKm > 0);
  assert.deepEqual(getDesign16HospitalPreview(name), first);
  assert.equal(new URL(first.directionsUrl).searchParams.get("destination"), name);
  assert.equal(getDesign16HospitalPreview(""), null);
});

test("nearest badge requires more than two locations and respects supplied distances", async () => {
  const { nearestPreviewHospital } = await import("../src/features/search/design16HospitalPreview.ts");
  const names = ["Clinic A", "Hospital B", "Hospital C"];
  const practices = names.map((hospital, index) => ({ hospital, distanceKm: [8, 2, 5][index] }));
  assert.equal(nearestPreviewHospital(names.slice(0, 2), practices), null);
  assert.equal(nearestPreviewHospital(names, practices), "Hospital B");
  assert.equal(nearestPreviewHospital([...names].reverse(), practices), "Hospital B");
  assert.deepEqual(names, ["Clinic A", "Hospital B", "Hospital C"]);
});
