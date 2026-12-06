"use client";

import {
  useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore,
  type CSSProperties, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type RefObject,
} from "react";
import { useReducedMotion } from "framer-motion";

export type FabSide = "left" | "right";
type FabPosition = { side: FabSide; bottom: number | null };
type Vec = { x: number; y: number };
type DragSession = {
  id: number; x: number; y: number;
  /** Translate it already had when grabbed (mid-glide), so it never jumps. */
  base: Vec;
  rect: DOMRect; grip: Vec;
  moved: boolean; dx: number; dy: number;
  limits: { top: number; bottom: number; half: number } | null;
};

/** Below this travel a press stays a tap, so calling always works first time. */
const DRAG_THRESHOLD = 8;

// Position lives in localStorage, so it is remembered on refresh, on coming
// back from any page, in new tabs and across visits. It holds only a side and
// a pixel offset — nothing sensitive — and CSS re-clamps it into the safe band
// on whatever screen it is restored to, so a stale value can never misplace it.
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(listener => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  // Moved in another tab: follow it here too.
  if (listeners.size === 1) window.addEventListener("storage", notify);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", notify);
  };
};
function readRaw(key: string) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}
function save(key: string, value: FabPosition) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked: position just won't persist */ }
  notify();
}
function parse(raw: string | null, fallback: FabSide): FabPosition {
  if (raw) {
    try {
      const value = JSON.parse(raw) as Partial<FabPosition>;
      const sideOk = value.side === "left" || value.side === "right";
      const bottomOk = value.bottom === null || (typeof value.bottom === "number" && Number.isFinite(value.bottom));
      if (sideOk && bottomOk) return value as FabPosition;
    } catch { /* fall through to the default */ }
  }
  return { side: fallback, bottom: null };
}
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

// ── Sticky-content guard rails ────────────────────────────────────────────
// Rather than hard-coding header heights, measure what is actually pinned to
// the top (navbar, sticky search and filter row) and bottom (a docked booking
// CTA) right now, and keep the button in the band between them. Sticky page
// chrome that is neither a <header> nor a <nav> opts in with data-fab-guard.
const GUARD_CANDIDATES = "header, nav, [data-docked], [data-fab-guard]";
type Guards = { top: number; bottom: number };
function measureGuards(self: HTMLElement): Guards {
  const vh = window.innerHeight;
  const guards: Guards = { top: 0, bottom: 0 };
  document.querySelectorAll<HTMLElement>(GUARD_CANDIDATES).forEach(element => {
    if (element.contains(self) || self.contains(element)) return;
    // Sheets and dialogs cover the page anyway; their headers are not page chrome.
    if (element.closest('dialog, [role="dialog"], [aria-modal="true"], [hidden], [inert]')) return;
    // Internal design-review switchers are not page content.
    if (element.matches("[data-listing-preview]")) return;
    const style = getComputedStyle(element);
    if (style.position !== "fixed" && style.position !== "sticky") return;
    if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return;
    const rect = element.getBoundingClientRect();
    if (!rect.width || !rect.height || rect.bottom <= 0 || rect.top >= vh) return;
    // Opted-in chrome (e.g. the sticky search + filter row) is a hard limit
    // wherever it sits — before it sticks, once it sticks, on short or
    // landscape screens — so the button never rises above it.
    if (element.hasAttribute("data-fab-guard")) {
      if (element.dataset.fabGuard === "bottom") guards.bottom = Math.max(guards.bottom, vh - rect.top);
      else guards.top = Math.max(guards.top, rect.bottom);
      return;
    }
    if (rect.top < vh / 3 && rect.bottom < vh / 2) guards.top = Math.max(guards.top, rect.bottom);
    else if (rect.bottom >= vh - 2 && rect.top > vh / 2) guards.bottom = Math.max(guards.bottom, vh - rect.top);
  });
  return guards;
}

/** How long the page must stop scrolling before the button grows back. */
const SCROLL_IDLE_MS = 180;
// Inline transitions always keep the scroll scale animated; the glide adds
// transform on top. Plain strings of tokens: CSS resolves the var()s.
const KEEP_SCALE = "scale var(--duration-moderate) var(--ease-spring)";
const GLIDE = `transform var(--duration-slow) var(--ease-spring), ${KEEP_SCALE}`;

/** A limit moving further than this in one step is a jump: glide, don't snap. */
const GUARD_JUMP = 24;

/**
 * FLIP glide: the element has just moved by layout; start it visually where
 * it was (dx, dy) and spring to its new place. Returns false if skipped.
 */
function glideFrom(element: HTMLElement, dx: number, dy: number, gliding: { current: boolean }) {
  if (!dx && !dy) return false;
  element.style.transition = KEEP_SCALE;
  element.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  element.getBoundingClientRect(); // commit the start frame before animating
  element.style.transition = GLIDE;
  element.style.transform = "";
  gliding.current = true;
  // Only the glide ending clears it: a scale transition ending mid-glide
  // (the user scrolled) must not cut the glide short.
  const done = (event: TransitionEvent) => {
    if (event.target !== element || event.propertyName !== "transform") return;
    element.style.transition = "";
    gliding.current = false;
    element.removeEventListener("transitionend", done);
  };
  element.addEventListener("transitionend", done);
  return true;
}

/** Centre of the visible grip (the call chip), the point that follows the finger. */
function gripCentre(element: HTMLElement): { x: number; y: number } {
  const rect = (element.querySelector<HTMLElement>("[data-fab-grip]") ?? element).getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}
/** Current translate of an element mid-transition, so a grab can freeze it. */
function liveTranslate(element: HTMLElement): { x: number; y: number } {
  const transform = getComputedStyle(element).transform;
  if (!transform || transform === "none") return { x: 0, y: 0 };
  const matrix = new DOMMatrixReadOnly(transform);
  return { x: matrix.m41, y: matrix.m42 };
}

/**
 * Lets a floating call button be dragged anywhere and snap to the nearer
 * side edge on release. Guard rails: a tap still dials; the button stays in
 * the band between sticky top content (header, search, filters) and any
 * docked bottom CTA, and is pushed clear of either as they appear; position
 * is re-clamped in CSS on resize; reduced motion skips the glide.
 *
 * Motion: no jerks even when flung fast. A grab mid-glide freezes the button
 * where it is; limits are measured once per drag, not per move; the grip
 * (call chip) is measured exactly, so the glide lands without a nudge; and a
 * release onto the other side swaps layout while still a circle, with
 * transitions off for that one frame, before morphing into the new tab.
 */
export function useEdgeSnapDrag<T extends HTMLElement>(
  ref: RefObject<T | null>,
  { storageKey, defaultSide, axis = "both", active = true, movable = true, onDragStart }: {
    storageKey: string; defaultSide: FabSide;
    /** False: fixed in place (no drag, no saved position); keeps scroll scale
        and the sticky-content guard rails. Don't spread `handlers` then. */
    movable?: boolean;
    /** "y": slide along the edge it is docked to, never across the screen. */
    axis?: "both" | "y";
    /** False while the button is not rendered (e.g. before a portal mounts). */
    active?: boolean;
    onDragStart?: () => void;
  },
) {
  const reduceMotion = useReducedMotion();
  const raw = useSyncExternalStore(subscribe, () => readRaw(storageKey), () => null);
  const { side, bottom } = movable ? parse(raw, defaultSide) : { side: defaultSide, bottom: null };
  const [dragging, setDragging] = useState(false);
  /** "circle": released, still round; "swap": released onto the other side. */
  const [settling, setSettling] = useState<false | "circle" | "swap">(false);
  const [scrolling, setScrolling] = useState(false);
  const [snaps, setSnaps] = useState(0);
  /** Completed drags; keys the icon so it rings each time it is dropped. */
  const [landings, setLandings] = useState(0);
  /** False until the saved position has painted: no flash at the default
      spot, and no animated sweep from it to the restored side. */
  const [restored, setRestored] = useState(false);
  const session = useRef<DragSession | null>(null);
  const suppressClick = useRef(false);
  const releasedAt = useRef<{ x: number; y: number } | null>(null);
  const guards = useRef<Guards>({ top: 0, bottom: 0 });
  const gliding = useRef(false);
  const reduceRef = useRef(reduceMotion);
  useEffect(() => { reduceRef.current = reduceMotion; }, [reduceMotion]);

  // Track sticky content and expose it to CSS as --guard-top / --guard-bottom,
  // which the button's bottom clamp() uses. At most one measurement a frame.
  useEffect(() => {
    const element = ref.current;
    if (!active || !element) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const next = measureGuards(element);
      const previous = guards.current;
      if (next.top === previous.top && next.bottom === previous.bottom) return;
      guards.current = next;
      const before = element.getBoundingClientRect().top;
      element.style.setProperty("--guard-top", `${Math.round(next.top)}px`);
      element.style.setProperty("--guard-bottom", `${Math.round(next.bottom)}px`);
      // A limit that jumps (a docked CTA appears or leaves, a row pins) would
      // snap the button; glide it instead. Small per-frame changes while the
      // page scrolls just track, which already reads as smooth.
      const jumped = next.bottom !== previous.bottom || Math.abs(next.top - previous.top) > GUARD_JUMP;
      if (!jumped || reduceRef.current || session.current || gliding.current || element.style.transform) return;
      glideFrom(element, 0, before - element.getBoundingClientRect().top, gliding);
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // A docked CTA appearing, a sheet opening or a header hiding. Not "style":
    // this effect writes style itself.
    const mutations = new MutationObserver(schedule);
    mutations.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-docked", "data-obscured", "hidden", "open", "class"] });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mutations.disconnect();
    };
  }, [active, ref]);

  // Reveal once the restored position has painted (two frames after mount).
  useEffect(() => {
    if (!active) return;
    let frame = window.requestAnimationFrame(() => { frame = window.requestAnimationFrame(() => setRestored(true)); });
    return () => window.cancelAnimationFrame(frame);
  }, [active]);

  // Scale down a touch while the page scrolls; restore once it rests.
  useEffect(() => {
    if (!active) return;
    let idle: number | undefined;
    const onScroll = () => {
      setScrolling(true);
      window.clearTimeout(idle);
      idle = window.setTimeout(() => setScrolling(false), SCROLL_IDLE_MS);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); window.clearTimeout(idle); };
  }, [active]);

  // Release: glide from where the finger let go to the snapped edge (FLIP),
  // then — a frame later — let the circle morph back into the edge tab.
  useLayoutEffect(() => {
    const element = ref.current;
    const from = releasedAt.current;
    releasedAt.current = null;
    if (!element || !from) return;
    let frame = 0;
    if (!reduceMotion) {
      const to = gripCentre(element);
      glideFrom(element, from.x - to.x, from.y - to.y, gliding);
    }
    // Two frames: the swapped layout paints as a circle first, then morphs.
    frame = window.requestAnimationFrame(() => { frame = window.requestAnimationFrame(() => setSettling(false)); });
    return () => window.cancelAnimationFrame(frame);
  }, [snaps, reduceMotion, ref]);

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    suppressClick.current = false;
    const element = ref.current;
    if (!event.isPrimary || event.button !== 0 || !element) return;
    // Grabbed mid-glide: freeze exactly where it is on screen, transitions off,
    // so the finger takes over without a jump or a lagging catch-up.
    const base = liveTranslate(element);
    element.style.transition = KEEP_SCALE;
    gliding.current = false;
    element.style.transform = base.x || base.y ? `translate3d(${base.x}px, ${base.y}px, 0)` : "";
    session.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY, base,
      rect: element.getBoundingClientRect(), grip: gripCentre(element),
      moved: false, dx: 0, dy: 0, limits: null,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = session.current;
    const element = ref.current;
    if (!drag || !element || event.pointerId !== drag.id) return;
    const rawDx = event.clientX - drag.x;
    const rawDy = event.clientY - drag.y;
    if (!drag.moved) {
      if (Math.hypot(rawDx, rawDy) < DRAG_THRESHOLD) return;
      drag.moved = true;
      // Limits once per drag: no style reads on every move.
      const styles = getComputedStyle(element);
      const px = (name: string) => parseFloat(styles.getPropertyValue(name)) || 0;
      const edge = px("--space-16");
      drag.limits = {
        top: Math.max(guards.current.top, px("--nav-height")) + edge,
        bottom: window.innerHeight - guards.current.bottom - edge,
        half: drag.rect.height / 2,
      };
      setDragging(true);
      setSettling(false);
      onDragStart?.();
    }
    const { top, bottom, half } = drag.limits!;
    // Keep the grip on screen, below sticky top content, above a docked CTA.
    drag.dx = axis === "y" ? 0 : clamp(rawDx, half - drag.grip.x, window.innerWidth - half - drag.grip.x);
    drag.dy = clamp(rawDy, top + half - drag.grip.y, bottom - half - drag.grip.y);
    element.style.transform = `translate3d(${drag.base.x + drag.dx}px, ${drag.base.y + drag.dy}px, 0)`;
  };

  const finish = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = session.current;
    const element = ref.current;
    if (!drag || event.pointerId !== drag.id) return;
    session.current = null;
    if (!element) return;
    if (!drag.moved) {
      // A tap: settle any frozen glide back into place and let the link dial.
      if (drag.base.x || drag.base.y) { releasedAt.current = drag.grip; setSnaps(count => count + 1); }
      element.style.transform = "";
      return;
    }
    suppressClick.current = true;
    // Where the grip really is on screen now — exact even if a scroll scale
    // was still settling when it was grabbed.
    const { x, y } = gripCentre(element);
    const nextSide: FabSide = axis === "y" ? side : x < window.innerWidth / 2 ? "left" : "right";
    releasedAt.current = { x, y };
    element.style.transform = "";
    setDragging(false);
    setSettling(nextSide === side ? "circle" : "swap");
    setSnaps(count => count + 1);
    setLandings(count => count + 1);
    setLandings(count => count + 1);
    save(storageKey, { side: nextSide, bottom: Math.round(window.innerHeight - (y + element.offsetHeight / 2)) });
  };

  // A drag ends with a click on the link; swallow it so moving never dials.
  const onClickCapture = (event: ReactMouseEvent<HTMLElement>) => {
    if (!suppressClick.current) return;
    suppressClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  const style = (bottom === null ? {} : { "--fab-bottom": `${bottom}px` }) as CSSProperties;

  return {
    side,
    dragging,
    /** Bumps on every drop: key the icon with it to ring as it lands. */
    landings,
    /** Round: held, or for the frame after release. */
    round: dragging || Boolean(settling),
    /** Spread on the fixed element: drives shape, motion and scroll scale in CSS. */
    attributes: {
      "data-side": side,
      "data-dragging": dragging || undefined,
      // Round while held and for a frame after release.
      "data-circle": dragging || settling ? true : undefined,
      // Layout swapped sides this frame: change shape without animating.
      "data-snap": settling === "swap" || !restored || undefined,
      // Saved position not painted yet: keep it out of sight for those frames.
      "data-restoring": !restored || undefined,
      "data-scrolling": (scrolling && !dragging) || undefined,
      style,
    },
    handlers: {
      onPointerDown, onPointerMove, onPointerUp: finish, onPointerCancel: finish, onClickCapture,
      // Links are natively draggable on desktop; that would hijack the gesture.
      onDragStart: (event: ReactMouseEvent<HTMLElement>) => event.preventDefault(),
      draggable: false,
    },
  };
}
