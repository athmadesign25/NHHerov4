"use client";

import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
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
  const loginOpen = flow.phase === "auth" && !flow.isUserLoggedIn;
  const [loginVisible, setLoginVisible] = useState(loginOpen);
  if (loginOpen && !loginVisible) setLoginVisible(true);
  const chooseMember = !inlineMembers && flow.memberPickerOpen && flow.isUserLoggedIn;
  return <>
    {children?.(loginVisible || chooseMember)}
    {loginVisible && <LoginModal previewOtp isOpen={loginOpen} onExitComplete={() => setLoginVisible(false)}
      onClose={() => flow.setLoginOpen(false)} onLoginSuccess={flow.onSignedIn} manageFocus />}
    {chooseMember && !loginVisible && typeof document !== "undefined" && createPortal(<MemberSelection returnsToSlots flow={flow} selectedId={flow.draft.memberSelectionComplete ? flow.draft.selectedPatientId : null}
      onClose={flow.dismissMemberSelection} onContinue={(_, message) => flow.finishMemberSelection(message)} />, document.body)}
  </>;
}
