"use client";

import HealthCartItemButton from "./HealthCartItemButton";

import HealthCartPreview from "./HealthCartPreview";
import type { HealthCartLayout, HealthDesign } from "./healthDesigns";
import HealthMemberSelection from "./HealthMemberSelection";
import HealthCartGlow from "./HealthCartGlow";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthState } from "@/features/auth/hooks/useAuthState";
import { getBookingMemberSelection, getServerBookingMemberSelection, subscribeBookingMembers } from "@/features/booking/shared/memberSelection";
import { navigateBookingScreen } from "@/features/booking/shared/bookingScreenMotion";
import { addCartItem, cartTotal, FACILITIES, getCartItems, money, type HealthFacility, type HealthItem } from "./catalog";
import { useHealthMember } from "./HealthMemberContext";
import HealthCartChangeDialog from "./HealthCartChangeDialog";
import HealthCartFlight, { type CartFlight } from "./HealthCartFlight";
import HealthVisitPlan from "./design8/HealthVisitPlan";
import { ShoppingBag } from "lucide-react";
import useHealthCartCheckout from "./useHealthCartCheckout";
import styles from "./HealthDetail.module.css";

export interface DetailCartControls {
  purchase: (primaryClass: string) => ReactNode;
  status?: "selected" | "included";
  summary: ReactNode;
}

interface Props {
  design: HealthDesign;
  cartPreview?: HealthCartLayout;
  item: HealthItem;
  facility: HealthFacility;
  children: (controls: DetailCartControls) => ReactNode;
}

export default function HealthDetailCart({ item, facility, design, cartPreview, children }: Props) {
  const router = useRouter();
  const { ready, selection, rememberSelection } = useHealthMember();
  const { isUserLoggedIn, isAuthReady } = useAuthState();
  const members = useSyncExternalStore(subscribeBookingMembers, getBookingMemberSelection, getServerBookingMemberSelection);
  const memberId = isUserLoggedIn && ready ? members.selectedId : null;
  useEffect(() => {
    if (isAuthReady && selection?.memberId && selection.memberId !== memberId) rememberSelection(null);
  }, [isAuthReady, memberId, selection, rememberSelection]);
  const cart = selection?.memberId === memberId ? getCartItems(selection.ids, selection.facilityId) : [];
  const centre = cart.length ? FACILITIES.find(entry => entry.id === cart[0].facilityId) ?? facility : facility;
  const ids = cart.map(entry => entry.id);
  const currentPackage = cart.find(entry => entry.kind === "package");
  const included = currentPackage?.includedTestIds.includes(item.id);
  const selected = ids.includes(item.id);
  const changeCentre = cart.length > 0 && centre.id !== facility.id;
  const replacedPackage = !changeCentre && item.kind === "package" && !selected ? currentPackage : undefined;
  const [open, setOpen] = useState(false);
  const [confirmChange, setConfirmChange] = useState(false);
  const [flight, setFlight] = useState<CartFlight | null>(null);
  const origin = useRef<DOMRectReadOnly | null>(null);
  const openCart = (button: HTMLButtonElement) => {
    button.focus({ preventScroll: true });
    setOpen(true);
  };
  const finishFlight = useCallback(() => setFlight(null), []);
  const query = new URLSearchParams({ hospital: centre.id });
  if (cartPreview) { query.set("design", design); query.set("cartPreview", cartPreview); }
  if (item.kind === "test") query.set("tab", "tests");
  const listingHref = `/health-checkups?${query}`;
  const checkout = useHealthCartCheckout(isUserLoggedIn, memberId, id => {
    if (!cart.length) return;
    rememberSelection({ facilityId: centre.id, ids, memberId: id });
    setOpen(false);
    navigateBookingScreen("summary", () => router.push(`${listingHref}&step=review`));
  });

  const nextSelection = () => addCartItem(changeCentre ? [] : ids.filter(id => id !== replacedPackage?.id), item, facility.id);
  function add() {
    const { ids: nextIds } = nextSelection();
    rememberSelection({ facilityId: facility.id, ids: nextIds, memberId });
    if (nextIds.includes(item.id) && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFlight({ key: 0, item, origin: origin.current });
    }
    setConfirmChange(false);
  }
  function actions(primaryClass: string) {
    return <HealthCartItemButton item={item} selected={selected} included={included} className={`${primaryClass} ${styles.cartAction}`}
      data-detail-purchase aria-haspopup={changeCentre || replacedPackage ? "dialog" : undefined}
      onClick={event => {
        if (selected) { updateCart(ids.filter(id => id !== item.id)); return; }
        origin.current = event.currentTarget.getBoundingClientRect();
        if (changeCentre || replacedPackage) setConfirmChange(true);
        else add();
      }} />;
  }
  function updateCart(nextIds: string[]) {
    rememberSelection({ facilityId: centre.id, ids: nextIds, memberId });
  }
  const countLabel = `${cart.length} ${cart.length === 1 ? "item" : "items"}`;
  const subtotal = money(cartTotal(cart));
  const summary = <button type="button" className={styles.cartSummary} onClick={event => openCart(event.currentTarget)}
    aria-label={`Your cart, ${countLabel}${cart.length ? `, cart total ${subtotal}` : ""}`} aria-haspopup="dialog" aria-expanded={open}>
    <HealthCartGlow />
    <span className={styles.bag} data-health-cart-target><ShoppingBag size={20} aria-hidden /></span>
    <span className={styles.summaryCopy}><strong>Your cart</strong><small>{cart.length ? `${countLabel} · ${subtotal}` : "Empty"}</small></span>
    <span className={styles.view}>View</span>
  </button>;
  return <>
    {children({ purchase: actions, status: included ? "included" : selected ? "selected" : undefined, summary })}
    <span className={styles.announcement} role="status">{selected ? `${item.name} is in your cart.` : ""}</span>
    {open && !checkout.dialog && <HealthVisitPlan onMemberSelected={checkout.onReview} centred={cartPreview === "centred"} previewSwitch={cartPreview && <HealthCartPreview layout={cartPreview} floating />} items={cart} centre={centre.name} centrePhoto={centre.photoSrc} memberControl={memberId && <HealthMemberSelection cartLayout={cartPreview ?? "drawer"} identity={checkout.identity} hasCart={cart.length > 0} />}
      nextStep={checkout.nextStep} onContinue={checkout.start} onClose={() => setOpen(false)} onRemove={id => updateCart(ids.filter(value => value !== id))}
      onClear={() => updateCart([])} backLabel={item.kind === "package" ? "Back to package details" : "Back to test details"}
      onBrowse={() => { setOpen(false); router.push(listingHref); }} />}
    {confirmChange && changeCentre && <HealthCartChangeDialog change={{ kind: "centre", name: facility.name, count: cart.length }}
      onKeep={() => setConfirmChange(false)} onConfirm={add} />}
    {confirmChange && replacedPackage && <HealthCartChangeDialog change={{ kind: "package", current: replacedPackage, next: item,
      hasExtraTests: cart.length > 1, message: nextSelection().message }} onKeep={() => setConfirmChange(false)} onConfirm={add} />}
    {checkout.dialog}
    {flight && <HealthCartFlight flight={flight} active={selected && !open} onFinish={finishFlight} showArtwork />}
  </>;
}
