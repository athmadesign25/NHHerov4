"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type Lenis from "lenis";
import useMouseDragScroll from "@/components/ui/useMouseDragScroll";
import { duration, ease } from "@/lib/motion";
import { DETAIL_WHITE_PAGE_VARS } from "@/lib/useHeroShrink";
import procedure from "@/app/procedures/[slug]/ProcedureDetail.module.css";
import styles from "./ProfileSectionPicker.module.css";

export interface ProfileSectionNavigation {
  navigate: (section: string, keyboard: boolean) => void;
}

export default function ProfileSectionPicker({ sections, tone = "light", indexView = false, indexAccessory, label = "Doctor profile sections", className, ref }: { sections: string[][]; indexView?: boolean; indexAccessory?: React.ReactNode; label?: string; tone?: "light" | "dark"; className?: string; ref?: Ref<ProfileSectionNavigation> }) {
  const [active, setActive] = useState(sections[0]?.[0] ?? "");
  const [edges, setEdges] = useState({ overflow: false, start: false, end: false });
  const [navHidden, setNavHidden] = useState(false);
  const [pinned, setPinned] = useState(false);
  const navHiddenRef = useRef(false);
  const rail = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  const refreshActive = useRef<() => void>(() => {});
  const locked = useRef<string | null>(null);
  const unlockTimer = useRef<number | undefined>(undefined);
  const settleFrame = useRef(0);
  const cancelNativeScrollEnd = useRef<() => void>(() => {});
  const reduced = useReducedMotion();
  const sectionKey = sections.map(section => section[0]).join("|");
  useMouseDragScroll(rail, sectionKey);
  const measureEdges = () => {
    const element = rail.current;
    if (element) setEdges({
      // Measure against the whole track, so reserved arrow gutters cannot
      // themselves keep overflow enabled after the viewport grows.
      overflow: element.scrollWidth > (element.parentElement?.clientWidth ?? element.clientWidth) + 1,
      start: element.scrollLeft > 1,
      end: element.scrollLeft + element.clientWidth < element.scrollWidth - 1,
    });
  };
  const offset = () => {
    if (!nav.current) return 0;
    const style = getComputedStyle(nav.current);
    const inset = indexView && !nav.current.offsetHeight
      ? document.querySelector<HTMLElement>("[data-site-nav]")?.offsetHeight ?? 0
      : parseFloat(style.top);
    return inset + (indexView ? 0 : nav.current.offsetHeight) + parseFloat(style.getPropertyValue("--profile-anchor-gap"));
  };
  const cancelNavigation = useCallback(() => {
    clearTimeout(unlockTimer.current);
    cancelAnimationFrame(settleFrame.current);
    cancelNativeScrollEnd.current();
    locked.current = null;
    nav.current?.removeAttribute("data-profile-navigating");
  }, []);
  useEffect(() => {
    const navbar = document.querySelector("[data-site-nav]");
    if (!navbar) return;
    const sync = () => {
      navHiddenRef.current = navbar.getAttribute("data-nav-hidden") === "true";
      setNavHidden(navHiddenRef.current);
      const surface = nav.current?.parentElement;
      surface?.style.setProperty("--profile-nav-height", `${navbar.getBoundingClientRect().height}px`);
      surface?.style.setProperty("--profile-nav-offset", navHiddenRef.current ? "0px" : "var(--profile-nav-height)");
      refreshActive.current();
    };
    const observer = new MutationObserver(sync);
    observer.observe(navbar, { attributes: true, attributeFilter: ["data-nav-hidden"] });
    const resize = new ResizeObserver(sync);
    resize.observe(navbar);
    sync();
    return () => { observer.disconnect(); resize.disconnect(); };
  }, []);
  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      measureEdges();
      nav.current?.parentElement?.style.setProperty("--profile-picker-height", `${indexView ? 0 : nav.current.offsetHeight}px`);
    });
    observer.observe(element);
    if (nav.current) observer.observe(nav.current);
    measureEdges();
    return () => observer.disconnect();
  }, [sectionKey, indexView]);
  useEffect(() => {
    const ids = sectionKey.split("|");
    let frame = 0;
    const update = () => {
      frame = 0;
      if (nav.current) {
        const navbarBottom = parseFloat(getComputedStyle(nav.current).top);
        // Measure the stationary anchor, not the navbar-following transform.
        setPinned((anchor.current?.getBoundingClientRect().top ?? Infinity) <= navbarBottom + 1);
      }
      if (locked.current) return;
      let current = ids[0];
      for (const section of ids) {
        if ((document.getElementById(section)?.getBoundingClientRect().top ?? Infinity) <= offset() + 32) current = section;
      }
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    refreshActive.current = onScroll;
    const interrupt = () => { cancelNavigation(); onScroll(); };
    const wheel = (event: WheelEvent) => { if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) interrupt(); };
    let touchStart: { x: number; y: number } | null = null;
    const startTouch = (event: TouchEvent) => {
      const touch = event.touches[0];
      touchStart = touch ? { x: touch.clientX, y: touch.clientY } : null;
    };
    const moveTouch = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touchStart || !touch) return;
      const x = Math.abs(touch.clientX - touchStart.x);
      const y = Math.abs(touch.clientY - touchStart.y);
      if (y > x && y > 8) interrupt();
    };
    const key = (event: KeyboardEvent) => {
      if (event.target instanceof Node && nav.current?.contains(event.target)) return;
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) interrupt();
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("touchstart", startTouch, { passive: true });
    window.addEventListener("touchmove", moveTouch, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      refreshActive.current = () => {};
      cancelAnimationFrame(frame); cancelNavigation();
      window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", startTouch); window.removeEventListener("touchmove", moveTouch);
      window.removeEventListener("keydown", key);
    };
  }, [sectionKey, cancelNavigation, indexView]);
  useEffect(() => {
    const element = rail.current;
    const link = element?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!element || !link) return;
    const delta = link.getBoundingClientRect().left - element.getBoundingClientRect().left;
    if (delta < 0 || delta + link.offsetWidth > element.clientWidth) element.scrollTo({ left: element.scrollLeft + delta - (element.clientWidth - link.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
  }, [active, reduced]);
  const choose = (section: string, keyboard: boolean) => {
    const target = document.getElementById(section);
    if (!target) return;
    cancelNavigation();
    setActive(section); locked.current = section;
    nav.current?.setAttribute("data-profile-navigating", section);
    const pageTop = target.getBoundingClientRect().top + window.scrollY;
    // Both directions use the same clearance; the navbar holds its state.
    const stickyTop = nav.current ? parseFloat(getComputedStyle(nav.current).top) : 0;
    const pinnedStart = indexView ? 0 : (anchor.current?.getBoundingClientRect().top ?? 0) + window.scrollY - stickyTop;
    // The first section must not scroll far enough back to unpin the tab bar.
    const top = Math.max(0, pinnedStart, pageTop - offset());
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}#${section}`);
    let completed = false;
    const complete = () => {
      if (completed || locked.current !== section) return;
      completed = true;
      clearTimeout(unlockTimer.current);
      cancelNativeScrollEnd.current();
      if (keyboard) { const heading = target.querySelector<HTMLElement>("h2"); heading?.setAttribute("tabindex", "-1"); heading?.focus({ preventScroll: true }); }
      // Keep focus-clearance and the final native scroll event from starting
      // another scroll after the intended destination has been reached.
      settleFrame.current = requestAnimationFrame(() => {
        settleFrame.current = requestAnimationFrame(() => { cancelNavigation(); refreshActive.current(); });
      });
    };
    const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
    // A paused controller ignores scrollTo; keep visible section links usable
    // through the native path instead of changing only the URL hash.
    if (lenis && !lenis.isStopped) { lenis.resize(); lenis.scrollTo(top, { immediate: !!reduced, duration: duration.slowest, onComplete: complete }); }
    else {
      const settled = () => {
        clearTimeout(unlockTimer.current);
        unlockTimer.current = window.setTimeout(complete, duration.base * 1000);
      };
      window.addEventListener("scroll", settled, { passive: true });
      window.addEventListener("scrollend", complete);
      cancelNativeScrollEnd.current = () => { window.removeEventListener("scroll", settled); window.removeEventListener("scrollend", complete); };
      window.scrollTo({ top, behavior: reduced ? "instant" : "smooth" });
      if (reduced) complete(); else settled();
    }
  };
  const scrollRail = (direction: number) => rail.current?.scrollBy({ left: direction * rail.current.clientWidth * .7, behavior: reduced ? "auto" : "smooth" });
  useImperativeHandle(ref, () => ({ navigate: choose }));
  if (indexView) {
    const sectionLinks = <div className={procedure.tocSectionSelector}>
      <div className={`${procedure.tocEyebrow} ${styles.indexHeading}`}>On this page</div>
      <div ref={rail} className={procedure.tocNavRail} data-lenis-prevent>
        <ul className={procedure.tocList}>{sections.map(([section, label]) => <li key={section} className={procedure.tocListItem}>
          <a href={`#${section}`} className={`${procedure.tocLink} ${active === section ? procedure.tocLinkActive : ""}`}
            aria-current={active === section ? "location" : undefined} onClick={event => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              choose(section, event.detail === 0);
            }}>
            <span className={procedure.tocIndicatorMarker} aria-hidden /><span className={procedure.tocLinkLabel}>{label}</span>
          </a>
        </li>)}</ul>
      </div>
    </div>;
    const Container = indexAccessory ? "aside" : "nav";
    return <Container ref={nav} className={`${procedure.stickySidebar} ${styles.index} ${className ?? ""}`}
      aria-label={indexAccessory ? undefined : "On this page"} data-profile-section-picker style={DETAIL_WHITE_PAGE_VARS}>
      {indexAccessory}
      {indexAccessory ? <nav aria-label="On this page">{sectionLinks}</nav> : sectionLinks}
    </Container>;
  }
  return <><div ref={anchor} className={`${styles.anchor} ${className ?? ""}`} aria-hidden />
  <motion.nav ref={nav} layout="position" transition={{ layout: { duration: reduced ? 0 : duration.slowest, ease: ease.spring } }} className={`${styles.picker} ${className ?? ""} ${navHidden ? styles.navHidden : ""} ${pinned ? styles.pinned : ""}`} aria-label={label} data-profile-section-picker data-tone={tone}>
    <div className={styles.track}>
      {edges.overflow && <button className={styles.arrow} type="button" disabled={!edges.start} aria-hidden={!edges.start} tabIndex={edges.start ? 0 : -1} onClick={() => scrollRail(-1)} aria-label="Earlier sections"><ChevronLeft size={16} aria-hidden /></button>}
      <div ref={rail} className={styles.rail} onScroll={measureEdges} data-lenis-prevent-horizontal data-fade-start={edges.start || undefined} data-fade-end={edges.end || undefined}>
        {sections.map(([section, label], index) => <a key={section} href={`#${section}`} aria-current={active === section ? "location" : undefined}
          onFocus={event => {
            const element = rail.current;
            if (!element) return;
            const link = event.currentTarget.getBoundingClientRect(); const bounds = element.getBoundingClientRect();
            if (link.left < bounds.left || link.right > bounds.right) element.scrollBy({ left: link.left - bounds.left - (element.clientWidth - link.width) / 2, behavior: reduced ? "auto" : "smooth" });
          }}
          onClick={event => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); choose(section, event.detail === 0); }}
          onKeyDown={event => {
            const next = event.key === "ArrowRight" ? index + 1 : event.key === "ArrowLeft" ? index - 1 : event.key === "Home" ? 0 : event.key === "End" ? sections.length - 1 : null;
            if (next === null) return;
            event.preventDefault(); rail.current?.querySelectorAll<HTMLAnchorElement>("a")[(next + sections.length) % sections.length]?.focus({ preventScroll: true });
          }}>
          <span className={styles.label}>{label}</span>
        </a>)}
      </div>
      {edges.overflow && <button className={styles.arrow} type="button" disabled={!edges.end} aria-hidden={!edges.end} tabIndex={edges.end ? 0 : -1} onClick={() => scrollRail(1)} aria-label="More sections"><ChevronRight size={16} aria-hidden /></button>}
    </div>
  </motion.nav></>;
}
