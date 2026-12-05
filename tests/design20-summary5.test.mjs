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
const { design20FlowUrl } = await import('../src/features/booking/design20/model.ts');
const { default: PaymentDetails } = await import('../src/features/booking/design20/summary5/PaymentDetails.tsx');
const { default: PendingPaymentActions } = await import('../src/features/booking/design20/confirmation8/PendingPaymentActions.tsx');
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
test('a held online payment offers a single retry until the slot expires', () => {
  for (const status of ['failed', 'cancelled', 'reserved']) {
    const recovery = { status, seconds: 600, expired: false, busy: false, onRetry() {}, onChooseSlot() {} };
    const render = expired => renderToStaticMarkup(createElement(PendingPaymentActions, { recovery: { ...recovery, expired }, covered: false }));
    const held = render(false);
    assert.equal((held.match(/<button /g) ?? []).length, 1);
    assert.match(held, />Retry payment<\/button>/);
    const released = render(true);
    assert.match(released, />Book again<\/button>/);
    assert.match(released, />See other slots<\/button>/);
    assert.doesNotMatch(released, /Retry payment/);
  }
});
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
