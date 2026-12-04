"use client";

import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import useMobileBookingSheet from "./useMobileBookingSheet";
import LoginModal from "@/features/auth/LoginModal";
import type useDesign20Booking from "../design20/useDesign20Booking";
import MemberSelection from "../design20/summary5/MemberSelection";
import MemberTransfer, { type MemberTransferOrigin } from "../design20/summary5/MemberTransfer";
import MemberSuccessToast from "../design20/summary5/MemberSuccessToast";

/** One login → patient handoff for listing and profile appointment pickers. */
export default function BookingAccessDialogs({ flow, destination }: { flow: ReturnType<typeof useDesign20Booking>; destination?: RefObject<HTMLDivElement | null> }) {
  const [transfer, setTransfer] = useState<MemberTransferOrigin>();
  const member = flow.draft.patients.find(entry => entry.id === flow.draft.selectedPatientId);
  const completeTransfer = useCallback(() => {
    setTransfer(undefined);
  }, []);
  const [feedback, setFeedback] = useState("");
  const mobile = useMobileBookingSheet();
  const dock = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { dock.current = document.querySelector<HTMLDivElement>("[data-mobile-appointment-sheet] [data-appointment-summary]"); }, [feedback]);
  const dismissFeedback = useCallback(() => setFeedback(""), []);
  const chooseMember = flow.phase === "member" && flow.isUserLoggedIn;
  return <>
    {/* Unmount login before opening the native member dialog: its inert lease
        and exit animation must not cover the next modal in the journey. */}
    {flow.phase === "auth" && !flow.isUserLoggedIn && <LoginModal previewOtp isOpen onClose={() => flow.setLoginOpen(false)} onLoginSuccess={flow.onSignedIn} manageFocus />}
    {chooseMember && typeof document !== "undefined" && createPortal(<MemberSelection flow={flow} selectedId={flow.draft.memberSelectionComplete ? flow.draft.selectedPatientId : null}
      onClose={flow.finishMemberSelection} onContinue={(origin, message) => {
        setTransfer(origin);
        flow.finishMemberSelection();
        if (message) setFeedback(message);
      }} />, document.body)}
    {transfer && member && destination && !chooseMember && <MemberTransfer slotHandoff origin={transfer} member={member} destination={destination} onComplete={completeTransfer} />}
    <MemberSuccessToast message={feedback} onDismiss={dismissFeedback} dockRef={dock} docked={mobile} />
  </>;
}
