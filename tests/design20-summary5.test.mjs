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
    if (specifier === "next/image") return nextResolve("next/image.js", context);
    if (specifier === "next/link") return nextResolve("next/link.js", context);
    const candidate = specifier.startsWith("@/") ? path.join(root, "src", specifier.slice(2))
      : specifier.startsWith(".") && context.parentURL?.startsWith(pathToFileURL(root).href)
        ? fileURLToPath(new URL(specifier, context.parentURL)) : null;
    if (candidate && existsSync(candidate + ".ts")) return nextResolve(pathToFileURL(candidate + ".ts").href, context);
    if (candidate && existsSync(candidate + ".tsx")) return nextResolve(pathToFileURL(candidate + ".tsx").href, context);
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    // Node ESM does not unwrap Next Image's CommonJS re-export like the bundler does.
    if (url.endsWith("/node_modules/next/image.js")) return { format: "module", shortCircuit: true, source: 'import image from "next/dist/shared/lib/image-external.js"; export default image.default;' };
    if (url.endsWith("/node_modules/next/link.js")) return { format: "module", shortCircuit: true, source: 'import link from "next/dist/client/link.js"; export default link.default;' };
    if (url.endsWith(".module.css")) return { format: "module", shortCircuit: true, source: "export default new Proxy({}, { get: (_, key) => key });" };
    if (url.startsWith(pathToFileURL(root).href) && (url.endsWith(".ts") || url.endsWith(".tsx")) && !url.includes("/node_modules/")) {
      return { format: "module", shortCircuit: true, source: ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
      }).outputText };
    }
    return nextLoad(url, context);
  },
});

const { summaryPaymentActions, memberDescription } = await import('../src/features/booking/design20/summary5/presentation.ts');
const { design20Pricing } = await import('../src/features/booking/design20/pricing.ts');
const { patientErrors, patientForIdentity } = await import('../src/features/booking/design15/model.ts');
const { getDesign20BookingDoctor } = await import('../src/features/search/design20Directory.ts');
const { design20AppointmentDoctor, design20FlowUrl } = await import('../src/features/booking/design20/model.ts');
const { default: PaymentDetails } = await import('../src/features/booking/design20/summary5/PaymentDetails.tsx');
const { default: PendingPaymentActions } = await import('../src/features/booking/design20/confirmation8/PendingPaymentActions.tsx');
const { default: AppointmentConfirmation8 } = await import('../src/features/booking/design20/confirmation8/AppointmentConfirmation8.tsx');
const { createElement } = await import('react');
const { renderToStaticMarkup } = await import('react-dom/server');

test('online is primary when both methods are available, regardless of service ordering', () => {
  assert.deepEqual(summaryPaymentActions(100, 'hospital', ['hospital', 'online']).map(x => x.label), ['Pay online', 'Pay at hospital']);
});
test('single payment eligibility never introduces an unavailable option', () => {
  assert.deepEqual(summaryPaymentActions(100, 'hospital', ['hospital']), [{payment: 'hospital', label: 'Pay at hospital'}]);
  assert.deepEqual(summaryPaymentActions(100, 'hospital', ['online']), [{payment: 'online', label: 'Pay online'}]);
  assert.deepEqual(summaryPaymentActions(100, 'video').map(x => x.payment), ['online']);
  assert.deepEqual(summaryPaymentActions(100, 'video', ['hospital']), []);
  assert.deepEqual(summaryPaymentActions(100, 'hospital', []), []);
});
test('the third listing doctor reaches checkout with the correct action for each visit', () => {
  const doctor = getDesign20BookingDoctor('dr-3');
  for (const [mode, expected, unavailable] of [['hospital', 'Pay at hospital', 'Pay online'], ['video', 'Pay online', 'Pay at hospital']]) {
    const visit = design20AppointmentDoctor(doctor, { doctorId: doctor.id, hospital: doctor.hospital, mode, date: '2026-12-07', time: '11:30 AM' });
    const markup = renderToStaticMarkup(createElement(PaymentDetails, {
      pricing: design20Pricing(visit.fee), mode, allowed: visit.paymentMethods, onSubmit() {},
    }));
    assert.ok(markup.includes('>' + expected + '</button>'));
    assert.ok(!markup.includes(unavailable));
  }
});

test('fully covered bookings offer one direct booking action with no pay-zero label', () => {
  for (const mode of ['video', 'hospital']) {
    for (const allowed of [[], ['hospital'], ['online'], ['hospital', 'online']]) {
      assert.deepEqual(summaryPaymentActions(0, mode, allowed), [{payment: 'online', label: 'Book appointment'}]);
    }
  }
  const pricing = design20Pricing('₹250', undefined, 'nh-staff', true);
  assert.equal(pricing.amounts.total, 0);
  const markup = renderToStaticMarkup(createElement(PaymentDetails, { pricing, mode: 'hospital', busy: false, disabled: false, recovery: false, onSubmit() {} }));
  assert.match(markup, /Fully covered/);
  assert.match(markup, /NH Staff/);
  assert.match(markup, /Book appointment/);
  assert.doesNotMatch(markup, /Pay online|Pay at hospital|>Pay ₹0<\/button>/);
});
test('recovery keeps retry online and does not offer a second hospital booking', () => {
  assert.deepEqual(summaryPaymentActions(100, 'hospital', undefined, true), [{payment: 'online', label: 'Retry payment'}]);
  assert.equal(summaryPaymentActions(0, 'hospital', undefined, true)[0].label, 'Book appointment');
});
test('payment recovery offers only Retry payment and keeps benefits in the bill', () => {
  const pricing = design20Pricing('₹2,250', undefined, undefined, true);
  const markup = renderToStaticMarkup(createElement(PaymentDetails, { pricing, mode: 'hospital', busy: false, disabled: false, recovery: true, memberFeedback: '', onDismissMemberFeedback() {}, onSubmit() {} }));
  assert.match(markup, />Retry payment<\/button>/);
  assert.match(markup, /Health credits/);
  assert.doesNotMatch(markup, /Pay at hospital|Skip|Pay later/);
});
test('a held online payment offers retry and home until the slot expires', () => {
  for (const status of ['failed', 'cancelled', 'reserved']) {
    const recovery = { status, seconds: 600, expired: false, busy: false, onRetry() {}, onChooseSlot() {} };
    const render = expired => renderToStaticMarkup(createElement(PendingPaymentActions, { recovery: { ...recovery, expired }, covered: false }));
    const held = render(false);
    assert.equal((held.match(/<button /g) ?? []).length, 1);
    assert.match(held, />Retry payment<\/button>/);
    assert.match(held, /href="\/"[^>]*>Back to home<\/a>/);
    const released = render(true);
    assert.match(released, />Book again<\/button>/);
    assert.match(released, />See other slots<\/button>/);
    assert.doesNotMatch(released, /Retry payment/);
  }
});

for (const scenario of [
  { name: 'optional online payment failed after hospital booking was confirmed', methods: ['online', 'hospital'], confirmed: true, pending: true,
    title: 'Appointment confirmed', actions: ['Retry payment', 'Back to home'], absent: ['Pay online', 'Pay at hospital'] },
  { name: 'online payment failed before confirmation with hospital payment available', methods: ['online', 'hospital'], confirmed: false,
    title: 'Your appointment is reserved', actions: ['Retry payment', 'Pay at hospital'], absent: ['Pay online', 'Back to home'] },
  { name: 'hospital-only booking', methods: ['hospital'], confirmed: true,
    title: 'Appointment confirmed', actions: ['Back to home'], absent: ['Retry payment', 'Pay online', 'Pay at hospital'] },
  { name: 'online-only failed payment', methods: ['online'], confirmed: false,
    title: 'Your appointment is reserved', actions: ['Retry payment', 'Back to home'], absent: ['Pay at hospital', 'Pay online'] },
  { name: 'both methods, hospital payment chosen', methods: ['online', 'hospital'], confirmed: true,
    title: 'Appointment confirmed', actions: ['Pay online', 'Back to home'], absent: ['Retry payment', 'Pay at hospital'] },
  { name: 'online payment completed', methods: ['online', 'hospital'], confirmed: true, payment: 'online',
    title: 'Appointment confirmed', actions: ['Back to home'], absent: ['Retry payment', 'Pay online', 'Pay at hospital'] },
  { name: 'fully covered appointment', methods: ['online'], confirmed: true, payment: 'online', covered: true,
    title: 'Appointment confirmed', actions: ['Back to home'], absent: ['Retry payment', 'Pay online', 'Pay at hospital'] },
  { name: 'online-only reservation expired', methods: ['online'], confirmed: false, expired: true,
    title: 'Slot released', actions: ['Book again', 'See other slots'], absent: ['Retry payment', 'Pay online', 'Pay at hospital'] },
]) {
  test(`outcome actions: ${scenario.name}`, () => {
    const doctor = { ...getDesign20BookingDoctor('dr-1'), paymentMethods: scenario.methods };
    const selection = { doctorId: doctor.id, mode: 'hospital', hospital: doctor.hospital, date: '2026-12-15', time: '01:15 PM' };
    const identity = { method: 'email', value: 'preview@example.com' };
    const draft = {
      version: 1, doctorId: doctor.id, identity, selection,
      patients: [{ id: 'preview-member', patient: patientForIdentity(identity) }], selectedPatientId: 'preview-member',
      payment: scenario.payment ?? (scenario.confirmed ? 'hospital' : 'online'), stage: scenario.confirmed ? 'confirmation' : 'review',
      receipt: scenario.confirmed ? { ref: 'NH-PREVIEW', selection, createdAt: 1796524200000, payment: scenario.payment ?? 'hospital', status: 'confirmed' } : null,
      confirmedPaymentPending: scenario.pending ? 'failed' : undefined,
    };
    const recovery = scenario.confirmed ? undefined : { status: 'failed', seconds: scenario.expired ? 0 : 600, expired: Boolean(scenario.expired), busy: false, allowHospitalPayment: scenario.methods.includes('hospital'), onPayAtHospital() {}, onRetry() {}, onChooseSlot() {} };
    const markup = renderToStaticMarkup(createElement(AppointmentConfirmation8, {
      doctor, draft, pricing: design20Pricing(scenario.covered ? '₹250' : doctor.fee, 'NHCARE10', 'nh-staff', true),
      headingRef: { current: null }, recovery, confirmedRetrySeconds: 600, onPayOnline() {}, onPayAtHospital() {},
    }));
    assert.ok(markup.includes(scenario.title));
    for (const label of scenario.actions) assert.ok(markup.includes(`>${label}</button>`) || markup.includes(`>${label}</a>`), `Missing ${label}`);
    for (const label of scenario.absent) assert.ok(!markup.includes(`>${label}</button>`) && !markup.includes(`>${label}</a>`), `Unexpected ${label}`);
    assert.equal(markup.includes('download="nh-appointment.ics"'), scenario.confirmed);
    if (scenario.pending) {
      assert.match(markup, /data-outcome="confirmed"/);
      assert.doesNotMatch(markup, /countdownPill|to pay online/);
      assert.doesNotMatch(markup, /Your slot is reserved/);
      assert.match(markup, /Online payment not completed/);
      assert.match(markup, /Your appointment is confirmed\. Retry payment or return home\./);
      assert.equal((markup.match(/role="timer"/g) ?? []).length, 0);
    }
    if (scenario.expired) {
      assert.doesNotMatch(markup, /role="timer"|data-booking-receipt|Appointment confirmed/);
    } else if (!scenario.confirmed) {
      assert.ok(!markup.includes('Appointment confirmed'));
      assert.match(markup, /role="timer"/);
      assert.match(markup, /10:00/);
      assert.match(markup, /left to pay/);
      if (scenario.methods.includes('hospital')) assert.match(markup, /choose to pay at the hospital before the timer ends/);
      else assert.match(markup, /to confirm your appointment/);
    }
    if (scenario.confirmed && !scenario.pending) {
      assert.match(markup, /data-outcome="confirmed"/);
      assert.doesNotMatch(markup, /role="timer"/);
    }
    if (scenario.covered) assert.match(markup, /No payment due/);
    else if (scenario.payment === 'online') assert.match(markup, /Paid online/);
    if (!scenario.expired) assert.match(markup, /on this booking!/);
  });
}
test('name, age and gender form a valid member without requesting relationship', () => {
  const identity = {method: 'email', value: 'preview@example.com'};
  const patient = {...patientForIdentity(identity), name: 'Preview Member', age: '25', gender: 'female', relation: 'other'};
  assert.deepEqual(patientErrors(patient, identity), {});
  assert.equal(memberDescription(patient), 'Female · 25 years');
  assert.ok(patientErrors({...patient, age: '121'}, identity).age);
  assert.ok(patientErrors({...patient, gender: ''}, identity).gender);
  assert.ok(patientErrors({...patient, name: ''}, identity).name);
});
test('booking state URLs use the final summary and retain appointment context', () => {
  const draft = { doctorId: 'dr-ashley', selection: {mode: 'hospital', hospital: 'Hospital', date: '2026-12-03'}, stage: 'payment' };
  const url = new URL(design20FlowUrl(draft, '/search/doctors?languages=Kannada'), 'http://localhost');
  assert.equal(url.searchParams.has('summaryDesign'), false);
  assert.equal(url.searchParams.has('confirmationDesign'), false);
  assert.equal(url.searchParams.get('step'), 'payment');
  assert.equal(url.searchParams.get('hospital'), 'Hospital');
  assert.equal(url.searchParams.get('date'), '2026-12-03');
  assert.equal(new URL(url.searchParams.get('returnTo'), 'http://localhost').searchParams.get('languages'), 'Kannada');
});
