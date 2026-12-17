"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { BookingFocusGlow } from "@/features/booking/shared/BookingFocusGlow";
import styles from "./HealthCartDock.module.css";

export const cartArrivalEvent = "nh:health-cart-arrival";

/** Replay on the cart control that actually received the item. */
export default function HealthCartGlow() {
  const anchor = useRef<HTMLSpanElement>(null);
  const [arrival, setArrival] = useState(0);
  useLayoutEffect(() => {
    const control = anchor.current?.parentElement;
    if (!control) return;
    const replay = () => setArrival(previous => previous + 1);
    control.addEventListener(cartArrivalEvent, replay);
    return () => control.removeEventListener(cartArrivalEvent, replay);
  }, []);

  return <span ref={anchor} aria-hidden="true" className={styles.glowAnchor} onAnimationEnd={() => setArrival(0)}>
    {arrival > 0 && <BookingFocusGlow key={arrival} />}
  </span>;
}
