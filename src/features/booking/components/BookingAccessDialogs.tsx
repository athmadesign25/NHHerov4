"use client";

import { createPortal } from "react-dom";
import LoginModal from "@/features/auth/LoginModal";
import type useDesign20Booking from "../design20/useDesign20Booking";
import MemberSelection from "../design20/summary5/MemberSelection";

export function BookingLoginDialog({ flow }: { flow: ReturnType<typeof useDesign20Booking> }) {
  return flow.phase === "auth" && !flow.isUserLoggedIn
    ? <LoginModal previewOtp isOpen onClose={() => flow.setLoginOpen(false)} onLoginSuccess={flow.onSignedIn} manageFocus /> : null;
}

/** One login → patient handoff for listing and profile appointment pickers. */
export default function BookingAccessDialogs({ flow }: { flow: ReturnType<typeof useDesign20Booking> }) {
  const chooseMember = flow.memberPickerOpen && flow.isUserLoggedIn;
  return <>
    {/* Unmount login before opening the native member dialog: its inert lease
        and exit animation must not cover the next modal in the journey. */}
    <BookingLoginDialog flow={flow} />
    {chooseMember && typeof document !== "undefined" && createPortal(<MemberSelection returnsToSlots flow={flow} selectedId={flow.draft.memberSelectionComplete ? flow.draft.selectedPatientId : null}
      onClose={flow.dismissMemberSelection} onContinue={(_, message) => {
        flow.finishMemberSelection(message);
      }} />, document.body)}
  </>;
}
