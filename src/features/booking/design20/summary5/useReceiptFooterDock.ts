"use client";

import { useLayoutEffect, useRef, useState } from "react";
import useMobileBookingSheet from "../../components/useMobileBookingSheet";

export default function useReceiptFooterDock() {
  const mobile = useMobileBookingSheet();
  const reserve = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const [belowViewport, setBelowViewport] = useState(false);

  useLayoutEffect(() => {
    const slot = reserve.current;
    const body = controls.current;
    if (!mobile || !slot || !body) return;

    let previouslyBelow: boolean | undefined;
    const updateDock = () => {
      const below = slot.getBoundingClientRect().bottom > document.documentElement.clientHeight;
      if (below !== previouslyBelow) setBelowViewport(below);
      previouslyBelow = below;
    };
    const measure = () => {
      // Reserve the inline row even when fixed, so docking cannot move its own threshold.
      slot.style.setProperty("--receipt-footer-height", `${body.offsetHeight}px`);
      slot.style.setProperty("--receipt-page-inset", `${slot.getBoundingClientRect().left}px`);
      updateDock();
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(body);
    resize.observe(slot);
    const intersection = new IntersectionObserver(updateDock, { threshold: [0, 1] });
    intersection.observe(slot);
    // A jump can skip the entire intersection range between two frames.
    window.addEventListener("scroll", updateDock, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      resize.disconnect();
      intersection.disconnect();
      window.removeEventListener("scroll", updateDock);
      window.removeEventListener("resize", measure);
      slot.style.removeProperty("--receipt-footer-height");
      slot.style.removeProperty("--receipt-page-inset");
    };
  }, [mobile]);

  return { reserve, controls, docked: mobile && belowViewport };
}
