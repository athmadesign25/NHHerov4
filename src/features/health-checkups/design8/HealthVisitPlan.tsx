"use client";

import Image from "next/image";
import ActionLabel from "@/components/ui/ActionLabel";
import BookingScrollArea from "@/features/booking/shared/BookingScrollArea";
import { bookingSheetQuery } from "@/features/booking/shared/bookingScreenMotion";
import HealthMemberSelection from "../HealthMemberSelection";
import HealthCartGlow from "../HealthCartGlow";
import { getDoctorProfileHospitalImage } from "@/features/search/doctorProfileHospitalImages";

import { useId, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { MapPin, ShoppingBag } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import { dismissCart } from "../cartModalMotion";
import { money, type HealthItem } from "../catalog";
import { healthCartPricing } from "../healthCartPricing";
import HealthAddMoreButton from "../HealthAddMoreButton";
import HealthCartItems from "../HealthCartItems";
import HealthDialog from "../HealthDialog";
import styles from "./HealthVisitPlan.module.css";
import light from "./HealthCartSheet.module.css";

interface Props {
  centred?: boolean;
  previewSwitch?: ReactNode;
  items: HealthItem[];
  centre: string;
  priceFrom?: boolean;
  centrePending?: boolean;
  cityScope?: string;
  centrePhoto?: string;
  memberControl?: ReactNode;
  onMemberSelected: (id: string) => void;
  nextStep: "login" | "member" | "review";
  onRemove: (id: string) => void;
  onClear?: () => void;
  onContinue: () => void;
  onClose: () => void;
  backLabel?: string;
  onBrowse?: () => void;
}

export function HealthPlanButton({ count, onOpen, open }: { count: number; onOpen: () => void; open: boolean }) {
  const countLabel = `${count} ${count === 1 ? "item" : "items"}`;
  return <button className={styles.planButton} type="button" onClick={event => { event.currentTarget.focus({ preventScroll: true }); onOpen(); }} aria-haspopup="dialog" aria-expanded={open}
    title="Your cart" aria-label={`Your cart, ${countLabel}`}>
    <HealthCartGlow />
    <span className={styles.bag} data-health-cart-target>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
        <path d="M2 2.5h2.6c.7 0 1.3.5 1.5 1.2l.4 1.8h14.7a1 1 0 0 1 1 1.3l-1.8 6a2 2 0 0 1-1.8 1.4l-10 .7.4 1.6h10a1 1 0 1 1 0 2H8.8a2 2 0 0 1-2-1.6L4.2 4.5H2a1 1 0 1 1 0-2Z" />
        <circle cx="9" cy="21" r="1.6" />
        <circle cx="18.5" cy="21" r="1.6" />
      </svg>
    </span>
    {count > 0 && <span className={styles.bagCount} aria-hidden>{count}</span>}
  </button>;
}

const checkoutLabels = { login: "Sign in to continue", member: "Select patient", review: "Review booking" };

export default function HealthVisitPlan({ centred, previewSwitch, items, centre, centrePhoto, priceFrom, centrePending, cityScope, memberControl, onMemberSelected, nextStep, onRemove, onContinue, onClose, onClear, backLabel, onBrowse }: Props) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [failedPhoto, setFailedPhoto] = useState<string>();
  const [selectingMember, setSelectingMember] = useState(false);
  const memberHeading = useId();
  const closeButton = useRef<HTMLButtonElement>(null);
  const host = useMemo(() => ({ headingId: memberHeading, closeButton }), [memberHeading]);
  const proceed = useRef<HTMLButtonElement>(null);
  const stepFade = useRef<Animation | null>(null);
  const previousStep = useRef(false);
  function switchMemberStep(next: boolean) {
    const dialog = proceed.current?.closest("dialog");
    const outgoing = dialog?.querySelector<HTMLElement>(next ? ":scope > :first-child" : ":scope > section");
    if (!outgoing || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSelectingMember(next);
      return;
    }
    if (stepFade.current || dialog?.inert) return;
    outgoing.inert = true;
    const fade = outgoing.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: duration.instant * 1000, easing: `cubic-bezier(${ease.standard})`, fill: "forwards",
    });
    stepFade.current = fade;
    fade.onfinish = () => {
      outgoing.inert = false;
      setSelectingMember(next);
    };
  }
  useLayoutEffect(() => {
    if (previousStep.current === selectingMember) return;
    previousStep.current = selectingMember;
    stepFade.current?.cancel();
    stepFade.current = null;
    const dialog = proceed.current?.closest("dialog");
    const incoming = dialog?.querySelector(selectingMember ? ":scope > section" : ":scope > :first-child");
    if (!selectingMember) proceed.current?.focus({ preventScroll: true });
    if (!incoming || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const reveal = incoming.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: duration.base * 1000, delay: duration.instant * 1000, easing: `cubic-bezier(${ease.out})`, fill: "backwards",
    });
    return () => reveal.cancel();
  }, [selectingMember]);
  useLayoutEffect(() => () => { stepFade.current?.cancel(); }, []);
  const summaryId = useId();
  const count = items.length;
  const countLabel = `${count} ${count === 1 ? "item" : "items"}`;
  const photo = centrePending ? undefined : centrePhoto ?? getDoctorProfileHospitalImage(centre)?.src;
  const cover = onClear && count > 0 && photo && photo !== failedPhoto ? <>
    <Image src={photo} alt="" fill sizes="(max-width: 767px) 100vw, 460px" loading="eager"
      className={light.coverPhoto} onError={() => setFailedPhoto(photo)} />
    <div className={light.coverCaption}>
      <p>{centre}</p>
    </div>
  </> : undefined;
  const packageCount = items.filter(item => item.kind === "package").length;
  const testCount = count - packageCount;
  const packageLabel = packageCount === 1 ? "package" : "packages";
  const testLabel = testCount === 1 ? "lab test" : "lab tests";
  const selectionLabel = [packageCount && `${packageCount} ${packageLabel}`, testCount && `${testCount} ${testLabel}`]
    .filter(Boolean).join(" · ");
  const browse = (event: MouseEvent<HTMLButtonElement>) => dismissCart(event.currentTarget.closest("dialog"), onBrowse ?? onClose);
  if (confirmClear && onClear && count > 1) {
    const keepItems = () => setConfirmClear(false);
    const itemsToRemove = packageCount && testCount
      ? `${packageCount} health ${packageLabel} and ${testCount} ${testLabel}`
      : `${count === 2 ? "both" : `all ${count}`} ${packageCount ? "health packages" : "lab tests"}`;
    return <HealthDialog title="Clear your cart?" sidePanel centredCart={centred} cartHeader={{ confirmation: true }} onClose={keepItems}
      footer={<div className={light.confirmActions}>
        <button type="button" className={light.removeAll} onClick={() => { onClear(); setConfirmClear(false); }}>Clear cart</button>
        <button type="button" className={styles.continue} onClick={keepItems}>Keep items</button>
      </div>}>
      <p className={light.confirmCopy}>This will remove {itemsToRemove} from your cart.</p>
    </HealthDialog>;
  }

  const centredCart = Boolean(centred && onClear);
  const clearAction = count > 1 && <button type="button" className={light.clear} onClick={() => setConfirmClear(true)}><ActionLabel>Clear cart</ActionLabel></button>;
  const titleDetail = centredCart ? count > 0 && <>
    <span className={light.cartBreakdown} aria-live="polite">{selectionLabel}</span>
    {clearAction}
  </> : memberControl;
  const itemList = <HealthCartItems centredCart={centredCart} animateRows={centred} items={items} onRemove={onRemove} compact={Boolean(onClear)} emptyState={<div className={styles.emptyCart}>
      <ShoppingBag size={32} aria-hidden />
      <h3>Your cart is empty</h3>
      <p>{onClear ? `Choose from the packages and lab tests available ${cityScope ? `in ${cityScope}` : `at ${centre}`}.` : "Add a health package or lab test to get started."}</p>
    </div>} />;
  const body = <div className={centred ? light.cartBody : styles.cartBody}>
    {!onClear && <div className={styles.centre}><MapPin size={20} aria-hidden />
      <div><span>Selected centre</span><p>{centre}</p></div>
    </div>}
    {onClear && count > 0 && <>
      {!cover && <div className={light.visit}>
        <div>
          <span>{centrePending ? "Available locations" : "Visit location"}</span>
          <p>{centre}</p>
        </div>
        <MapPin aria-hidden className={light.locationPin} />
      </div>}
      {!centredCart && <div className={light.selection}>
        <h3>{selectionLabel}</h3>
        {clearAction}
      </div>}
    </>}
    {centred ? <BookingScrollArea edgeFades className={light.itemScroll} label="Cart items">{itemList}</BookingScrollArea> : itemList}
    {onClear && count > 0 && <>
      <HealthAddMoreButton onClick={browse} />
      {centredCart && memberControl}
    </>}
  </div>;
  const { total, original, savings } = healthCartPricing(items, priceFrom);

  let footer = <button className={styles.continue} type="button" onClick={browse}>Browse tests and packages</button>;
  if (count > 0) footer = onClear ? <div className={light.checkout}>
    <div id={summaryId} className={light.summary} aria-live="polite" aria-atomic="true">
      <div className={light.amounts}>
        <strong><span className={light.srOnly}>Cart total </span>{priceFrom && "From "}{money(total)}</strong>
        {original !== undefined && <del><span className={light.srOnly}>Original price </span>{money(original)}</del>}
      </div>
      {savings !== undefined && <span className={light.savings}>You save {money(savings)}</span>}
    </div>
    <button ref={proceed} className={light.proceed} type="button" aria-describedby={summaryId} onClick={() => {
      if (centred && nextStep === "member" && !matchMedia(bookingSheetQuery).matches) switchMemberStep(true);
      else onContinue();
    }}>
      {checkoutLabels[nextStep]}
    </button>
  </div> : <div className={styles.planFooter}>
    <div aria-live="polite" aria-atomic="true"><span>Total <small>({countLabel})</small></span><strong>{priceFrom && "From "}{money(total)}</strong></div>
    <button className={styles.continue} type="button" onClick={onContinue}>Continue booking</button>
  </div>;
  return <HealthDialog title="Your cart" previewSwitch={previewSwitch} titleDetail={titleDetail} layoutKey={centred ? `cart-${count}` : undefined} sidePanel centredCart={centred} cartHeader={onClear ? { backLabel, cover } : undefined} onClose={onClose} footer={footer}
    memberPicker={selectingMember ? {
      headingId: memberHeading,
      close: () => closeButton.current?.click(),
      content: <HealthMemberSelection host={host} onDismiss={() => switchMemberStep(false)} onSelected={onMemberSelected} />,
    } : undefined}>{body}</HealthDialog>;
}
