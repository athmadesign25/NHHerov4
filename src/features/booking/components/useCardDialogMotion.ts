"use client";

import { createContext, useState, useEffectEvent, useLayoutEffect, useRef, type RefObject } from "react";
import { usePresence, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import { visibleBookingSource, type BookingButtonOrigin } from "../designA/sourceReveal";

export const BookingTriggerMotionContext = createContext(false);

/** Project a single painted surface from the card before its first frame. The
 * untransformed frame supplies the destination even when an exit interrupts entry. */
export default function useCardDialogMotion(
  frame: RefObject<HTMLDivElement | null>,
  stage: RefObject<HTMLDivElement | null>,
  sourceCard?: RefObject<HTMLDivElement | null>,
  buttonOrigin?: BookingButtonOrigin,
) {
  const [present, safeToRemove] = usePresence();
  const reduced = useReducedMotion();
  const [entered, setEntered] = useState(false);
  const finishExit = useEffectEvent(() => safeToRemove?.());
  const interrupted = useRef<Keyframe | null>(null);

  useLayoutEffect(() => {
    const element = stage.current;
    const bounds = frame.current?.getBoundingClientRect();
    if (!element || !bounds || reduced) {
      if (!present) finishExit();
      return;
    }
    const card = sourceCard?.current;
    const buttonBox = present ? buttonOrigin?.bounds : buttonOrigin?.button.getBoundingClientRect();
    const sourceBox = buttonBox ?? (card?.querySelector("[data-booking-source-surface]") ?? card)?.getBoundingClientRect();
    const viewport = window.visualViewport;
    const left = viewport?.offsetLeft ?? 0;
    const top = viewport?.offsetTop ?? 0;
    const toolbar = card?.closest("[data-doctor-listing]")?.querySelector("[data-d3-search-bar]");
    const source = sourceBox && visibleBookingSource(sourceBox, {
      left, top: Math.max(top, toolbar?.getBoundingClientRect().bottom ?? top),
      right: left + (viewport?.width ?? window.innerWidth),
      bottom: top + (viewport?.height ?? window.innerHeight),
    });
    let transform = "scale(.98)";
    let buttonClip: string | undefined;
    if (source && bounds.width && bounds.height) {
      const scaleX = source.width / bounds.width;
      const scaleY = source.height / bounds.height;
      if (buttonOrigin) {
        // Scale uniformly, then crop to the button's actual outline for the first frame.
        const scale = Math.max(scaleX, scaleY);
        const insetX = Math.max(0, (bounds.width - source.width / scale) / 2);
        const insetY = Math.max(0, (bounds.height - source.height / scale) / 2);
        const radius = parseFloat(getComputedStyle(buttonOrigin.button).borderTopLeftRadius) / scale;
        buttonClip = `inset(${insetY}px ${insetX}px round ${radius}px)`;
        const x = source.left - bounds.left + (source.width - bounds.width * scale) / 2;
        const y = source.top - bounds.top + (source.height - bounds.height * scale) / 2;
        transform = `translate(${x}px, ${y}px) scale(${scale})`;
      } else {
        transform = `translate(${source.left - bounds.left}px, ${source.top - bounds.top}px) scale(${scaleX}, ${scaleY})`;
      }
    }
    const compact: Keyframe = { transform, opacity: buttonClip && present ? 1 : 0 };
    const open: Keyframe = { transform: "none", opacity: 1 };
    if (buttonClip) {
      compact.clipPath = buttonClip;
      // Release the outline beyond the panel edge so its shadow emerges during the morph.
      open.clipPath = "inset(-10% round 0px)";
    }
    const animation = element.animate([
      interrupted.current ?? (present ? compact : open), present ? open : compact,
    ], {
      duration: (present ? duration.slow : duration.emphasis) * 1000,
      easing: `cubic-bezier(${(present && !buttonClip ? ease.out : ease.standard).join(",")})`,
      fill: "both",
    });
    interrupted.current = null;
    animation.onfinish = () => {
      if (present) {
        animation.cancel();
        if (buttonOrigin) setEntered(true);
      } else finishExit();
    };
    return () => {
      const style = getComputedStyle(element);
      interrupted.current = animation.playState === "running"
        ? { transform: style.transform, opacity: style.opacity, ...(buttonClip && { clipPath: style.clipPath }) } : null;
      animation.onfinish = null;
      animation.cancel();
    };
  }, [frame, stage, sourceCard, buttonOrigin, reduced, present]);

  // Nested layout projections must measure the settled picker, never its scaled entrance frame.
  return Boolean(buttonOrigin && !reduced && (!entered || !present));
}
