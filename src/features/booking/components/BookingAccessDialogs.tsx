"use client";

import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import { useAppointmentSheetViewport } from "./useMobileBookingSheet";
import styles from "./BookingFocus.module.css";
import LoginModal from "@/features/auth/LoginModal";
import type useDesign20Booking from "../design20/useDesign20Booking";
import MemberSelection from "../design20/summary5/MemberSelection";

/** Keep login mounted through its exit before exposing the next booking step.
 * A native member dialog enters the browser's top layer as soon as it opens. */
export default function BookingAccessDialogs({ flow, inlineMembers = false, children }: {
  flow: ReturnType<typeof useDesign20Booking>;
  inlineMembers?: boolean;
  children?: (covered: boolean) => ReactNode;
}) {
  const mobile = useAppointmentSheetViewport();
  const reduced = useReducedMotion();
  const loginOpen = flow.phase === "auth" && !flow.isUserLoggedIn;
  const [loginVisible, setLoginVisible] = useState(loginOpen);
  if (loginOpen && !loginVisible) setLoginVisible(true);
  const chooseMember = !inlineMembers && flow.memberPickerOpen && flow.isUserLoggedIn;
  return <>
    {children?.(loginVisible || chooseMember)}
    {mobile && typeof document !== "undefined" && createPortal(<AnimatePresence>
      {(loginVisible || chooseMember) && <motion.div className={styles.accessBackdrop} aria-hidden data-booking-backdrop
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: reduced ? 0 : duration.base, ease: ease.out }} />}
    </AnimatePresence>, document.body)}
    {loginVisible && <LoginModal description="Sign in to choose who you’re booking for." sharedBackdrop={mobile} previewOtp isOpen={loginOpen} onExitComplete={() => setLoginVisible(false)}
      onClose={() => flow.setLoginOpen(false)} onLoginSuccess={flow.onSignedIn} manageFocus />}
    {chooseMember && !loginVisible && typeof document !== "undefined" && createPortal(<MemberSelection sharedBackdrop={mobile} returnsToSlots flow={flow} selectedId={flow.draft.memberSelectionComplete ? flow.draft.selectedPatientId : null}
      onClose={flow.dismissMemberSelection} onContinue={(_, message) => flow.finishMemberSelection(message)} />, document.body)}
  </>;
}
