"use client";

import { AnimatePresence } from "framer-motion";
import useSelectionDismiss from "@/components/ui/useSelectionDismiss";
import SelectionTick from "@/components/ui/SelectionTick";
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { bookingMemberAvatar, chooseBookingMember, getBookingMemberSelection, getServerBookingMemberSelection, subscribeBookingMembers } from "@/features/booking/design20/memberSelection";
import MemberAvatar from "@/features/booking/design17/MemberAvatar";
import MemberSwitchCoachmark from "./MemberSwitchCoachmark";
import DoctorDetailsSheet, { useDoctorDetailsSheet } from "@/app/search/designs/d20/DoctorDetailsSheet";
import styles from "./BookingMemberMenu.module.css";

interface BookingMemberMenuProps {
  onLogout: () => void;
  confirmed?: boolean;
  onOpen?: () => void;
  onNavigate?: () => void;
}

export default function BookingMemberMenu({ onLogout, confirmed: confirmationRoute = false, onOpen, onNavigate }: BookingMemberMenuProps) {
  const selection = useSyncExternalStore(subscribeBookingMembers, getBookingMemberSelection, getServerBookingMemberSelection);
  const confirmed = confirmationRoute || Boolean(selection.confirmed);
  const member = selection.members.find(entry => entry.id === selection.selectedId) ?? selection.members[0];
  const memberName = member?.name ?? "My account";
  const [open, setOpen] = useState(false);
  const afterSelection = useSelectionDismiss(open);
  const mobileSheet = useDoctorDetailsSheet();
  const [announcement, setAnnouncement] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const id = useId();
  const openMenu = () => { onOpen?.(); setOpen(true); };
  const close = (restore = false) => { setOpen(false); if (restore) trigger.current?.focus({ preventScroll: true }); };

  useLayoutEffect(() => {
    if (!open || mobileSheet || !popup.current || !trigger.current) return;
    const panel = popup.current;
    panel.showPopover();
    const position = () => {
      const rect = trigger.current!.getBoundingClientRect();
      const gap = parseFloat(getComputedStyle(panel).getPropertyValue("--sp-1"));
      const width = Math.min(parseFloat(getComputedStyle(panel).getPropertyValue("--sp-16")) * 2.5, innerWidth - gap * 4);
      Object.assign(panel.style, { width: `${width}px`, left: `${Math.max(gap * 2, Math.min(rect.right - width, innerWidth - width - gap * 2))}px`, top: `${rect.bottom + gap}px`, maxHeight: `${Math.max(0, innerHeight - rect.bottom - gap * 3)}px` });
    };
    position();
    panel.querySelector<HTMLElement>(confirmed ? '[role="menuitem"]' : '[aria-checked="true"]')?.focus({ preventScroll: true });
    window.addEventListener("resize", position);
    return () => { panel.hidePopover(); window.removeEventListener("resize", position); };
  }, [open, confirmed, mobileSheet]);
  useEffect(() => {
    if (!open || mobileSheet) return;
    const outside = (event: PointerEvent) => { if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false); };
    const scroll = (event: Event) => { if (event.target instanceof Node && popup.current?.contains(event.target)) return; setOpen(false); };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("scroll", scroll, true);
    return () => { document.removeEventListener("pointerdown", outside); window.removeEventListener("scroll", scroll, true); };
  }, [open, mobileSheet]);
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && open) { event.preventDefault(); event.stopPropagation(); close(true); return; }
    if (!open && ["ArrowDown", "ArrowUp"].includes(event.key)) { event.preventDefault(); openMenu(); return; }
    if (!open || !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const options = Array.from(popup.current?.querySelectorAll<HTMLElement>(mobileSheet ? 'button:not(:disabled), a[href]' : '[role="menuitemradio"]:not(:disabled), [role="menuitem"]') ?? []);
    const index = options.indexOf(document.activeElement as HTMLElement);
    const next = event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : (index + (event.key === "ArrowUp" ? -1 : 1) + options.length) % options.length;
    options[next]?.focus({ preventScroll: true });
    options[next]?.scrollIntoView({ block: "nearest" });
  };

  const menuContents = <>
      <div className={styles.memberGroup} role="group" aria-labelledby={`${id}-members`}>
        <p id={`${id}-members`} className={styles.heading}>{!member ? "No members added yet" : confirmed ? "Booked for" : "Switch member"}</p>
        {selection.members.filter(entry => !confirmed || entry.id === member?.id).map(entry => <button key={entry.id} type="button" role={mobileSheet ? undefined : "menuitemradio"} tabIndex={mobileSheet ? 0 : -1} disabled={confirmed} aria-checked={mobileSheet ? undefined : entry.id === member?.id} aria-pressed={mobileSheet ? entry.id === member?.id : undefined} className={styles.member}
          onClick={() => { chooseBookingMember(entry.id); setAnnouncement(`Booking for ${entry.name}`); afterSelection(entry.id !== member?.id, () => close(true)); }}>
          <MemberAvatar colorfulInitials src={bookingMemberAvatar(entry)} name={entry.name} size={48} className={styles.avatar} />
          <span className={styles.memberCopy}><strong>{entry.name}</strong><small>{entry.relation === "self" ? "You" : entry.relation.charAt(0).toUpperCase() + entry.relation.slice(1)}{entry.age ? ` · ${entry.age} yrs` : ""}</small></span>
          <span className={styles.check} aria-hidden><SelectionTick selected={entry.id === member?.id} /></span>
        </button>)}
      </div>
      <div className={styles.account} role="group" aria-label="Your account">
        <Link role={mobileSheet ? undefined : "menuitem"} tabIndex={mobileSheet ? 0 : -1} href="/profile" onClick={() => { close(); onNavigate?.(); }}>My account</Link>
        <Link role={mobileSheet ? undefined : "menuitem"} tabIndex={mobileSheet ? 0 : -1} href="/bookings" onClick={() => { close(); onNavigate?.(); }}>My bookings</Link>
        <Link role={mobileSheet ? undefined : "menuitem"} tabIndex={mobileSheet ? 0 : -1} href="/records" onClick={() => { close(); onNavigate?.(); }}>Health records</Link>
        <button role={mobileSheet ? undefined : "menuitem"} tabIndex={mobileSheet ? 0 : -1} type="button" className={styles.logout} onClick={() => { close(); onLogout(); }}>Logout</button>
      </div>
  </>;

  return <div ref={root} className={styles.root} data-booking-member-menu onKeyDown={onKeyDown} onBlur={event => {
    if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) close();
  }}>
    <button ref={trigger} type="button" className={styles.trigger} aria-label={member ? `${confirmed ? "Booked" : "Booking"} for ${memberName}. ${confirmed ? "Your account" : "Change member"}` : "Your account"}
      aria-haspopup={mobileSheet ? "dialog" : "menu"} aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => open ? close() : openMenu()}>
      <MemberAvatar colorfulInitials src={member ? bookingMemberAvatar(member) : undefined} name={memberName} className={styles.triggerAvatar} />
      <span className={styles.triggerCopy}><strong>{memberName}</strong></span>
      <ChevronDown size={14} className={styles.chevron} aria-hidden />
    </button>
    <AnimatePresence>{open && (mobileSheet ? <DoctorDetailsSheet id={id} title="Your account" triggerRef={trigger} onClose={() => close()}>
      <div ref={popup} className={styles.sheetContent}>{menuContents}</div>
    </DoctorDetailsSheet> : <div ref={popup} id={id} popover="manual" role="menu" aria-label="Booking member and account" className={styles.popup} data-lenis-prevent>
      {menuContents}
    </div>)}</AnimatePresence>
    <MemberSwitchCoachmark anchor={trigger} enabled={Boolean(member) && !open && !confirmed} />
    <span className={styles.srOnly} role="status" aria-live="polite">{announcement}</span>
  </div>;
}
