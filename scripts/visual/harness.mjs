/**
 * Chrome DevTools Protocol harness — no package dependencies.
 *
 * Node 22 ships a WebSocket client, and Chrome exposes CDP over one, so the
 * whole thing runs on what is already installed. Same constraint as
 * check-tokens.mjs and check-booking-health-boundaries.mjs.
 */
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";

const CHROME = process.env.CHROME_BIN
  || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = Number(process.env.CDP_PORT || 9222);
export const BASE = process.env.VISUAL_BASE || "http://localhost:3110";

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ─────────────────────────── chrome ─────────────────────────── */

async function alive() {
  try {
    const r = await fetch(`http://127.0.0.1:${PORT}/json/version`,
      { signal: AbortSignal.timeout(1200) });
    return r.ok;
  } catch { return false; }
}

export async function launchChrome() {
  if (await alive()) return null;
  if (!existsSync(CHROME)) throw new Error(`Chrome not found at ${CHROME} — set CHROME_BIN`);
  const proc = spawn(CHROME, [
    "--headless", "--disable-gpu", "--hide-scrollbars",
    "--force-color-profile=srgb",           // stop per-display colour drift
    "--disable-lcd-text",                   // subpixel AA varies by machine
    "--font-render-hinting=none",
    "--deterministic-mode",
    `--remote-debugging-port=${PORT}`,
    "--user-data-dir=/tmp/nh-visual-chrome",
    "about:blank",
  ], { stdio: "ignore", detached: true });
  proc.unref();
  for (let i = 0; i < 40; i++) { if (await alive()) return proc; await sleep(250); }
  throw new Error("Chrome did not expose CDP in time");
}

export async function connect() {
  const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
  const page = list.find((t) => t.type === "page")
    || await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`)).json();
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0; const pending = new Map();
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  });
  await new Promise((r) => ws.addEventListener("open", r));
  const send = (method, params = {}) => new Promise((res, rej) => {
    const i = ++id;
    pending.set(i, (m) => m.error ? rej(new Error(`${method}: ${m.error.message}`)) : res(m.result));
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  await send("Page.enable"); await send("Runtime.enable");
  return { send, close: () => ws.close() };
}

/* ───────────────────────── determinism ─────────────────────────
 * Without this every run diffs against itself: Framer animations land
 * mid-flight, videos sit on a different frame, and four interval-driven
 * rotators show whichever index the clock reached.
 */
const FREEZE = `
(() => {
  const css = document.createElement('style');
  css.id = '__visual_freeze';
  css.textContent = \`*,*::before,*::after{
    animation-duration:0s!important;animation-delay:0s!important;
    animation-iteration-count:1!important;animation-play-state:paused!important;
    transition-duration:0s!important;transition-delay:0s!important;
    caret-color:transparent!important;scroll-behavior:auto!important}\`;
  document.head.appendChild(css);

  // Videos: pin to the first frame. Autoplay otherwise decides the diff.
  const pinVideos = () => document.querySelectorAll('video').forEach(v => {
    try { v.pause(); v.autoplay = false; v.currentTime = 0; v.removeAttribute('autoplay'); } catch {}
  });
  pinVideos();
  new MutationObserver(pinVideos).observe(document.documentElement,
    { childList: true, subtree: true });

  // Rotators advance on setInterval; neutralising it pins every one to index 0.
  window.setInterval = () => 0;

  // Lenis drives scroll position; let scrollIntoView win instead.
  try { window.__lenis?.stop?.(); } catch {}
})()`;

/* ─────────────────────────── capture ─────────────────────────── */

export async function gotoFrozen(cdp, urlPath, vp, settle) {
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: !!vp.mobile,
  });
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" },
               { name: "prefers-color-scheme", value: "light" }],
  });
  // Freeze before first paint, and again after hydration replaces the tree.
  // Registered once per session: re-registering stacks a fresh copy, and its
  // MutationObserver, on every navigation.
  if (!cdp.__frozen) {
    await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: FREEZE });
    cdp.__frozen = true;
  }
  await cdp.send("Page.navigate", { url: BASE + urlPath });
  await sleep(settle);
  await cdp.send("Runtime.evaluate", { expression: FREEZE });
  await cdp.send("Runtime.evaluate", {
    awaitPromise: true,
    expression: "document.fonts ? document.fonts.ready.then(()=>true) : true",
  });
  await sleep(250);
}

/** Scroll the element into view so whileInView reveals fire, apply the state,
 *  and return its page-coordinate box. */
export async function placeElement(cdp, selector, state) {
  const r = await cdp.send("Runtime.evaluate", {
    awaitPromise: true, returnByValue: true, expression: `
    (async () => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return null;
      window.scrollTo(0, 0);                       // known origin every time
      await new Promise(r => setTimeout(r, 120));
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
      window.dispatchEvent(new Event('scroll'));
      await new Promise(r => setTimeout(r, 900));
      await Promise.race([
        Promise.all([...document.images].filter(i => !i.complete)
          .map(i => i.decode().catch(() => {}))),
        new Promise(r => setTimeout(r, 2500)),     // a stalled image must not hang the run
      ]);
      await new Promise(r => setTimeout(r, 200));
      ${state === "focus" ? `
      const f = el.matches('a,button,input,[tabindex]') ? el
        : el.querySelector('a,button,input,[tabindex]');
      if (f) f.focus({ preventScroll: true });` : ""}
      const b = el.getBoundingClientRect();
      return { x: b.x + scrollX, y: b.y + scrollY, w: b.width, h: b.height,
               cx: b.x + b.width / 2, cy: b.y + b.height / 2 };
    })()` });
  return r.result?.value ?? null;
}

export async function shoot(cdp, box, { state, pad = 8 }) {
  if (state === "hover") {
    // Only real input sets CSS :hover; synthetic events do not.
    await cdp.send("Input.dispatchMouseEvent",
      { type: "mouseMoved", x: box.cx, y: box.cy, buttons: 0 });
    await sleep(350);
  }
  // Components call video.play() on hover, after the initial freeze ran.
  // Re-pin right before the shot, or the diff is just a different frame.
  await cdp.send("Runtime.evaluate", { expression: `
    document.querySelectorAll('video').forEach(v => {
      try { v.pause(); v.currentTime = 0; } catch {} });` });
  await sleep(220);

  const clip = { x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad),
                 width: box.w + pad * 2, height: box.h + pad * 2, scale: 1 };
  const { data } = await cdp.send("Page.captureScreenshot",
    { format: "png", clip, captureBeyondViewport: true });
  return Buffer.from(data, "base64");
}

export function save(dir, name, buf) {
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${name}.png`);
  writeFileSync(file, buf);
  return file;
}

/* ──────────────────────────── diff ────────────────────────────
 * Decoding PNG in pure JS would mean a dependency; the headless Chrome we
 * are already driving has a canvas, so the comparison happens there.
 */
export async function diff(cdp, aB64, bB64, tolerance = 8) {
  const r = await cdp.send("Runtime.evaluate", {
    awaitPromise: true, returnByValue: true, expression: `
    (async () => {
      const load = src => new Promise((res, rej) => {
        const i = new Image(); i.onload = () => res(i); i.onerror = rej;
        i.src = 'data:image/png;base64,' + src; });
      const [a, b] = await Promise.all([load(${JSON.stringify(aB64)}),
                                        load(${JSON.stringify(bB64)})]);
      if (a.width !== b.width || a.height !== b.height)
        return { sizeChanged: true, a: [a.width, a.height], b: [b.width, b.height] };
      const W = a.width, H = a.height;
      const cv = w => { const c = new OffscreenCanvas(W, H);
        const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(w, 0, 0); return x.getImageData(0, 0, W, H).data; };
      const pa = cv(a), pb = cv(b);
      let changed = 0; let minX = W, minY = H, maxX = 0, maxY = 0;
      for (let i = 0; i < pa.length; i += 4) {
        const d = Math.abs(pa[i]-pb[i]) + Math.abs(pa[i+1]-pb[i+1])
                + Math.abs(pa[i+2]-pb[i+2]) + Math.abs(pa[i+3]-pb[i+3]);
        if (d > ${tolerance}) {
          changed++;
          const p = i / 4, x = p % W, y = (p / W) | 0;
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      }
      return { sizeChanged: false, changed, total: W * H,
               pct: +(changed / (W * H) * 100).toFixed(3),
               box: changed ? [minX, minY, maxX - minX + 1, maxY - minY + 1] : null };
    })()` });
  return r.result.value;
}
