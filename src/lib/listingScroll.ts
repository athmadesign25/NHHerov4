import type { MouseEvent } from "react";
import type Lenis from "lenis";

function scrollToTarget(target: HTMLElement | number) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
  if (lenis) lenis.scrollTo(target, { immediate: reduced });
  else if (typeof target === "number") window.scrollTo({ top: target, behavior: reduced ? "instant" : "smooth" });
  else target.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
}

export function scrollToPageTop() {
  scrollToTarget(0);
}

export function followSectionLink(event: MouseEvent<HTMLAnchorElement>) {
  const href = event.currentTarget.getAttribute("href");
  if (!href?.startsWith("#") || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const target = document.getElementById(href.slice(1));
  if (!target) return;
  event.preventDefault();
  if (window.location.hash !== href) window.history.pushState(null, "", href);
  if (!target.hasAttribute("tabindex")) {
    target.tabIndex = -1;
    target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
  }
  target.focus({ preventScroll: true });
  scrollToTarget(target);
}
