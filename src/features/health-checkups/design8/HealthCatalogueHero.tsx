"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import { libraryHeroControls } from "@/lib/libraryHeroControls";
import searchTheme from "@/components/ui/search-location/SearchTheme.module.css";
import styles from "./HealthCatalogueHero.module.css";

interface Props {
  blendRail: boolean;
  sectioned?: boolean;
  tone?: "dark" | "light";
  title: string;
  tests: boolean;
  headingRef: Ref<HTMLHeadingElement>;
  navVisible: boolean;
  location: ReactNode;
  search: ReactNode;
  toggle: ReactNode;
  filters: ReactNode;
  cart: ReactNode;
  children: ReactNode;
}

export default function HealthCatalogueHero({ blendRail, sectioned, tone, title, tests, headingRef, navVisible, location, search, toggle, filters, cart, children }: Props) {
  const layout = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  const browsing = Boolean(search);

  useLayoutEffect(() => {
    // The booking flow can replace this surface without moving the viewport.
    const refreshNav = () => window.dispatchEvent(new Event("nh:nav-surface-change"));
    refreshNav();
    return () => queueMicrotask(refreshNav);
  }, [tone]);

  useEffect(() => {
    const root = layout.current;
    const boundary = marker.current;
    const rail = actions.current;
    if (!root || !boundary || !rail || blendRail) return;
    // Observe the rail's original position. The controls themselves stay mounted
    // while pinning so a focused input or an open cart keeps its anchor.
    const observer = new IntersectionObserver(([entry]) => {
      root.toggleAttribute("data-pinned", entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0));
    }, { rootMargin: `-${parseFloat(getComputedStyle(rail).top)}px 0px 0px 0px` });
    observer.observe(boundary);
    return () => { observer.disconnect(); root.removeAttribute("data-pinned"); };
  }, [blendRail, browsing, navVisible]);

  useLayoutEffect(() => {
    const root = layout.current;
    const boundary = marker.current;
    const rail = actions.current;
    const nav = document.querySelector<HTMLElement>("[data-site-nav]");
    if (!blendRail || !root || !boundary || !rail || !nav) return;
    let frame = 0;
    let followingNav = false;
    let lastTop = -1;
    let lastBlend = -1;

    const measure = () => {
      frame = 0;
      const top = Math.max(0, nav.getBoundingClientRect().bottom);
      const distance = top - boundary.getBoundingClientRect().top;
      const fraction = Math.max(0, Math.min(1, distance / Math.max(1, rail.offsetHeight)));
      const blend = Math.round(1000 * fraction * fraction * (3 - 2 * fraction)) / 1000;
      if (top !== lastTop) {
        root.style.setProperty("--pin-top", `${top}px`);
        lastTop = top;
      }
      if (blend !== lastBlend) {
        root.style.setProperty("--nh-health-rail-blend", String(blend));
        root.toggleAttribute("data-pinned", blend > 0);
        lastBlend = blend;
      }
      if (followingNav) schedule();
    };
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    const trackNav = (event: TransitionEvent) => {
      if (event.target !== nav || event.propertyName !== "transform") return;
      followingNav = event.type === "transitionrun";
      schedule();
    };
    const resize = new ResizeObserver(schedule);
    for (const element of [root, nav, rail]) resize.observe(element);
    window.addEventListener("scroll", schedule, { passive: true });
    nav.addEventListener("transitionrun", trackNav);
    nav.addEventListener("transitionend", trackNav);
    nav.addEventListener("transitioncancel", trackNav);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      nav.removeEventListener("transitionrun", trackNav);
      nav.removeEventListener("transitionend", trackNav);
      nav.removeEventListener("transitioncancel", trackNav);
      root.style.removeProperty("--pin-top");
      root.style.removeProperty("--nh-health-rail-blend");
      root.removeAttribute("data-pinned");
    };
  }, [blendRail, browsing]);

  const searchControl = <div data-catalogue-search className={`${styles.search} ${searchTheme.theme}`}>{search}</div>;
  return <div className={`${styles.catalogue} ${blendRail ? styles.blended : ""}`} style={libraryHeroControls as CSSProperties} ref={layout} data-sectioned={sectioned || undefined} data-browsing={browsing || undefined} data-nav-hidden={!navVisible || undefined}>
    <div className={styles.art} data-nav-theme="dark" aria-hidden="true">
      <div className={styles.photoFrame}><Image key={String(tests)} src={tests ? "/health-checkups/lab-tests-v1.webp" : "/health-packages-bg.png"}
        alt="" fill preload sizes="(min-width: 1024px) 70vw, 100vw" className={styles.photo} data-lab={tests || undefined} /></div>
    </div>
    <header className={styles.heading} data-nav-theme="dark">
      <div><h1 ref={headingRef} tabIndex={-1}>{title}</h1>{!sectioned && location}</div>
    </header>
    {browsing && <>
      <span ref={marker} className={styles.marker} aria-hidden="true" />
      <div className={styles.railSurface} data-catalogue-rail aria-hidden="true" />
      {sectioned ? <div className={styles.scopeSlot}>
        <div className={styles.scopedControls}>
          <div className={styles.scopeLocation}>{location}</div>
          {searchControl}
        </div>
      </div> : searchControl}
      <div ref={actions} className={styles.actions} data-catalogue-cart>{cart}</div>
      {(toggle || filters) && <div className={styles.filterBar} data-catalogue-filters>
        {toggle && <div className={styles.type}>{toggle}</div>}
        {filters && <div className={styles.focus}>{filters}</div>}
      </div>}
    </>}
    <div className={styles.items} data-catalogue-results data-nav-theme={tone ?? "light"}>{children}</div>
  </div>;
}
