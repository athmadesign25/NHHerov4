"use client";

import BookingCoachmark from "./BookingCoachmark";

function visibleTrigger() {
  return Array.from(document.querySelectorAll<HTMLButtonElement>("[data-member-tip-anchor]"))
    .find(button => button.getClientRects().length > 0);
}

export default function MemberSwitchCoachmark() {
  return <BookingCoachmark getAnchor={visibleTrigger} label="Member selection tip"
    title="Booking for someone else?" description="Open the menu above to choose a member." />;
}
