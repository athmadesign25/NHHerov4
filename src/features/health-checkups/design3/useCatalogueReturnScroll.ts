import { useLayoutEffect, type RefObject } from "react";
import { isCityCatalogueDesign } from "../healthDesigns";
import type Lenis from "lenis";

function restoreCataloguePosition(target: HTMLElement) {
  const header = document.querySelector<HTMLElement>("[data-site-nav]");
  const rail = target.closest("[data-sectioned]")?.querySelector<HTMLElement>("[data-catalogue-cart]");
  const inset = target.hasAttribute("data-health-item") ? rail?.querySelector("button")?.offsetHeight ?? 0 : 0;
  const railHeight = rail?.offsetHeight ?? 0;
  // Lenis already applies the section's CSS scroll margin. Do not apply the rail offset twice.
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop);
  const offset = (header?.offsetHeight ?? 0) + railHeight + inset;
  const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(target, { offset: margin ? 0 : -offset, immediate: true, force: true });
  } else {
    window.scrollTo({ top: window.scrollY + target.getBoundingClientRect().top - (margin || offset), behavior: "instant" });
  }
}

export default function useCatalogueReturnScroll(results: RefObject<HTMLDivElement | null>, sectioned: boolean, facilityId?: string) {
  useLayoutEffect(() => {
    const grid = results.current;
    if (!sectioned || !grid) return;

    const hash = window.location.hash.slice(1);
    const params = new URLSearchParams(window.location.search);
    const section = !isCityCatalogueDesign(params.get("design")) && params.get("tab") === "tests" ? "lab-tests" : "";
    const target = document.getElementById(hash || section);
    if (!target || !grid.contains(target)) return;

    // Restore after route entry so the sticky search and cart leave the heading visible.
    const frame = requestAnimationFrame(() => {
      restoreCataloguePosition(target);
    });
    return () => cancelAnimationFrame(frame);
  }, [results, sectioned, facilityId]);
}
