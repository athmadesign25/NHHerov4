"use client";

import { useEffectEvent, useLayoutEffect, useRef, type RefObject } from "react";
import { usePresence, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";

/** Project a single painted surface from the card before its first frame. The
 * untransformed frame supplies the destination even when an exit interrupts entry. */
export default function useCardDialogMotion(
  frame: RefObject<HTMLDivElement | null>,
  stage: RefObject<HTMLDivElement | null>,
  sourceCard?: RefObject<HTMLDivElement | null>,
) {
  const [present, safeToRemove] = usePresence();
  const reduced = useReducedMotion();
  const finishExit = useEffectEvent(() => safeToRemove?.());
  const interrupted = useRef<{ transform: string; opacity: string } | null>(null);

  useLayoutEffect(() => {
    const element = stage.current;
    const bounds = frame.current?.getBoundingClientRect();
    if (!element || !bounds || reduced) {
      if (!present) finishExit();
      return;
    }
    const card = sourceCard?.current;
    const source = (card?.querySelector("[data-booking-source-surface]") ?? card)?.getBoundingClientRect();
    const transform = source?.width && source.height && bounds.width && bounds.height
      ? `translate(${source.left - bounds.left}px, ${source.top - bounds.top}px) scale(${source.width / bounds.width}, ${source.height / bounds.height})`
      : "scale(.98)";
    const compact = { transform, opacity: 0 };
    const open = { transform: "none", opacity: 1 };
    const animation = element.animate([
      interrupted.current ?? (present ? compact : open), present ? open : compact,
    ], {
      duration: (present ? duration.slow : duration.emphasis) * 1000,
      easing: `cubic-bezier(${(present ? ease.out : ease.standard).join(",")})`,
      fill: "both",
    });
    interrupted.current = null;
    animation.onfinish = () => {
      if (present) animation.cancel();
      else finishExit();
    };
    return () => {
      const style = getComputedStyle(element);
      interrupted.current = animation.playState === "running"
        ? { transform: style.transform, opacity: style.opacity } : null;
      animation.onfinish = null;
      animation.cancel();
    };
  }, [frame, stage, sourceCard, reduced, present]);
}
