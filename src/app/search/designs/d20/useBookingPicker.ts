"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useDoctorDetailsSheet } from "./DoctorDetailsSheet";

export default function useBookingPicker(autoOpen: boolean) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const cancelled = useRef(false);
  const mobile = useDoctorDetailsSheet();
  useEffect(() => {
    cancelled.current = false;
    if (!autoOpen) return;
    let frame = 0;
    let activationObserver: MutationObserver | undefined;
    let last: DOMRect | undefined;
    let stableFrames = 0;
    const openWhenReady = () => {
      if (cancelled.current || !trigger.current) return;
      const covered = trigger.current.closest("[inert]");
      if (covered) {
        // The slot panel stays mounted beneath member selection and sign-in.
        activationObserver = new MutationObserver(() => {
          activationObserver?.disconnect();
          frame = requestAnimationFrame(openWhenReady);
        });
        activationObserver.observe(covered, { attributes: true, attributeFilter: ["inert"] });
        return;
      }
      if (!mobile) {
        // Member-to-slot morphs move and scale the field without resizing its layout box.
        const rect = trigger.current.getBoundingClientRect();
        const stable = last && rect.width > 0 && rect.height > 0
          && Math.abs(rect.left - last.left) < 0.25 && Math.abs(rect.bottom - last.bottom) < 0.25
          && Math.abs(rect.width - last.width) < 0.25;
        stableFrames = stable ? stableFrames + 1 : 0;
        last = rect;
        if (stableFrames < 3) {
          frame = requestAnimationFrame(openWhenReady);
          return;
        }
      }
      setOpen(true);
    };
    frame = requestAnimationFrame(openWhenReady);
    return () => {
      cancelAnimationFrame(frame);
      activationObserver?.disconnect();
    };
  }, [autoOpen, mobile]);
  const close = useCallback(() => { cancelled.current = true; setOpen(false); }, []);
  const toggle = () => { cancelled.current = true; setOpen(previous => !previous); };
  return { trigger, open, close, toggle };
}
