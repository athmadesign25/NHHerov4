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

const { design20HasBookingMember, confirmDesign20, design20RequestedSelection, design20CanRestoreSelection, design20ContinuePhase, design20DefaultMember, design20SignedInDraft, design20SafeStep, design20ChangedSelection, design20FlowUrl, design20BackUrl, design20ProfileEntryUrl, design20InlineUrl, design20ListingReturnTo, design20PaymentDraft, design20PaymentIntent, design20SavedAppointment, design20SummaryDraft, parseDesign20Draft } = await import("../src/features/booking/design20/model.ts");
const { patientsForIdentity, holdAfterPaymentFailure } = await import("../src/features/booking/design15/model.ts");
const { design20VisitPaymentMethods, getDesign20BookingDoctor } = await import("../src/features/search/design20Directory.ts");
const { getDesign3BookingSlots } = await import("../src/features/booking/design3Availability.ts");
const { resolveListingPreview } = await import("../src/app/search/designs/d21/listingPreview.ts");
const now = Date.parse("2026-10-27T02:00:00Z");
const doctor = getDesign20BookingDoctor("dr-1");
const selection = design20RequestedSelection(doctor, new URLSearchParams(), now);
selection.time = getDesign3BookingSlots(doctor.id, selection.date, selection.mode, selection.hospital, new Date(now), 21, "d20").find(slot => slot.available).time;
const guest = { version: 1, doctorId: doctor.id, identity: null, patients: [], selectedPatientId: null, selection, payment: "online", failureHold: null, receipt: null, stage: "patient" };
const identity = { method: "email", value: "account@example.com" };
const patients = patientsForIdentity(identity);
const member = { ...guest, identity, patients, selectedPatientId: patients[0].id, stage: "appointment" };

test("guest selects a real time without authentication, patient details or a reservation", () => {
  const draft = parseDesign20Draft(guest);
  assert.equal(draft.selection.time, selection.time);
  assert.equal(draft.identity, null);
  assert.equal(draft.failureHold, null);
  assert.equal(design20ContinuePhase(guest, false, now), "auth");
  assert.equal(design20ContinuePhase({ ...guest, selection: { ...selection, time: "" } }, false, now), "slots");
  assert.equal(design20RequestedSelection(doctor, new URLSearchParams({ time: selection.time }), now).time, "");
});

test("authentication retains the selected appointment and member selection remains gated", () => {
  assert.equal(design20ContinuePhase(member, true, now), "member");
  assert.equal(parseDesign20Draft(member).selection.time, selection.time);
  assert.equal(design20SafeStep("review", guest, false, now), "patient");
  assert.equal(design20SafeStep("payment", { ...member, selectedPatientId: null }, true, now), "patient");
  assert.equal(design20SafeStep("review", member, true, now), "review");
  assert.equal(confirmDesign20({ ...member, stage: "payment" }, false, true, now), null);
  assert.equal(parseDesign20Draft({ ...guest, patients }), null);
});

test("fresh sign-in defaults to the primary member, linked benefit and online payment", () => {
  const signedIn = design20SignedInDraft(guest, identity);
  assert.equal(signedIn.selectedPatientId, "existing-self");
  assert.equal(signedIn.patients.find(entry => entry.id === signedIn.selectedPatientId).patient.relation, "self");
  assert.equal(signedIn.sponsorshipId, "one-health-lite");
  assert.equal(signedIn.payment, "online");
  assert.equal(signedIn.stage, "appointment");
  assert.deepEqual(signedIn.selection, selection);
  assert.ok(parseDesign20Draft(signedIn));
  assert.ok(design20PaymentDraft(signedIn, "online", true, now));
  assert.equal(design20DefaultMember(guest, false), guest);
});

test("default member recovery prefers self then the first valid member only when unanswered", () => {
  const signedIn = design20SignedInDraft(guest, identity);
  const unanswered = { ...signedIn, selectedPatientId: null, stage: "patient", sponsorshipId: undefined };
  const reversed = { ...unanswered, patients: [...unanswered.patients].reverse() };
  assert.equal(design20DefaultMember(reversed, true).selectedPatientId, "existing-self");
  const withoutSelf = { ...unanswered, patients: unanswered.patients.filter(entry => entry.patient.relation !== "self") };
  assert.equal(design20DefaultMember(withoutSelf, true).selectedPatientId, withoutSelf.patients[0].id);
  assert.equal(design20DefaultMember({ ...unanswered, selectedPatientId: "removed-member" }, true).selectedPatientId, "existing-self");
  const invalidSelf = { ...unanswered, patients: unanswered.patients.map(entry => entry.id === "existing-self" ? { ...entry, patient: { ...entry.patient, name: "" } } : entry) };
  assert.equal(design20DefaultMember(invalidSelf, true).selectedPatientId, "existing-child");
  assert.equal(design20DefaultMember(unanswered, false), unanswered);
  assert.equal(design20DefaultMember({ ...unanswered, patients: [] }, true).selectedPatientId, null);
});

test("refresh, member edits and same-account sign-in preserve explicit member and payment choices", () => {
  const signedIn = design20SignedInDraft(guest, identity);
  const chosen = { ...signedIn, selectedPatientId: "existing-spouse", sponsorshipId: null, payment: "hospital", useHealthCredits: true, discountCode: "NHCARE10" };
  const restored = design20DefaultMember(parseDesign20Draft(chosen), true);
  assert.equal(restored.selectedPatientId, "existing-spouse");
  assert.equal(restored.sponsorshipId, null);
  assert.equal(restored.payment, "hospital");
  assert.equal(restored.useHealthCredits, true);
  assert.equal(restored.discountCode, "NHCARE10");
  const sameAccount = design20SignedInDraft(chosen, identity);
  assert.equal(sameAccount.selectedPatientId, "existing-spouse");
  assert.equal(sameAccount.payment, "hospital");
  assert.equal(sameAccount.sponsorshipId, null);
  const payment = design20PaymentDraft({ ...chosen, payment: "online" }, "online", true, now);
  const closed = design20DefaultMember(design20SummaryDraft(payment, now), true);
  assert.equal(closed.selectedPatientId, "existing-spouse");
  assert.equal(closed.payment, "online");
  assert.equal(closed.sponsorshipId, null);
  const receipt = confirmDesign20(payment, true, true, now);
  const confirmed = { ...payment, receipt, stage: "confirmation" };
  assert.equal(design20DefaultMember(confirmed, true), confirmed);
});

test("a different account receives its own defaults without previous member benefits", () => {
  const signedIn = design20SignedInDraft(guest, identity);
  const previous = { ...signedIn, selectedPatientId: "existing-spouse", sponsorshipId: "nhcare", payment: "hospital", useHealthCredits: true, discountCode: "NHCARE10" };
  const nextIdentity = { method: "email", value: "another@example.com" };
  const next = design20SignedInDraft(previous, nextIdentity);
  assert.equal(next.selectedPatientId, "existing-self");
  assert.equal(next.payment, "online");
  assert.equal(next.sponsorshipId, "one-health-lite");
  assert.equal(next.discountCode, undefined);
  assert.equal(next.useHealthCredits, undefined);
  assert.ok(next.patients.every(entry => entry.patient.email === nextIdentity.value));
  assert.deepEqual(next.selection, previous.selection);
});

test("changing doctor, hospital, date or consultation mode clears the old time", () => {
  for (const change of [{ doctorId: "dr-2" }, { hospital: "Another hospital" }, { date: "2026-10-28" }, { mode: "video" }]) {
    assert.equal(design20ChangedSelection(selection, { ...selection, ...change }).time, "");
  }
  assert.equal(design20ChangedSelection(selection, { ...selection, time: "02:00 PM" }).time, "02:00 PM");
});

test("reopening an unfinished card retains changed choices while an explicit new filter can override them", () => {
  const changed = { ...guest, selection: { ...selection, mode: "video", hospital: "Another hospital", date: "2026-10-28" } };
  assert.equal(design20CanRestoreSelection(changed, selection, true, true), false);
  assert.equal(design20CanRestoreSelection(changed, selection, true, false), false);
  assert.equal(design20CanRestoreSelection(guest, { ...selection, date: "2026-10-29" }, true, true), true);
  assert.equal(design20CanRestoreSelection(guest, { ...selection, date: "2026-10-29" }, true, false), false);
  assert.equal(design20CanRestoreSelection(guest, { ...selection, date: "2026-10-29" }, false, false), true);
  assert.equal(design20CanRestoreSelection({ ...guest, receipt: {} }, selection, true, true), false);
  assert.equal(design20CanRestoreSelection(null, selection, false, true), false);
});

test("Back from the summary restores hospital, mode and date edits without overriding a new explicit booking", () => {
  const edited = { ...member, selection: { ...selection, mode: "video", hospital: "Another hospital", date: "2026-10-28" } };
  assert.equal(design20CanRestoreSelection(edited, selection, true, false, true), true);
  assert.equal(design20CanRestoreSelection(edited, selection, true, false, false), false);
  assert.equal(design20CanRestoreSelection(edited, { ...selection, doctorId: "dr-2" }, true, false, true), false);
  assert.equal(design20CanRestoreSelection({ ...edited, receipt: {} }, selection, true, false, true), false);
  const backEntry = new URL(design20InlineUrl(member, "/search/doctors?design=d20&languages=Kannada"), "https://nh.local");
  assert.equal(backEntry.searchParams.get("bookingResume"), "1");
  assert.equal(backEntry.searchParams.get("booking"), member.doctorId);
  const directory = new URL(design20ListingReturnTo(backEntry.pathname + backEntry.search), "https://nh.local");
  assert.equal(directory.searchParams.has("bookingResume"), false);
  assert.equal(directory.searchParams.get("languages"), "Kannada");
  const nextPage = new URL(design20FlowUrl(edited, backEntry.pathname + backEntry.search), "https://nh.local");
  assert.equal(new URL(nextPage.searchParams.get("returnTo"), "https://nh.local").searchParams.has("bookingResume"), false);
});

test("visible Back retains the profile entry after refresh and summary edits", () => {
  const returnTo = "/search/doctors?design=d21&location=Bangalore&languages=Kannada&mode=hospital";
  const entry = "/doctors/dr-1?profileDesign=2&mode=hospital&hospital=Original&email=private%40example.com#profile-videos";
  const edited = { ...member, selection: { ...selection, mode: "video", hospital: "Edited hospital", date: "2026-10-28" }, discountCode: "NHCARE10", useHealthCredits: true };
  const summary = new URL(design20FlowUrl(edited, returnTo, entry), "https://nh.local");
  assert.equal(summary.searchParams.get("bookingEntry"), "/doctors/dr-devi-prasad-shetty?profileDesign=2");
  // A refreshed summary and its payment state carry the same safe source context.
  const payment = new URL(design20FlowUrl({ ...edited, stage: "payment" }, summary.searchParams.get("returnTo"), summary.searchParams.get("bookingEntry")), "https://nh.local");
  const back = new URL(design20BackUrl(edited, payment.searchParams.get("returnTo"), payment.searchParams.get("bookingEntry")), "https://nh.local");
  assert.equal(back.pathname, "/doctors/dr-devi-prasad-shetty");
  assert.equal(back.searchParams.get("profileDesign"), "2");
  assert.equal(back.searchParams.get("booking"), doctor.id);
  assert.equal(back.searchParams.get("bookingResume"), "1");
  assert.equal(back.searchParams.get("mode"), "video");
  assert.equal(back.searchParams.get("hospital"), "Edited hospital");
  assert.equal(back.searchParams.get("date"), "2026-10-28");
  assert.equal(new URL(back.searchParams.get("returnTo"), "https://nh.local").searchParams.get("languages"), "Kannada");
  assert.equal(design20CanRestoreSelection(edited, selection, true, false, back.searchParams.get("bookingResume") === "1"), true);
  for (const key of ["email", "time", "discountCode", "useHealthCredits", "selectedPatientId", "bookingEntry"]) assert.equal(back.searchParams.has(key), false);
  assert.equal(summary.href.includes("private"), false);
  assert.equal(edited.discountCode, "NHCARE10");
  assert.equal(edited.useHealthCredits, true);
});

test("slot header preview follows the booking into edit slot and back without replaying card entry", () => {
  const listing = "/search/doctors?design=d21";
  for (const preview of [null, "1", "2", "3", "3b", "3c", "3r", "4"]) {
    const query = preview ? `&slotPreview=${preview}` : "";
    for (const entry of [`/doctors/dr-1?startBooking=1${query}`, undefined]) {
      const returnTo = entry ? listing : listing + query;
      const summary = new URL(design20FlowUrl(member, returnTo, entry), "https://nh.local");
      assert.equal(summary.searchParams.get("slotPreview"), preview);
      const back = new URL(design20BackUrl(member, returnTo, summary.searchParams.get("bookingEntry")), "https://nh.local");
      assert.equal(back.searchParams.get("slotPreview"), preview);
      assert.equal(back.searchParams.has("startBooking"), false);
    }
  }
});

test("Back rejects external, nested and different-doctor entries and falls back to the filtered listing", () => {
  const returnTo = "/search/doctors?design=d21&location=Mumbai&languages=Hindi&mode=video";
  for (const entry of [undefined, null, "https://evil.test/doctors/dr-1", "//evil.test/doctors/dr-1", "/\\evil.test/doctors/dr-1", "javascript:alert(1)", "/doctors/dr-1/book", "/doctors/dr-ashley", "/doctors/unknown", "/doctors/%E0%A4%A", "/doctors/dr-1\n"]) {
    assert.equal(design20ProfileEntryUrl(entry, doctor.id), undefined);
    const summary = new URL(design20FlowUrl(member, returnTo, entry), "https://nh.local");
    assert.equal(summary.searchParams.has("bookingEntry"), false);
    const back = new URL(design20BackUrl(member, returnTo, entry), "https://nh.local");
    assert.equal(back.pathname, "/search/doctors");
    assert.equal(back.searchParams.get("languages"), "Hindi");
    assert.equal(back.searchParams.get("mode"), "video");
    assert.equal(back.searchParams.get("bookingMode"), selection.mode);
    assert.equal(back.searchParams.get("booking"), doctor.id);
    assert.equal(back.searchParams.get("bookingResume"), "1");
  }
});

test("expired or unavailable times cannot progress into authentication or payment", () => {
  const hold = holdAfterPaymentFailure(null, selection, now);
  const failed = { ...member, failureHold: hold, stage: "review" };
  assert.equal(design20ContinuePhase(failed, true, now), "member");
  assert.equal(design20ContinuePhase(failed, true, now + 15 * 60 * 1000), "slots");
  assert.equal(holdAfterPaymentFailure(hold, selection, now + 60_000), hold);
  assert.equal(confirmDesign20({ ...failed, stage: "payment" }, true, true, now + 15 * 60 * 1000), null);
  assert.equal(design20ContinuePhase({ ...guest, selection: { ...selection, date: "2026-10-26" } }, false, now), "slots");
});

test("review and return links retain D20, filters and appointment context without patient data", () => {
  const returnTo = "/search/doctors?design=d17-lite&location=Bangalore&languages=Kannada&mode=video&booking=dr-2&bookingMode=hospital";
  const review = new URL(design20FlowUrl({ ...member, stage: "review" }, returnTo), "https://nh.local");
  assert.equal(review.pathname, "/doctors/dr-1/book");
  assert.equal(review.searchParams.get("design"), "d20");
  assert.equal(review.searchParams.get("step"), "review");
  assert.equal(review.searchParams.get("hospital"), selection.hospital);
  const inline = new URL(design20InlineUrl(member, returnTo), "https://nh.local");
  assert.equal(inline.pathname, "/search/doctors");
  assert.equal(inline.searchParams.get("booking"), doctor.id);
  assert.equal(inline.searchParams.get("languages"), "Kannada");
  assert.equal(inline.searchParams.get("design"), "d21");
  assert.equal(inline.searchParams.get("mode"), "video");
  assert.equal(inline.searchParams.get("bookingMode"), "hospital");
  const cleanReturn = new URL(review.searchParams.get("returnTo"), "https://nh.local");
  assert.equal(cleanReturn.searchParams.get("mode"), "video");
  assert.equal(cleanReturn.searchParams.has("bookingMode"), false);
  assert.equal(inline.searchParams.has("time"), false);
  for (const url of [review, inline]) {
    assert.equal(url.href.includes(encodeURIComponent(identity.value)), false);
    assert.equal(url.href.includes(encodeURIComponent(patients[0].patient.name)), false);
  }
  for (const unsafe of ["https://evil.test", "//evil.test", "/\\evil.test", "javascript:alert(1)"]) {
    assert.equal(design20ListingReturnTo(unsafe), "/search/doctors?design=d21&location=All");
  }
});

test("listing interaction previews survive summary and Back without losing filters or a selected appointment", () => {
  for (const preview of ["1", "2", "a"]) {
    const returnTo = `/search/doctors?design=d21&listingPreview=${preview}&location=Bangalore&languages=Kannada&mode=video`;
    const summary = new URL(design20FlowUrl(member, returnTo), "https://nh.local");
    const restoredReturn = summary.searchParams.get("returnTo");
    const back = new URL(design20BackUrl(member, restoredReturn), "https://nh.local");
    assert.equal(resolveListingPreview(back.searchParams.get("listingPreview")), preview);
    assert.equal(back.searchParams.get("booking"), doctor.id);
    assert.equal(back.searchParams.get("bookingResume"), "1");
    assert.equal(back.searchParams.get("hospital"), selection.hospital);
    assert.equal(back.searchParams.get("date"), selection.date);
    assert.equal(back.searchParams.get("bookingMode"), selection.mode);
    assert.equal(back.searchParams.get("mode"), "video");
    assert.equal(back.searchParams.get("languages"), "Kannada");
    const closed = new URL(design20ListingReturnTo(`${back.pathname}${back.search}`), "https://nh.local");
    assert.equal(resolveListingPreview(closed.searchParams.get("listingPreview")), preview);
    assert.equal(closed.searchParams.has("booking"), false);
    assert.equal(closed.searchParams.has("bookingResume"), false);
  }
});

test("guest choices survive reopening in memory and signed-in drafts use an isolated opaque token", async () => {
  const { saveDesign20Draft, loadDesign20Draft } = await import("../src/features/booking/design20/draft.ts");
  const originalFetch = globalThis.fetch;
  const originalWindow = globalThis.window;
  const originalSession = globalThis.sessionStorage;
  const stored = new Map();
  const requests = [];
  globalThis.window = { setTimeout, clearTimeout };
  globalThis.sessionStorage = { getItem: key => stored.get(key), setItem: (key, value) => stored.set(key, value) };
  globalThis.fetch = async (url, options) => { requests.push({ url, options }); return new Response("{}", { status: 200 }); };
  try {
    assert.equal(await saveDesign20Draft(guest), true);
    assert.equal((await loadDesign20Draft(doctor.id)).selection.time, selection.time);
    assert.equal(requests.length, 0);
    assert.equal(stored.size, 0);
    assert.equal(await saveDesign20Draft(member), true);
    assert.equal(requests.length, 1);
    assert.deepEqual([...stored.keys()], ["nh:d20:booking-token"]);
    assert.match(stored.get("nh:d20:booking-token"), /^[a-f0-9-]{36}$/);
    assert.equal(requests[0].options.cache, "no-store");
    assert.equal(JSON.parse(requests[0].options.body).selectedPatientId, member.selectedPatientId);
  } finally {
    globalThis.fetch = originalFetch;
    globalThis.window = originalWindow;
    globalThis.sessionStorage = originalSession;
  }
});

test("confirmation requires the right payment outcome and keeps the D20 return context", () => {
  const online = { ...member, stage: "payment", payment: "online" };
  assert.equal(confirmDesign20(online, true, false, now), null);
  const paidReceipt = confirmDesign20(online, true, true, now);
  assert.ok(paidReceipt);
  const hospital = { ...member, stage: "review", payment: "hospital" };
  assert.ok(confirmDesign20(hospital, true, false, now));
  assert.equal(confirmDesign20({ ...hospital, selection: { ...selection, mode: "video" } }, true, false, now), null);
  const confirmation = new URL(design20FlowUrl({ ...online, stage: "confirmation", receipt: paidReceipt }, "/search/doctors?design=d20&location=Bangalore&mode=video&booking=dr-1&bookingMode=hospital"), "https://nh.local");
  assert.equal(confirmation.pathname, "/doctors/dr-1/book/confirmation");
  assert.equal(confirmation.searchParams.get("design"), "d20");
  assert.equal(confirmation.searchParams.get("ref"), paidReceipt.ref);
  const directory = new URL(confirmation.searchParams.get("returnTo"), "https://nh.local");
  assert.equal(directory.searchParams.get("mode"), "video");
  assert.equal(directory.searchParams.has("booking"), false);
  assert.equal(directory.searchParams.has("bookingMode"), false);
});

test("member and summary page proceeds directly to either payment choice without a review transition", () => {
  for (const stage of ["patient", "appointment", "review"]) {
    const current = { ...member, stage, discountCode: "NHCARE" };
    const online = design20PaymentDraft(current, "online", true, now);
    assert.equal(online.stage, "payment");
    assert.equal(online.selectedPatientId, member.selectedPatientId);
    assert.equal(online.discountCode, "NHCARE");
    assert.deepEqual(online.selection, selection);
    assert.equal(confirmDesign20(online, true, false, now), null);
    assert.ok(confirmDesign20(online, true, true, now));
    const atHospital = design20PaymentDraft(current, "hospital", true, now);
    assert.equal(atHospital.stage, "review");
    assert.ok(confirmDesign20(atHospital, true, false, now));
    assert.ok(parseDesign20Draft(atHospital));
  }
});

test("payment still requires authentication, a valid member and a current slot", () => {
  assert.equal(design20PaymentDraft(member, "online", false, now), null);
  assert.equal(design20PaymentDraft(guest, "online", true, now), null);
  assert.equal(design20PaymentDraft({ ...member, selectedPatientId: null }, "online", true, now), null);
  assert.equal(design20PaymentDraft({ ...member, selectedPatientId: "missing" }, "online", true, now), null);
  assert.equal(design20PaymentDraft({ ...member, selection: { ...selection, time: "" } }, "online", true, now), null);
  assert.equal(design20PaymentDraft({ ...member, receipt: {} }, "hospital", true, now), null);
  const failed = { ...member, failureHold: holdAfterPaymentFailure(null, selection, now) };
  assert.equal(design20PaymentDraft(failed, "online", true, now + 15 * 60 * 1000), null);
  const videoTime = getDesign3BookingSlots(doctor.id, selection.date, "video", selection.hospital, new Date(now), 21, "d20").find(slot => slot.available).time;
  assert.equal(design20PaymentDraft({ ...member, selection: { ...selection, mode: "video", time: videoTime } }, "hospital", true, now), null);
});

test("fully covered bookings skip the gateway while retaining all booking validation", () => {
  const covered = { ...member, useHealthCredits: true };
  const intent = design20PaymentIntent(covered, "online", "₹250", true, now);
  assert.equal(intent.destination, "covered");
  assert.ok(confirmDesign20(intent.draft, true, true, now));
  assert.equal(design20PaymentIntent(covered, "hospital", "₹250", true, now).destination, "covered");
  assert.equal(design20PaymentIntent(covered, "online", "₹750", true, now).destination, "gateway");
  assert.equal(design20PaymentIntent(covered, "hospital", "₹750", true, now).destination, "hospital");
  assert.equal(design20PaymentIntent({ ...covered, useHealthCredits: false }, "online", "₹250", true, now).destination, "gateway");
  assert.equal(design20PaymentIntent(covered, "online", "₹250", false, now), null);
  assert.equal(design20PaymentIntent({ ...covered, selectedPatientId: null }, "online", "₹250", true, now), null);
  assert.equal(design20PaymentIntent({ ...covered, selection: { ...selection, time: "" } }, "online", "₹250", true, now), null);
  const expired = { ...covered, failureHold: holdAfterPaymentFailure(null, selection, now) };
  assert.equal(design20PaymentIntent(expired, "online", "₹250", true, now + 15 * 60 * 1000), null);
});

test("saving a complete appointment edit keeps the member and discount and clears only the obsolete hold", () => {
  const original = { ...member, payment: "hospital", discountCode: "NHCARE", useHealthCredits: true, failureHold: holdAfterPaymentFailure(null, selection, now) };
  const time = getDesign3BookingSlots(doctor.id, selection.date, "video", selection.hospital, new Date(now), 21, "d20").find(slot => slot.available).time;
  const incoming = { ...selection, mode: "video", time };
  const next = design20SavedAppointment(original, incoming, true, now);
  assert.equal(next.selection.date, selection.date);
  assert.equal(next.selection.time, time);
  assert.equal(next.selection.mode, "video");
  assert.equal(next.payment, "online");
  assert.equal(next.failureHold, null);
  assert.equal(next.selectedPatientId, original.selectedPatientId);
  assert.equal(next.patients, original.patients);
  assert.equal(next.discountCode, original.discountCode);
  assert.equal(next.useHealthCredits, true);
  assert.ok(parseDesign20Draft(next));
  assert.equal(design20SavedAppointment(original, incoming, false, now), null);
  assert.equal(design20SavedAppointment(original, { ...incoming, time: "" }, true, now), null);
  assert.equal(design20SavedAppointment(original, { ...incoming, doctorId: "dr-2" }, true, now), null);
  assert.equal(design20SavedAppointment(original, selection, true, now).failureHold, original.failureHold);
  assert.equal(design20SavedAppointment(original, selection, true, now + 15 * 60 * 1000), null);
});

test("closing payment retains valid selections and returns to the combined summary", () => {
  const payment = { ...member, stage: "payment", discountCode: "NHCARE" };
  const next = design20SummaryDraft(payment, now);
  assert.equal(next.stage, "appointment");
  assert.equal(next.selectedPatientId, payment.selectedPatientId);
  assert.equal(next.discountCode, payment.discountCode);
  assert.deepEqual(next.selection, payment.selection);
  assert.ok(parseDesign20Draft(next));
  const summaryUrl = new URL(design20FlowUrl(next, "/search/doctors?design=d20"), "https://nh.local");
  assert.equal(summaryUrl.searchParams.get("step"), "appointment");
  assert.equal(design20SafeStep(summaryUrl.searchParams.get("step"), next, true, now), "appointment");
});

test("an expired payment slot reopens editing without losing member, hospital, date or discount", () => {
  const payment = { ...member, stage: "payment", discountCode: "NHCARE", failureHold: holdAfterPaymentFailure(null, selection, now) };
  const next = design20SummaryDraft(payment, now + 15 * 60 * 1000);
  assert.equal(next.stage, "appointment");
  assert.equal(next.selection.time, "");
  assert.equal(next.selection.date, payment.selection.date);
  assert.equal(next.selection.hospital, payment.selection.hospital);
  assert.equal(next.selectedPatientId, payment.selectedPatientId);
  assert.equal(next.discountCode, payment.discountCode);
  assert.equal(next.failureHold, null);
  assert.ok(parseDesign20Draft(next));
  assert.equal(design20PaymentDraft(next, "online", true, now), null);
  const unavailable = design20SummaryDraft({ ...payment, failureHold: null, selection: { ...selection, date: "2026-10-26" } }, now);
  assert.equal(unavailable.selection.time, "");
  assert.equal(unavailable.stage, "appointment");
  const restored = parseDesign20Draft(unavailable);
  assert.equal(restored.needsReplacementTime, true);
  assert.equal(design20SummaryDraft(restored, now).needsReplacementTime, true);
  assert.equal(design20SavedAppointment(restored, selection, true, now).needsReplacementTime, undefined);
  assert.equal(design20SummaryDraft({ ...member, selection: { ...selection, time: "" } }, now).needsReplacementTime, undefined);
  const receipt = confirmDesign20(payment, true, true, now);
  const confirmed = { ...payment, receipt, failureHold: null, stage: "confirmation" };
  assert.equal(design20SummaryDraft(confirmed, now + 31 * 86400000), confirmed);
});

test("a guest slot survives sign-in while review requires an explicit member choice", () => {
  assert.equal(design20HasBookingMember(guest, false), false);
  const signedIn = design20SignedInDraft(guest, identity);
  assert.deepEqual(signedIn.selection, selection);
  assert.equal(design20HasBookingMember(signedIn, true), false);
  const selected = {...signedIn, memberSelectionComplete: true};
  assert.equal(design20HasBookingMember(selected, true), true);
  assert.equal(design20HasBookingMember(parseDesign20Draft(selected), true), true);
  assert.equal(design20HasBookingMember(selected, false), false);
  assert.equal(design20HasBookingMember({...selected, selectedPatientId: "missing"}, true), false);
  assert.equal(parseDesign20Draft({...guest, memberSelectionComplete: true}), null);
  assert.equal(parseDesign20Draft({...selected, memberSelectionComplete: "yes"}), null);
  assert.equal(design20HasBookingMember(design20SignedInDraft(selected, {method: "email", value: "other@example.com"}), true), false);
});

test('1111111111 starts without patients and registration unlocks the normal booking flow', async () => {
  const { normalizeAuthIdentity } = await import('../src/features/booking/design15/auth.ts');
  const { patientErrors } = await import('../src/features/booking/design15/model.ts');
  const { design17Patients } = await import('../src/features/booking/design17/patients.ts');
  const { design20WithBookingMember } = await import('../src/features/booking/design20/model.ts');
  const firstTime = normalizeAuthIdentity('mobile', '1111111111');
  assert.deepEqual(firstTime, { method: 'mobile', value: '1111111111' });
  assert.equal(normalizeAuthIdentity('mobile', '2222222222'), null);
  const emptyAccount = design20SignedInDraft(member, firstTime);
  assert.deepEqual(emptyAccount.patients, []);
  assert.equal(emptyAccount.selectedPatientId, null);
  assert.equal(design20HasBookingMember(emptyAccount, true), false);
  assert.ok(parseDesign20Draft(emptyAccount));
  const oldPreference = { members: design17Patients(identity).map(({id, patient}) => ({id, ...patient})), selectedId: 'existing-self' };
  assert.deepEqual(design20WithBookingMember(emptyAccount, oldPreference).patients, []);
  const patient = { name: 'First Member', age: '30', gender: 'male', relation: 'other', phone: '1111111111', email: 'first@example.com', dateOfBirth: '1996-01-01', pincode: '560102' };
  assert.deepEqual(patientErrors(patient, firstTime), {});
  const registered = { ...emptyAccount, patients: [{id:'added-first-member', patient}], selectedPatientId:'added-first-member', memberSelectionComplete:true, stage:'appointment' };
  assert.equal(design20HasBookingMember(registered, true), true);
  assert.ok(parseDesign20Draft(registered));
  assert.equal(design17Patients(firstTime, registered.patients).length, 1);
  assert.ok(design20PaymentDraft(registered, 'online', true, now));
  assert.ok(design20SignedInDraft(registered, identity).patients.some(entry => entry.id === 'existing-self'));
});


test("registration is patient-specific, survives restore and is only included once", async () => {
  const { design20RegistrationDue, design20ConfirmedDraft } = await import("../src/features/booking/design20/model.ts");
  const newPatient = { ...patients[0], id: "new-registration", registrationFeeDue: true };
  const draft = { ...member, patients: [...patients, newPatient], selectedPatientId: newPatient.id };
  assert.equal(design20RegistrationDue(draft), true);
  assert.equal(design20RegistrationDue(parseDesign20Draft(draft)), true);
  assert.equal(design20RegistrationDue({ ...draft, selectedPatientId: patients[0].id }), false);
  assert.equal(design20RegistrationDue({ ...draft, patients: [{ ...newPatient, registrationFeeDue: false }] }), false);
  const payable = { ...draft, useHealthCredits: true, stage: "payment" };
  assert.equal(design20PaymentIntent(payable, "online", "₹250", true, now).destination, "gateway");
  const receipt = confirmDesign20(payable, true, true, now);
  assert.ok(receipt);
  const confirmed = design20ConfirmedDraft(payable, receipt);
  assert.equal(design20RegistrationDue(parseDesign20Draft(confirmed)), true);
  assert.equal(confirmed.patients.find(entry => entry.id === newPatient.id).registrationFeeDue, false);
  assert.equal(design20RegistrationDue({ ...confirmed, receipt: null }), false);
});


test("a fourth member retains registration due across slot-to-summary and cached drafts", async () => {
  const { design20WithBookingMember, design20RegistrationDue } = await import("../src/features/booking/design20/model.ts");
  const fourth = { id: "fourth-member", ...patients[0].patient, name: "Fourth Member", registrationFeeDue: true };
  const preference = { members: [fourth], selectedId: fourth.id };
  const transferred = design20WithBookingMember(member, preference);
  assert.equal(transferred.selectedPatientId, fourth.id);
  assert.equal(design20RegistrationDue(parseDesign20Draft(transferred)), true);
  const stale = { ...transferred, patients: transferred.patients.map(entry => entry.id === fourth.id ? { ...entry, registrationFeeDue: undefined } : entry) };
  assert.equal(design20RegistrationDue(design20WithBookingMember(stale, preference)), true);
  const registered = { ...preference, members: [{ ...fourth, registrationFeeDue: false }] };
  assert.equal(design20RegistrationDue(design20WithBookingMember(transferred, registered)), false);
});


test("requested demo doctors expose only their assigned payment option", () => {
  assert.deepEqual(getDesign20BookingDoctor("dr-1").paymentMethods, ["online", "hospital"]);
  assert.deepEqual(getDesign20BookingDoctor("dr-ashley").paymentMethods, ["online"]);
  assert.deepEqual(getDesign20BookingDoctor("dr-arun-krishnan").paymentMethods, ["hospital"]);
  assert.deepEqual(design20VisitPaymentMethods(getDesign20BookingDoctor("dr-arun-krishnan"), "video"), ["online"]);
  assert.deepEqual(getDesign20BookingDoctor("dr-abhinandan-s-punit").paymentMethods, ["hospital"]);
  assert.deepEqual(getDesign20BookingDoctor("dr-abhishek-s").paymentMethods, ["online"]);
});

test("specialty and hospital entry resolve only compatible practices and persist through booking", () => {
  const clinician = getDesign20BookingDoctor("d20-dr-anirudh-j-shetty");
  const [hsr, cardiac] = clinician.locations.map(location => location.name);
  const diabetes = "Diabetes & Metabolic Medicine";
  const open = query => design20RequestedSelection(clinician, new URLSearchParams(query), now);
  assert.equal(open({}).specialty, undefined);
  assert.equal(open({}).hospital, "");
  assert.equal(open({specialties: "Endocrinologist"}).specialty, "Endocrinology");
  assert.equal(open({specialties: "Endocrinology"}).hospital, "");
  assert.equal(open({specialties: diabetes}).hospital, cardiac);
  const fromHospitalCard = open({specialties: diabetes, bookingPractice: "1", hospital: hsr});
  assert.equal(fromHospitalCard.specialty, "Endocrinology");
  assert.equal(fromHospitalCard.hospitalConfirmed, true);
  assert.equal(open({specialties: diabetes}).hospitalConfirmed, undefined);
  assert.deepEqual(parseDesign20Draft({ ...member, doctorId: clinician.id, selection: fromHospitalCard }).selection, fromHospitalCard);
  assert.equal(open({hospitals: cardiac}).specialty, diabetes);
  assert.equal(open([["specialties", diabetes], ["specialties", "Endocrinology"]]).specialty, undefined);
  const selected = open({specialties: diabetes});
  selected.time = getDesign3BookingSlots(clinician.id, selected.date, selected.mode, cardiac, new Date(now), 21, "d20").find(slot => slot.available).time;
  const draft = { ...member, doctorId: clinician.id, selection: selected };
  assert.deepEqual(parseDesign20Draft(draft).selection, selected);
  assert.equal(design20PaymentDraft(draft, "online", true, now).selection.specialty, diabetes);
  assert.equal(design20PaymentDraft({...draft, selection:{...selected, hospital:hsr}}, "online", true, now), null);
  assert.equal(parseDesign20Draft({...draft, selection:{...selected, hospital:hsr}}), null);
  const receipt = confirmDesign20({...draft, stage:"review", payment:"hospital"}, true, false, now);
  assert.equal(receipt.selection.specialty, diabetes);
  const returnParams = new URL(design20FlowUrl(draft, "/search/doctors"), "https://nh.local").searchParams;
  assert.equal(open(returnParams).specialty, diabetes);
  assert.equal(open(returnParams).hospital, cardiac);
});

test("specialities resolve from generic, filtered and hospital-specific booking entries for all three profiles", () => {
  const main = "Mazumdar Shaw Medical Centre, Bangalore";
  const cases = [
    ["dr-akash-j", "Interventional Neurology", main, "Neurology", "Narayana Clinic, Chandapura"],
    ["dr-akhila-vasanth-hassan", "Paediatric Nephrology", main, "Transplant Nephrology", main],
    ["dr-akshay-nayak", "Orthopaedic Surgery", "", "Joint Replacement", "Narayana Clinic, HSR Layout"],
  ];
  for (const [slug, first, automatic, second, location] of cases) {
    const clinician = getDesign20BookingDoctor(slug);
    const open = values => design20RequestedSelection(clinician, new URLSearchParams(values), now);
    assert.equal(open({}).specialty, undefined);
    assert.equal(clinician.speciality, [first, second].join(", "));
    assert.equal(open({specialties: first}).hospital, automatic);
    assert.equal(open({specialties: second, bookingPractice: "1", hospital: location}).specialty, second);
    assert.equal(open({bookingPractice: "1", hospital: main}).specialty, slug === "dr-akash-j" ? first : undefined);
  }
});

test("directory speciality filters offer only the corresponding locations", async () => {
  const { getDesign20DirectoryDoctor } = await import("../src/features/search/design20Directory.ts");
  const { refineDesign21Doctors } = await import("../src/features/search/design21Filters.ts");
  const { emptyDoctorFilters } = await import("../src/features/search/doctorListing.ts");
  const clinician = getDesign20DirectoryDoctor("dr-akash-j");
  const filters = { ...emptyDoctorFilters(), specialties: ["Neurology"] };
  const refine = value => refineDesign21Doctors([clinician], value, "hospital", "relevance", "", false, new Set(), new Date(now));
  assert.deepEqual(refine(filters)[0].hospitals, ["Narayana Clinic, Chandapura", "Narayana Clinic, Electronic City"]);
  assert.equal(refine({ ...filters, hospitals: ["Mazumdar Shaw Medical Centre, Bangalore"] }).length, 0);
});
