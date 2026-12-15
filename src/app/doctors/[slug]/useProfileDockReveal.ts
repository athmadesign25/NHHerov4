"use client";

import { useLayoutEffect, useState, type RefObject } from "react";
import { bookingSheetQuery } from "@/features/booking/components/useMobileBookingSheet";

type Reveal = { visible: boolean; animate: boolean };

/** Observe the hero's layout edge, independently of its image scale and the sticky navigation. */
export default function useProfileDockReveal(dock: RefObject<HTMLElement | null>) {
  const [reveal, setReveal] = useState<Reveal | null>(null);
  useLayoutEffect(() => {
    const bar = dock.current;
    const page = bar?.closest("[data-doctor-profile]");
    const hero = page?.querySelector<HTMLElement>("[data-profile-hero-boundary]");
    if (!bar) return;
    const mobile = window.matchMedia(bookingSheetQuery);
    let observer: IntersectionObserver | undefined;
    const update = (visible: boolean, animate: boolean) => {
      if (!visible && bar.contains(document.activeElement)) {
        page?.querySelector<HTMLElement>("[data-profile-hero-action] :is(button, a)")?.focus({ preventScroll: true });
      }
      setReveal(previous => previous?.visible === visible ? previous : { visible, animate });
    };
    const observe = () => {
      observer?.disconnect();
      if (mobile.matches || !hero) {
        update(true, false);
        return;
      }
      const threshold = parseFloat(getComputedStyle(bar).getPropertyValue("--space-96"));
      update(hero.getBoundingClientRect().bottom <= threshold, false);
      observer = new IntersectionObserver(([entry]) => {
        update(!entry.isIntersecting && entry.boundingClientRect.bottom <= threshold, true);
      }, { rootMargin: `-${threshold}px 0px 0px` });
      observer.observe(hero);
    };
    observe();
    mobile.addEventListener("change", observe);
    return () => { observer?.disconnect(); mobile.removeEventListener("change", observe); };
  }, [dock]);
  return reveal;
}
