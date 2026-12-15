import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import ts from "typescript";

const placementUrl = new URL("../src/features/booking/designA/placement.ts", import.meta.url);
const sizingUrl = new URL("../src/features/booking/designA/sizing.ts", import.meta.url);
registerHooks({
  load(url, context, nextLoad) {
    if (url === placementUrl.href || url === sizingUrl.href) {
      return { format: "module", shortCircuit: true, source: ts.transpileModule(readFileSync(new URL(url), "utf8"), {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      }).outputText };
    }
    return nextLoad(url, context);
  },
});

const { expandedBookingPlacement } = await import(placementUrl.href);
const { bookingPanelHeight, mobileBookingPanelHeight } = await import(sizingUrl.href);
const gutter = 16;

test("mobile sheets open fully and can deliberately collapse without exceeding the viewport", () => {
  for (const available of [280, 536, 780]) {
    assert.equal(mobileBookingPanelHeight(240, available), available);
    const collapsed = mobileBookingPanelHeight(240, available, false);
    assert.ok(collapsed >= Math.min(240, available));
    assert.ok(collapsed >= available * 0.7);
    assert.ok(collapsed <= available);
    assert.equal(mobileBookingPanelHeight(240, available, true), available);
  }
  assert.equal(mobileBookingPanelHeight(240, 0), 0);
});

test("an expanded mobile sheet fills safe viewport space and survives viewport shrinking", () => {
  for (const viewport of [360, 568, 812, 900]) {
    const available = viewport - gutter * 2 - 34;
    const expanded = bookingPanelHeight(560, available, true);
    assert.equal(expanded + gutter * 2 + 34, viewport);
    assert.ok(expanded >= bookingPanelHeight(560, available));
  }
  assert.equal(bookingPanelHeight(560, 0, true), 0);
});

test("a revealed desktop card respects the sticky toolbar clearance", () => {
  const result = expandedBookingPlacement({ left: 384, top: 80, width: 320, height: 560 },
    { width: 1440, height: 900 }, { width: 896, height: 560 }, gutter,
    { left: 384, width: 1008 }, undefined, 200);
  assert.equal(result.top, 200);
  assert.equal(result.height, 560);
  assert.ok(result.top + result.height <= 884);
});

test("video height is independent of whether it was opened directly or switched from hospital", () => {
  const source = 611;
  const available = 700;
  assert.equal(bookingPanelHeight(source, available), source);
  const switchedVideo = bookingPanelHeight(source, available);
  const reopenedVideo = bookingPanelHeight(source, available);
  assert.equal(switchedVideo, reopenedVideo);
  assert.equal(reopenedVideo, source);
  assert.equal(bookingPanelHeight(source, available), source);
});

test("hospital expansion retains the measured default-card height even when content is taller", () => {
  assert.equal(bookingPanelHeight(551, 900), 551);
});

test("long content cannot enlarge the source card and still respects short viewports", () => {
  {
    assert.equal(bookingPanelHeight(611, 800), 611);
    assert.equal(bookingPanelHeight(611, 568), 568);
    assert.equal(bookingPanelHeight(611, 0), 0);
  }
});

test("the first card expands from its left edge without covering the filters", () => {
  const source = { left: 384, top: 160, width: 320, height: 560 };
  const results = { left: 384, width: 1008 };
  const result = expandedBookingPlacement(source, { width: 1440, height: 1000 }, { width: 896, height: 500 }, gutter, results);
  assert.equal(result.left, source.left);
  assert.equal(result.width, 896);
  assert.equal(result.edge, "left");
  assert.equal(result.top, source.top);
  assert.equal(result.height, source.height);
  assert.ok(result.left >= results.left);
  assert.ok(result.left + result.width <= results.left + results.width);
});

test("the rightmost card expands from its right edge", () => {
  const source = { left: 1072, top: 160, width: 320, height: 560 };
  const results = { left: 384, width: 1008 };
  const result = expandedBookingPlacement(source, { width: 1440, height: 900 }, { width: 896, height: 500 }, gutter, results);
  assert.equal(result.left + result.width, source.left + source.width);
  assert.equal(result.edge, "right");
  assert.equal(result.width, 896);
  assert.ok(result.left >= results.left);
});

test("a middle card expands equally left and right around its own centre", () => {
  const source = { left: 728, top: 160, width: 320, height: 560 };
  const results = { left: 384, width: 1008 };
  const result = expandedBookingPlacement(source, { width: 1440, height: 900 }, { width: 896, height: 500 }, gutter, results);
  assert.equal(result.edge, "center");
  assert.equal(result.width, 896);
  assert.equal(result.left, 440);
  assert.equal(source.left - result.left, result.left + result.width - (source.left + source.width));
  assert.equal(result.top, source.top);
  assert.equal(result.height, source.height);

  const shifted = { ...source, left: source.left + 16 };
  const centred = expandedBookingPlacement(shifted, { width: 1440, height: 900 }, { width: 896, height: 500 }, gutter, results);
  assert.equal(centred.edge, "center");
  assert.equal(centred.left, result.left + 16);
  assert.equal(centred.width, result.width);
});

test("interior cards in wider grids remain symmetric and never cross the filter boundary", () => {
  const results = { left: 384, width: 1344 };
  for (const left of [728, 1072]) {
    const source = { left, top: 160, width: 312, height: 560 };
    const result = expandedBookingPlacement(source, { width: 1800, height: 900 }, { width: 1200, height: 500 }, gutter, results);
    assert.equal(result.edge, "center");
    assert.equal(result.left + result.width / 2, source.left + source.width / 2);
    assert.ok(result.left < source.left);
    assert.ok(result.left + result.width > source.left + source.width);
    assert.ok(result.left >= results.left);
    assert.ok(result.left + result.width <= results.left + results.width);
  }
});

test("content grows upward while preserving the bottom and horizontal anchor", () => {
  const source = { left: 384, top: 350, width: 320, height: 560 };
  const viewport = { width: 1440, height: 800 };
  const results = { left: 384, width: 1008 };
  const hospital = expandedBookingPlacement(source, viewport, { width: 896, height: 600 }, gutter, results);
  const video = expandedBookingPlacement(source, viewport, { width: 896, height: 400 }, gutter, results);
  assert.equal(hospital.top + hospital.height, video.top + video.height);
  assert.equal(hospital.left, video.left);
  assert.equal(hospital.width, video.width);
  assert.equal(hospital.height, 600);
  assert.equal(video.height, source.height);
  assert.equal(hospital.top, video.top - 40);
});

test("a narrow results grid constrains expansion even on a wide viewport", () => {
  const results = { left: 700, width: 500 };
  const source = { left: 700, top: 120, width: 500, height: 560 };
  const result = expandedBookingPlacement(source, { width: 1600, height: 900 }, { width: 896, height: 500 }, gutter, results);
  assert.equal(result.left, results.left);
  assert.equal(result.width, results.width);
  assert.equal(result.edge, "left");
});

test("top and lower-row sources keep close and Continue inside the viewport", () => {
  const viewport = { width: 1024, height: 768 };
  const panel = { width: 896, height: 500 };
  const above = expandedBookingPlacement({ left: 80, top: -400, width: 420, height: 560 }, viewport, panel, gutter);
  const below = expandedBookingPlacement({ left: 80, top: 1800, width: 420, height: 560 }, viewport, panel, gutter);
  assert.equal(above.top, gutter);
  assert.equal(below.top + below.height, viewport.height - gutter);
});

test("mobile and short viewports reserve safe gutters without negative placement", () => {
  for (const width of [320, 375, 768, 1024, 1440]) {
    for (const height of [360, 568, 900]) {
      const viewport = { width, height };
      const result = expandedBookingPlacement({ left: width - 320, top: height - 120, width: 288, height: 560 }, viewport, { width: 896, height: 640 }, gutter);
      assert.ok(result.left >= gutter);
      assert.ok(result.top >= gutter);
      assert.ok(result.left + result.width <= width - gutter);
      assert.ok(result.top + result.height <= height - gutter);
      assert.equal(result.height, Math.min(640, height - gutter * 2));
    }
  }
});

test("results that extend beyond the viewport are intersected with its safe edges", () => {
  const viewport = { width: 375, height: 568 };
  const result = expandedBookingPlacement({ left: -24, top: 80, width: 420, height: 560 }, viewport,
    { width: 896, height: 640 }, gutter, { left: -24, width: 420 });
  assert.equal(result.left, gutter);
  assert.equal(result.width, viewport.width - gutter * 2);
  assert.equal(result.height, viewport.height - gutter * 2);
  assert.equal(result.top, gutter);
});

test("mobile expansion stays docked to the bottom regardless of source scroll position", () => {
  for (const width of [320, 375, 430]) {
    for (const top of [-600, 80, 1600]) {
      const viewport = { width, height: 900 };
      const result = expandedBookingPlacement({ left: 24, top, width: width - 48, height: 560 }, viewport,
        { width: 896, height: 560 }, gutter, { left: 24, width: width - 48 }, { bottomInset: gutter });
      assert.equal(result.left, gutter);
      assert.equal(result.width, width - gutter * 2);
      assert.equal(result.top + result.height, viewport.height - gutter);
    }
  }
});

test("mobile docking reserves home-indicator space and fits short viewports", () => {
  for (const height of [360, 568, 900]) {
    const bottomInset = gutter + 34;
    const result = expandedBookingPlacement({ left: 24, top: 120, width: 327, height: 600 }, { width: 375, height },
      { width: 896, height: 600 }, gutter, undefined, { bottomInset });
    assert.equal(result.top + result.height, height - bottomInset);
    assert.ok(result.top >= gutter);
    assert.equal(result.height, Math.min(600, height - gutter - bottomInset));
  }
});


test("taller content keeps all three column anchors and the exact visible source bottom", () => {
  const results = { left: 384, width: 1008 };
  for (const [left, edge] of [[384, "left"], [728, "center"], [1072, "right"]]) {
    const source = { left, top: 220, width: 320, height: 560 };
    const result = expandedBookingPlacement(source, { width: 1440, height: 1000 }, { width: 896, height: 720 }, gutter, results);
    assert.equal(result.height, 720);
    assert.equal(result.top + result.height, source.top + source.height);
    assert.equal(result.width, 896);
    assert.equal(result.edge, edge);
    if (edge === "left") assert.equal(result.left, source.left);
    if (edge === "right") assert.equal(result.left + result.width, source.left + source.width);
    if (edge === "center") assert.equal(result.left + result.width / 2, source.left + source.width / 2);
  }
});
