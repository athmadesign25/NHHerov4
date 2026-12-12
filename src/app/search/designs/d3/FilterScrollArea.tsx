"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { motion, useMotionValue } from "framer-motion";
import styles from "./FilterScrollArea.module.css";

/** Native scrolling with a non-layout-consuming pointer scrollbar. */
export default function FilterScrollArea({ children, fixedHeader, edgeFades = false, label = "Filter options", className = "" }: {
  children: ReactNode; fixedHeader?: ReactNode; edgeFades?: boolean; label?: string; className?: string;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const hasHeader = Boolean(fixedHeader);
  const railRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const dragOffset = useRef<number | null>(null);
  const [overflow, setOverflow] = useState(false);
  const [dragging, setDragging] = useState(false);
  const thumbHeight = useMotionValue(0);
  const thumbY = useMotionValue(0);

  useEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    const rail = railRef.current;
    if (!viewport || !content || !rail) return;
    const sidebar = hasHeader || edgeFades ? null : viewport.closest("aside");
    const tools = sidebar?.querySelector<HTMLElement>("[data-filter-tools]");
    const page = sidebar?.closest<HTMLElement>("[data-design]");
    const toolbar = page?.querySelector<HTMLElement>("[data-d3-search-bar]");
    const wheelSurface = sidebar ?? viewport.parentElement ?? rail;
    const visualViewport = window.visualViewport;
    let frame = 0;
    let toolbarMoving = false;
    let pinnedHeader: HTMLElement | null = null;
    const measure = () => {
      // Read geometry together, then write. Interleaving sticky-inset writes
      // with getBoundingClientRect forced repeated layouts on every scroll frame.
      const toolbarBottom = toolbar ? Math.max(0, toolbar.getBoundingClientRect().bottom) : null;
      let headerHeight: string | undefined;
      let panelHeight: string | undefined;
      if (sidebar && sidebar.getClientRects().length) {
        const styles = getComputedStyle(sidebar);
        if (tools) headerHeight = `${Math.max(0, tools.offsetHeight - parseFloat(styles.paddingTop))}px`;
        // Use the new toolbar position in this frame, before the sticky inset is written.
        const resultsGap = parseFloat(styles.getPropertyValue("--doctor-results-top-gap"));
        const top = toolbarBottom !== null && sidebar.parentElement && Number.isFinite(resultsGap)
          ? Math.max(sidebar.parentElement.getBoundingClientRect().top, toolbarBottom + resultsGap)
          : Math.max(sidebar.getBoundingClientRect().top, parseFloat(styles.top) || 0);
        const bottom = visualViewport ? visualViewport.offsetTop + visualViewport.height : window.innerHeight;
        const gap = parseFloat(styles.getPropertyValue("--filter-bottom-gap") || styles.getPropertyValue("--sp-4"));
        panelHeight = `${Math.max(0, Math.floor(bottom - top - gap))}px`;
      }
      const contentHeight = content.offsetHeight;
      const viewportHeight = viewport.clientHeight;
      const railHeight = rail.clientHeight;
      const range = Math.max(0, contentHeight - viewportHeight);
      const scrollTop = Math.min(viewport.scrollTop, range);
      const headerOverlap = parseFloat(getComputedStyle(content).paddingBlockStart) || 0;
      const pinTop = viewport.getBoundingClientRect().top + headerOverlap;
      const pinnedCategory = Array.from(content.querySelectorAll<HTMLElement>('[data-filter-group][data-expanded="true"] > [data-filter-category-header]'))
        .find((header) => {
          const box = header.getBoundingClientRect();
          return box.top <= pinTop + 1 && box.bottom > pinTop;
        }) ?? null;
      const pinnedBox = pinnedCategory?.getBoundingClientRect();
      const pinnedHeight = pinnedBox ? Math.min(pinnedBox.height, pinnedBox.bottom - pinTop) : 0;
      const minimum = parseFloat(getComputedStyle(rail).getPropertyValue("--thumb-min"));
      const height = Math.min(railHeight, Math.max(minimum, railHeight * Math.max(0, viewportHeight - headerOverlap) / Math.max(1, contentHeight - headerOverlap)));

      const setProperty = (element: HTMLElement | null, name: string, value: string | null | undefined) => {
        if (element && value != null && element.style.getPropertyValue(name) !== value) element.style.setProperty(name, value);
      };
      if (edgeFades) {
        setProperty(viewport, "--scroll-above", `${Math.max(0, scrollTop)}px`);
        setProperty(viewport, "--scroll-below", `${range - scrollTop}px`);
      }
      if (hasHeader) {
        setProperty(viewport.parentElement, "--filter-header-height", `${headerRef.current?.offsetHeight ?? 0}px`);
        viewport.toggleAttribute("data-scrolled", scrollTop > 0);
        const remaining = Math.max(0, range - scrollTop);
        setProperty(viewport.parentElement, "--member-scroll-remaining", `${remaining}px`);
        viewport.toggleAttribute("data-more-below", remaining > 1);
      }
      setProperty(page ?? null, "--d3-toolbar-bottom", toolbarBottom === null ? null : `${toolbarBottom}px`);
      setProperty(sidebar, "--filter-header-height", headerHeight);
      setProperty(sidebar, "--filter-panel-max-height", panelHeight);
      setProperty(sidebar, "--filter-pinned-height", `${pinnedHeight}px`);
      sidebar?.toggleAttribute("data-filters-scrolled", scrollTop > 0);
      if (viewport.scrollTop !== scrollTop) viewport.scrollTop = scrollTop;
      if (pinnedHeader !== pinnedCategory) {
        pinnedHeader?.removeAttribute("data-pinned");
        pinnedHeader?.style.removeProperty("--filter-pinned-clip");
        pinnedCategory?.setAttribute("data-pinned", "");
        pinnedHeader = pinnedCategory;
      }
      if (pinnedBox) setProperty(pinnedHeader, "--filter-pinned-clip", `${Math.max(0, pinTop - pinnedBox.top)}px`);
      sidebar?.toggleAttribute("data-pinned-filter-category", pinnedCategory !== null);
      setOverflow(range > 1);
      thumbHeight.set(height);
      thumbY.set(range > 0 ? (railHeight - height) * scrollTop / range : 0);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0; measure();
        if (toolbarMoving) schedule();
      });
    };
    const trackToolbar = (event: TransitionEvent) => {
      if (event.target !== toolbar || event.propertyName !== "transform") return;
      toolbarMoving = event.type === "transitionrun";
      schedule();
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(viewport); observer.observe(content); observer.observe(rail);
    if (tools) observer.observe(tools);
    if (headerRef.current) observer.observe(headerRef.current);
    // A chip row can grow without a scroll event. Update the panel before paint
    // so the taller toolbar cannot cover it for a frame.
    const toolbarObserver = new ResizeObserver(measure);
    // Reduced-motion navigation can move the toolbar without a resize or transition event.
    const toolbarClassObserver = new MutationObserver(schedule);
    if (toolbar) {
      toolbarObserver.observe(toolbar);
      toolbarClassObserver.observe(toolbar, { attributes: true, attributeFilter: ["class"] });
    }
    toolbar?.addEventListener("transitionrun", trackToolbar);
    toolbar?.addEventListener("transitionend", trackToolbar);
    toolbar?.addEventListener("transitioncancel", trackToolbar);
    viewport.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    visualViewport?.addEventListener("resize", schedule);
    visualViewport?.addEventListener("scroll", schedule);
    const wheel = (event: WheelEvent) => {
      // Keep native wheel/trackpad momentum over options. Bridge only the header,
      // padding and overlay rail into the same scrollport, without moving the page.
      if (event.defaultPrevented || event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (event.target instanceof Node && viewport.contains(event.target)) return;
      if (content.offsetHeight <= viewport.clientHeight + 1) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? parseFloat(getComputedStyle(viewport).lineHeight) : event.deltaMode === 2 ? viewport.clientHeight : 1;
      viewport.scrollTop += event.deltaY * unit;
    };
    wheelSurface.addEventListener("wheel", wheel, { passive: false });
    measure();
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); toolbarObserver.disconnect(); toolbarClassObserver.disconnect();
      toolbar?.removeEventListener("transitionrun", trackToolbar);
      toolbar?.removeEventListener("transitionend", trackToolbar);
      toolbar?.removeEventListener("transitioncancel", trackToolbar);
      page?.style.removeProperty("--d3-toolbar-bottom");
      viewport.removeEventListener("scroll", schedule);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      visualViewport?.removeEventListener("resize", schedule);
      visualViewport?.removeEventListener("scroll", schedule);
      wheelSurface.removeEventListener("wheel", wheel);
      pinnedHeader?.removeAttribute("data-pinned");
      pinnedHeader?.style.removeProperty("--filter-pinned-clip");
      sidebar?.style.removeProperty("--filter-panel-max-height");
      sidebar?.style.removeProperty("--filter-pinned-height");
      if (tools) sidebar?.style.removeProperty("--filter-header-height");
      sidebar?.removeAttribute("data-pinned-filter-category");
      sidebar?.removeAttribute("data-filters-scrolled");
    };
  }, [thumbHeight, thumbY, hasHeader, edgeFades]);

  const moveThumb = (event: PointerEvent<HTMLDivElement>) => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    const rail = railRef.current;
    if (!viewport || !content || !rail || dragOffset.current === null) return;
    const travel = rail.clientHeight - thumbHeight.get();
    if (travel <= 0) return;
    const position = Math.max(0, Math.min(travel, event.clientY - rail.getBoundingClientRect().top - dragOffset.current));
    viewport.scrollTop = position / travel * Math.max(0, content.offsetHeight - viewport.clientHeight);
  };
  const endDrag = () => { dragOffset.current = null; setDragging(false); };

  return <div className={`${styles.area} ${className}`} data-edge-fades={edgeFades || undefined} data-overflow={overflow} data-dragging={dragging}>
    {hasHeader && <div ref={headerRef} className={styles.fixedHeading} data-scroll-heading>{fixedHeader}</div>}
    <motion.div ref={viewportRef} layoutScroll className={styles.viewport} role="region" aria-label={label} data-member-list={hasHeader || undefined} tabIndex={edgeFades && !overflow ? -1 : 0} data-filter-scroll-viewport data-lenis-prevent>
      <div ref={contentRef} className={styles.content}>{children}</div>
    </motion.div>
    <div ref={railRef} className={styles.rail} data-filter-scrollbar aria-hidden="true"
      onPointerDown={(event) => {
        if (!overflow || event.button !== 0) return;
        event.preventDefault();
        dragOffset.current = event.target === thumbRef.current && thumbRef.current
          ? event.clientY - thumbRef.current.getBoundingClientRect().top : thumbHeight.get() / 2;
        event.currentTarget.setPointerCapture(event.pointerId);
        setDragging(true); moveThumb(event);
      }} onPointerMove={moveThumb} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
      <motion.div ref={thumbRef} className={styles.thumb} style={{ height: thumbHeight, y: thumbY }} />
    </div>
  </div>;
}
