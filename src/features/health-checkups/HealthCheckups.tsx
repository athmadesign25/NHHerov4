"use client";

import HealthCityJourney, { type CityReview } from "./design12/HealthCityJourney";
import ResultCardGrid from "@/components/ui/ResultCardGrid";

import { bookingPageStyles, reviewPageStyles, guidedSummaryStyles } from "@/features/booking/shared/paymentStyles";
import { outcomePageStyles } from "@/features/booking/shared/BookingConfirmation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Building2, ChevronDown, MapPin, Search, X, HeartPulse, FlaskConical } from "lucide-react";
import { useAuthState } from "@/features/auth/hooks/useAuthState";
import SelectionMark from "@/components/ui/SelectionMark";
import useHealthCartCheckout from "./useHealthCartCheckout";
import HealthMemberSelection from "./HealthMemberSelection";
import { useHealthMember } from "./HealthMemberContext";
import { scrollHealthToTop } from "./healthScroll";
import RazorpayDemo from "@/features/booking/shared/RazorpayDemo";
import { asSavedPatient, getBookingMemberSelection, getServerBookingMemberSelection, subscribeBookingMembers, protectConfirmedBookingMember, rememberBookingMembers } from "@/features/booking/shared/memberSelection";
import type { SavedPatient } from "@/features/booking/shared/types";
import { FACILITIES, ITEMS, addCartItem, getCartItems, cartTotal, cartRequiresSlot, getHealthSlots, healthDates, healthEligibilityMessage, money, type FacilityId, type HealthItem } from "./catalog";
import JourneyHeading from "@/components/ui/JourneyHeading";
import chip from "@/components/ui/search-location/ControlChip.module.css";
import SearchLocationUnit from "@/components/ui/search-location/SearchLocationUnit";
import searchStyles from "@/components/ui/search-location/SearchToolbar.module.css";
import searchTheme from "@/components/ui/search-location/SearchTheme.module.css";
import { getHealthBookingHistory, getServerHealthBookingHistory, subscribeHealthBookingHistory, rememberHealthBooking } from "./healthBookingHistory";
import HealthItemCard from "./HealthItemCard";
import HealthListing1 from "./design1/HealthListing1";
import HealthListing3 from "./design3/HealthListing3";
import { useCatalogueTone } from "./design8/useCatalogueTone";
import night from "./design8/HealthCatalogueNight.module.css";
import { isCityCatalogueDesign, isHealthCatalogueDesign, resolveCartPreview, resolveHealthDesign } from "./healthDesigns";
import HealthCartPreview from "./HealthCartPreview";
import HealthDesignPreview, { type HealthDesign } from "./HealthDesignPreview";
import HealthSelectionFeedback, { type SelectionNotice } from "./HealthSelectionFeedback";
import { healthListingHeading, matchesHealthQuery } from "./healthDiscovery";
import HealthDialog from "./HealthDialog";
import HealthCartChangeDialog from "./HealthCartChangeDialog";
import { bookingScreenReady, navigateBookingScreen } from "@/features/booking/shared/bookingScreenMotion";
import HealthCheckout from "./HealthCheckout";
import { defaultSponsorshipForPatient, design20Pricing } from "@/features/booking/shared/pricing";
import type { HealthBenefitSelection } from "./HealthCheckoutBenefits";
import type { HealthPricing } from "./HealthPaymentDetails";
import HealthCartFlight, { type CartFlight } from "./HealthCartFlight";
import HealthVisitPlan, { HealthPlanButton } from "./design8/HealthVisitPlan";
import HealthCartDock from "./HealthCartDock";
import { HealthCartButton, HealthCartPanel } from "./HealthToolbarCart";
import HealthConfirmation from "./HealthConfirmation";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import { healthItemDetailHref } from "./healthDetailTypes";
import { planHealthDetailAddition } from "./healthDetailSelection";
import { healthCityKey, healthCityOptions, healthFacilityServesCity, resolveHealthFacility, resolveHealthEntryCentre, readHealthCentrePreference, rememberHealthCentrePreference } from "./healthFacilitySelection";
import catalogueCities from "@/data/health-checkups/cities.json";
import styles from "./HealthCheckups.module.css";
import HealthHero4 from "./design4/HealthHero4";
import preview4 from "./design4/HealthListing4.module.css";
import preview5 from "./design5/HealthListing5.module.css";

const CITIES = healthCityOptions(FACILITIES, catalogueCities);
const DEFAULT_FACILITY = FACILITIES.find(facility => ITEMS.some(item => item.facilityId === facility.id)) ?? FACILITIES[0];
function resolveItem(id: string | null) { return ITEMS.find(item => item.id === id); }
function firstDate(centreId?: string) { return healthDates().find(date => getHealthSlots(date, new Date(), centreId).length > 0) ?? healthDates()[0]; }

export default function HealthCheckups() {
  const params = useSearchParams();
  const design = resolveHealthDesign(params.getAll("design").length === 1 ? params.get("design") : undefined);
  return isCityCatalogueDesign(design)
    ? <HealthCityJourney design={design} renderBooking={cityReview => <HealthBooking key={cityReview.visit.facility.id} cityReview={cityReview} />} />
    : <HealthBooking />;
}

function HealthBooking({ cityReview }: { cityReview?: CityReview }) {
  const { ready: memberReady, selection: detailSelection, rememberSelection, takeAddOrigin } = useHealthMember();
  const params = useSearchParams();
  const router = useRouter();
  const design = resolveHealthDesign(params.getAll("design").length > 1 ? params.getAll("design") : params.get("design"));
  const cartPreview = resolveCartPreview(params);
  const previewDesign = cartPreview ? design : undefined;
  const legacy = design === "1";
  const visitPlan = isHealthCatalogueDesign(design);
  const toolbarCart = design === "7" || visitPlan;
  const { isUserLoggedIn } = useAuthState();
  const preference = useSyncExternalStore(subscribeBookingMembers, getBookingMemberSelection, getServerBookingMemberSelection);
  const members: SavedPatient[] = useMemo(() => preference.members.map(asSavedPatient), [preference.members]);
  const bookingHistory = useSyncExternalStore(subscribeHealthBookingHistory, getHealthBookingHistory, getServerHealthBookingHistory);
  const memberId = isUserLoggedIn && memberReady ? preference.selectedId : null;
  const [legacyFacility, setFacilityId] = useState<FacilityId>(() => resolveHealthFacility(FACILITIES, detailSelection?.facilityId)?.id ?? resolveItem(params.get("item"))?.facilityId ?? resolveHealthFacility(FACILITIES, params.get("hospital"))?.id ?? DEFAULT_FACILITY.id);
  const facilityId = cityReview?.visit.facility.id ?? legacyFacility;
  const [centreChosen, setCentreChosen] = useState(() => Boolean(detailSelection || resolveItem(params.get("item")) || resolveHealthFacility(FACILITIES, params.get("hospital"))));
  const [pendingPackage, setPendingPackage] = useState<HealthItem | null>(null);
  const [tab, setTab] = useState<"package" | "test">(params.get("tab") === "tests" ? "test" : "package");
  const [query, setQuery] = useState(params.get("q")?.slice(0, 120) ?? "");
  const [category, setCategory] = useState("All");
  const [ids, setIds] = useState<string[]>(() => detailSelection && detailSelection.memberId === memberId ? detailSelection.ids : []);
  const [facilityOpen, setFacilityOpen] = useState(false);
  const [pickerCity, setPickerCity] = useState<string | null>(null);
  const [pendingFacility, setPendingFacility] = useState<FacilityId | null>(null);
  const [cartOpen, setCartOpen] = useState(() => params.get("cart") === "open" && ids.length > 0);
  const checkout = useHealthCartCheckout(isUserLoggedIn, memberId, () => {
    setCartOpen(false);
    go("review");
  });
  useEffect(() => {
    if (params.get("cart") !== "open") return;
    const url = new URL(window.location.href);
    url.searchParams.delete("cart");
    window.history.replaceState(window.history.state, "", url);
  }, [params]);
  const [flights, setFlights] = useState<CartFlight[]>([]);
  const sequence = useRef(0);
  const pendingOrigin = useRef<DOMRectReadOnly | null>(null);
  const flyToCart = useCallback((item: HealthItem, origin?: DOMRectReadOnly | null) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const flight = { key: ++sequence.current, item, origin };
    setFlights(current => [...current, flight]);
  }, []);
  const finishFlight = useCallback((key: number) => setFlights(current => current.filter(flight => flight.key !== key)), []);
  const [date, setDate] = useState(() => firstDate(cityReview?.visit.facility.id));
  const [time, setTime] = useState("");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [memberBenefits, setMemberBenefits] = useState<Record<string, HealthBenefitSelection>>({});
  const [notice, setNotice] = useState<SelectionNotice | null>(null);
  const noticeSequence = useRef(0);
  function showNotice(text: string, success = false, quiet = false) {
    noticeSequence.current += 1;
    setNotice({ id: noticeSequence.current, text, quiet, tone: success ? "success" : "info" });
  }
  const [receipt, setReceipt] = useState<{ items: HealthItem[]; facilityId: FacilityId; member: SavedPatient; date: string; time: string; pricing: HealthPricing } | null>(null);
  const paymentTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const cityPicker = useRef<HTMLSelectElement>(null);
  const facility = resolveHealthFacility(FACILITIES, facilityId) ?? DEFAULT_FACILITY;
  const cityKey = healthCityKey(facility.city);
  const centreVisible = legacy || centreChosen;
  const centreOptions = FACILITIES.filter(entry => healthFacilityServesCity(entry, pickerCity ?? cityKey));
  const cart = cityReview?.visit.items ?? getCartItems(ids, facilityId);
  const total = cartTotal(cart);
  const bookingMember = members.find(member => member.id === memberId);
  const benefits = (memberId && memberBenefits[memberId]) || { discountCode: "", sponsorshipId: defaultSponsorshipForPatient(bookingMember), useHealthCredits: false };
  const pricing = design20Pricing(String(total), benefits.discountCode, benefits.sponsorshipId, benefits.useHealthCredits, bookingMember?.registrationFeeDue);
  const changeBenefits = (value: HealthBenefitSelection) => {
    if (!memberId || busy) return;
    setMemberBenefits(previous => ({ ...previous, [memberId]: value }));
    setPaymentError("");
  };
  const selectedPackage = cart.find(item => item.kind === "package");
  const replacementSelection = pendingPackage ? addCartItem(ids.filter(id => id !== selectedPackage?.id), pendingPackage, facilityId) : null;
  const requestedStep = params.get("step");
  const stage = !memberId ? "browse" : receipt ? "confirmed"
    : cart.length && (requestedStep === "review" || requestedStep === "cancelled") ? requestedStep : "browse";
  const outcome = stage === "confirmed" || stage === "cancelled" ? stage : undefined;
  const immersiveListing = design === "4" && stage === "browse";
  const compactListing = (design === "5" || design === "6" || toolbarCart) && stage === "browse";
  const facilityCatalog = ITEMS.filter(item => item.facilityId === facilityId);
  const catalog = facilityCatalog.filter(item => item.kind === tab);
  const categories = ["All", ...new Set(catalog.map(item => item.category).filter(Boolean))];
  const searching = Boolean(query.trim());
  const listingHeading = healthListingHeading(centreChosen ? facility.city : undefined, searching || design === "11" ? undefined : tab);
  const visible = searching
    ? facilityCatalog.filter(item => matchesHealthQuery(item, query))
    : catalog.filter(item => category === "All" || item.category === category);
  const packages = visible.filter(item => item.kind === "package");
  const tests = visible.filter(item => item.kind === "test");


  useEffect(() => () => { if (paymentTimer.current) clearTimeout(paymentTimer.current); }, []);
  useEffect(() => receipt ? protectConfirmedBookingMember() : undefined, [receipt]);
  useEffect(() => {
    if (cityReview) return;
    rememberSelection(centreChosen && !receipt ? { facilityId, ids, memberId } : null);
    if (centreChosen) rememberHealthCentrePreference(facilityId);
  }, [cityReview, centreChosen, facilityId, ids, memberId, receipt, rememberSelection]);

  // Next preserves this client across same-route links. Honour fresh entry context.
  const cityParam = ["city", "location"].map(key => params.getAll(key)).find(values => values.length === 1)?.[0];
  const entryCity = CITIES.find(city => city.value === healthCityKey(cityParam ?? ""))?.value;
  const contextKey = JSON.stringify(["hospital", "item", "add", "tab", "q", "city", "location"].map(key => params.getAll(key)));
  const previousContext = useRef<string | null>(null);
  const incomingDetail = useRef<HealthItem | null>(null);
  const incomingAdd = useRef(false);
  useEffect(() => {
    if (cityReview || previousContext.current === contextKey || receipt) return;
    previousContext.current = contextKey;
    const itemValues = params.getAll("item");
    const addValues = params.getAll("add");
    const item = resolveItem(itemValues.length === 1 ? itemValues[0] : null);
    const shouldAdd = addValues.length === 1 && addValues[0] === "1";

    if (item && !shouldAdd) {
      rememberSelection({ facilityId, ids, memberId });
      router.replace(healthItemDetailHref(item, previewDesign, cartPreview));
      return;
    }
    const hospitalValues = params.getAll("hospital");
    const entryCentre = resolveHealthEntryCentre(FACILITIES, {
      explicitFacility: item?.facilityId ?? (hospitalValues.length === 1 ? hospitalValues[0] : null),
      rememberedFacility: centreChosen ? facilityId : readHealthCentrePreference(),
      city: cart.length ? undefined : entryCity,
    });
    const requestedFacility = entryCentre?.id ?? facilityId;
    setTab(item?.kind ?? (params.get("tab") === "tests" ? "test" : "package"));
    setQuery(params.get("q")?.slice(0, 120) ?? "");
    setCategory(params.get("design") === "11" ? params.get("focus") ?? "All" : "All");
    const addition = item && shouldAdd ? planHealthDetailAddition(ids, facilityId, item) : null;
    const bounds = takeAddOrigin(item?.id);
    if (addition?.status === "blocked") {
      showNotice(addition.message);
      const search = new URLSearchParams(params.toString()); search.set("hospital", facilityId); search.delete("item"); search.delete("add");
      window.history.replaceState(null, "", `/health-checkups?${search}`);
      return;
    }
    if (addition?.status === "confirm-facility" || (requestedFacility !== facilityId && cart.length)) {
      pendingOrigin.current = bounds ?? null;
      incomingDetail.current = item ?? null; incomingAdd.current = shouldAdd; setPendingFacility(requestedFacility);
    } else {
      setCentreChosen(Boolean(entryCentre));
      setFacilityId(requestedFacility);
      if (addition?.status === "ready" && item) {
        if (visitPlan && item.kind === "package" && selectedPackage && selectedPackage.id !== item.id) {
          pendingOrigin.current = bounds ?? null;
          setPendingPackage(item);
        } else {
          if (!ids.includes(item.id) && addition.ids.includes(item.id)) flyToCart(item, bounds);
          setIds(addition.ids);
          showNotice(addition.message, addition.ids.includes(item.id), Boolean(bounds && addition.ids.length > ids.length && !ids.includes(item.id)));
        }
        const search = new URLSearchParams(params.toString());
        search.set("hospital", requestedFacility); search.delete("item"); search.delete("add"); search.delete("step");
        window.history.replaceState(null, "", `/health-checkups?${search}`);
      } else if (shouldAdd && !item) {
        showNotice("This package or test isn’t listed here. Please choose another option.");
        const search = new URLSearchParams(params.toString()); search.delete("item"); search.delete("add");
        window.history.replaceState(null, "", `/health-checkups?${search}`);
      } else if (itemValues.length && !item) {
        // Old promotional links may reference retired preview IDs. Keep browsing.
        const search = new URLSearchParams(params.toString()); search.delete("item"); search.delete("add");
        window.history.replaceState(null, "", `/health-checkups?${search}`);
      }
    }
  }, [cityReview, rememberSelection, memberId, contextKey, params, receipt, facilityId, centreChosen, entryCity, ids, cart.length, router, previewDesign, cartPreview, visitPlan, selectedPackage, takeAddOrigin, flyToCart]);

  // Listen at the shared store boundary so checkout, navbar and new-member
  // selection all invalidate the previous patient's cart in the same way.
  useEffect(() => subscribeBookingMembers(() => {
    const next = getBookingMemberSelection();
    const nextId = next.selectedId ?? next.members[0]?.id ?? null;
    if (receipt || !memberId || !next.selectedId || nextId === memberId || !ids.length) return;
    if (paymentTimer.current) clearTimeout(paymentTimer.current);
    rememberSelection(null);
    incomingDetail.current = null; incomingAdd.current = false;
    setIds([]); setPendingPackage(null); setPendingFacility(null);
    setCartOpen(false); setPaymentOpen(false); setBusy(false); setPaymentError("");
    const nextDate = firstDate();
    setDate(nextDate); setTime("");
    const search = new URLSearchParams(window.location.search);
    search.delete("step"); search.delete("item"); search.delete("add");
    window.history.replaceState(null, "", `/health-checkups${search.size ? `?${search}` : ""}`);
    showNotice("Member changed. Your cart was cleared. Choose packages or tests again.");
    requestAnimationFrame(() => { scrollHealthToTop(); heading.current?.focus({ preventScroll: true }); });
  }), [memberId, ids.length, receipt, rememberSelection]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const url = new URL(window.location.href);
      if (stage === "browse" && url.searchParams.get("design") === "11" &&
          (document.getElementById(url.hash.slice(1)) || url.searchParams.get("tab") === "tests")) return;
      scrollHealthToTop();
      heading.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [stage]);

  const { tone, boundary } = useCatalogueTone(design === "9" && stage === "browse");
  const screen = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    bookingScreenReady(stage === "review" ? "summary" : outcome ? "outcome" : "slots", screen.current);
  }, [stage, outcome]);

  function go(step: "browse" | "review" | "confirmed" | "cancelled", commit?: () => void) {
    const search = new URLSearchParams(params.toString());
    search.delete("item"); search.delete("add");
    if (step === "browse") search.delete("step"); else search.set("step", step);
    navigateBookingScreen(step === "review" ? "summary" : step !== "browse" ? "outcome" : "slots", () => {
      commit?.();
      window.history.pushState(null, "", `/health-checkups${search.size ? `?${search}` : ""}`);
    });
  }
  function add(item: HealthItem, source: HTMLElement) {
    if (ids.includes(item.id)) { remove(item.id); return; }
    if (!legacy && item.kind === "package" && selectedPackage && selectedPackage.id !== item.id) {
      pendingOrigin.current = source.getBoundingClientRect();
      setPendingPackage(item); return;
    }
    const next = addCartItem(ids, item, facilityId);
    setIds(next.ids);
    if (next.ids.includes(item.id)) flyToCart(item, source.getBoundingClientRect());
    showNotice(next.message ?? `${item.name} added to your cart.`, next.ids.includes(item.id), !next.message);
  }
  function changeDesign(next: HealthDesign) {
    if (next === previewDesign) return;
    if (legacy) setCentreChosen(true);
    closeFacilityPicker();
    const search = new URLSearchParams(params.toString());
    search.set("design", next);
    if (cartPreview) search.set("cartPreview", cartPreview);
    window.history.replaceState(null, "", `/health-checkups?${search}`);
  }
  function replacePackage() {
    if (!pendingPackage || !replacementSelection) return;
    const next = replacementSelection;
    if (next.ids.includes(pendingPackage.id)) flyToCart(pendingPackage, pendingOrigin.current);
    pendingOrigin.current = null;
    setTime("");
    setIds(next.ids);
    showNotice(next.message ?? `${pendingPackage.name} added to your cart.`, next.ids.includes(pendingPackage.id), visitPlan && !next.message);
    setPendingPackage(null);
  }
  const resultKey = JSON.stringify([facilityId, tab, category, query.trim()]);
  function renderItem(item: HealthItem, index: number) {
    return <HealthItemCard key={item.id} item={item} eager={index === 0} selected={ids.includes(item.id)} included={Boolean(selectedPackage?.includedTestIds.includes(item.id))} onAdd={source => add(item, source)} onDetails={() => openDetails(item)} />;
  }
  function viewCart() {
    setCartOpen(true);
  }

  function remove(id: string) {
    if (id === selectedPackage?.id) setTime("");
    const discard = () => setIds(current => current.filter(value => value !== id));
    if (stage === "review" && cart.length === 1) go("browse", discard);
    else discard();
    setPaymentError("");
  }
  function clearCart() {
    setIds([]);
    setTime("");
    setPaymentError("");
  }
  function openDetails(item: HealthItem) {
    rememberSelection({ facilityId, ids, memberId });
    if (design === "11") {
      const url = new URL(window.location.href);
      url.searchParams.set("hospital", facilityId);
      if (query.trim()) url.searchParams.set("q", query.trim()); else url.searchParams.delete("q");
      if (category !== "All") url.searchParams.set("focus", category); else url.searchParams.delete("focus");
      url.hash = `health-card-${item.id}`;
      window.history.replaceState(null, "", url);
    }
    router.push(healthItemDetailHref(item, previewDesign, cartPreview));
  }
  function openFacilityPicker(nextCity = cityKey) { setPickerCity(nextCity); setFacilityOpen(true); }
  function closeFacilityPicker() { setFacilityOpen(false); setPickerCity(null); }
  function changeFacility(next: FacilityId) {
    if (!resolveHealthFacility(FACILITIES, next)) return;
    if (next === facilityId && centreVisible) { closeFacilityPicker(); return; }
    if (cart.length) { closeFacilityPicker(); setPendingFacility(next); return; }
    applyFacility(next);
  }
  function applyFacility(next: FacilityId) {
    setTime("");
    const item = incomingDetail.current;
    const selection = item && incomingAdd.current ? addCartItem([], item, next) : { ids: [] };
    setCentreChosen(true);
    setFacilityId(next); setIds(selection.ids); incomingDetail.current = null; incomingAdd.current = false; setCategory("All"); closeFacilityPicker(); setPendingFacility(null); setPaymentError("");
    if (item && selection.ids.includes(item.id)) {
      flyToCart(item, pendingOrigin.current);
      showNotice(`${item.name} added to your cart.`, true);
    }
    pendingOrigin.current = null;
    const search = new URLSearchParams(params.toString()); search.set("hospital", next); search.delete("step");
    if ((item?.kind ?? tab) === "test") search.set("tab", "tests"); else search.delete("tab");
    if (query.trim()) search.set("q", query); else search.delete("q");
    search.delete("item"); search.delete("add");
    window.history.replaceState(null, "", `/health-checkups?${search}`);
  }
  function keepFacility() {
    setPendingFacility(null); setPickerCity(null); incomingDetail.current = null; incomingAdd.current = false;
    const search = new URLSearchParams(params.toString()); search.set("hospital", facilityId); search.delete("item"); search.delete("add");
    window.history.replaceState(null, "", `/health-checkups?${search}`);
  }
  function review() {
    if (!cartPreview && design !== "8") setCartOpen(false);
    checkout.start();
  }
  function changeSlot(nextDate: string, nextTime: string) { setDate(nextDate); setTime(nextTime); setPaymentError(""); }
  function canPay() {
    if (receipt || cityReview?.unresolved) return false;
    if (!isUserLoggedIn || !memberId) return false;
    if (!members.some(member => member.id === memberId) || !cart.length) { setPaymentError("Choose a member and at least one package or test."); return false; }
    const eligibility = healthEligibilityMessage(cart, members.find(member => member.id === memberId)?.patient);
    if (eligibility) { setPaymentError(eligibility); return false; }
    if (cartRequiresSlot(cart) && !getHealthSlots(date, undefined, cityReview?.visit.facility.id).includes(time)) { setPaymentError("Please choose an available date and time before paying."); return false; }
    return true;
  }
  function finishPayment() {
    if (busy) return;
    if (!canPay()) { setPaymentOpen(false); return; }
    const member = members.find(entry => entry.id === memberId)!;
    setBusy(true);
    paymentTimer.current = setTimeout(() => {
      go("confirmed", () => {
        if (member.registrationFeeDue) rememberBookingMembers([{ ...member, registrationFeeDue: false }]);
        rememberHealthBooking(member.id, cart.map(item => item.id), facilityId);
        setReceipt({ items: cart, facilityId, member, pricing, date: cartRequiresSlot(cart) ? date : "", time: cartRequiresSlot(cart) ? time : "" });
        setBusy(false); setPaymentOpen(false); setPaymentError("");
      });
    }, 600);
  }

  function openPayment() {
    if (!canPay()) {
      if (stage === "cancelled") go("review");
      return;
    }
    setPaymentError("");
    if (pricing.amounts.total === 0) finishPayment();
    else setPaymentOpen(true);
  }
  const member = members.find(entry => entry.id === memberId);
  const memberControl = memberId ? <HealthMemberSelection identity={checkout.identity} hasCart={cart.length > 0} /> : null;

  const bookingStage = stage !== "browse";
  const stageStyles = outcome ? outcomePageStyles.page : stage === "review" ? `${reviewPageStyles.page} ${guidedSummaryStyles.page}` : "";
  return <div ref={screen} className={`${styles.page} ${tone ? night.page : ""} ${bookingStage ? bookingPageStyles.page : ""} ${stageStyles} ${immersiveListing ? preview4.page : ""}`} data-health-design={design} data-catalogue-tone={tone} data-nav-theme={tone}
    data-toolbar-cart-listing={toolbarCart && stage === "browse" || undefined}
    data-booking-outcome={outcome} data-booking-confirmed={stage === "confirmed" || undefined}
    data-confirmation-design={outcome ? "8" : undefined}>
    {tone && <span aria-hidden="true" className={night.boundary} ref={boundary} />}
    <div className={`${styles.container} ${bookingStage ? bookingPageStyles.container : ""} ${immersiveListing ? preview4.container : ""}`}>
      {stage === "browse" && <>
        {!visitPlan && !immersiveListing && <header className={`${styles.intro} ${compactListing ? preview5.intro : ""}`}><div>{legacy ? <h1 ref={heading} tabIndex={-1}>Health checkups &amp; tests</h1> : <JourneyHeading ref={heading} tabIndex={-1}>{listingHeading}</JourneyHeading>}{!compactListing && <p>Find the right checkup, at a centre near you.</p>}</div></header>}
        {(design !== "1" && design !== "2" ? <HealthListing3 catalogueTone={tone} memberControl={memberControl} variant={design} cartPreview={cartPreview}
          catalogueHeading={{ title: listingHeading, ref: heading }}
          cartControl={visitPlan ? <HealthPlanButton count={cart.length} open={cartOpen} onOpen={viewCart} /> : toolbarCart && <HealthCartButton count={cart.length} open={cartOpen} onOpen={viewCart} />}
          renderHero={controls => <HealthHero4 title={listingHeading} headingRef={heading}>{controls}</HealthHero4>} bookedIds={isUserLoggedIn && memberId ? bookingHistory[memberId] ?? [] : []} cities={CITIES} facilities={FACILITIES} initialCity={entryCity} facility={centreChosen ? facility : undefined}
          facilityOpen={facilityOpen} onOpenFacility={() => openFacilityPicker()} onCloseFacility={closeFacilityPicker} onFacility={changeFacility}
          catalog={facilityCatalog} query={query} onQuery={setQuery} tab={tab} onTab={setTab} category={category} onCategory={setCategory}
          ids={ids} includedIds={selectedPackage?.includedTestIds ?? []} onAdd={add} onDetails={openDetails} /> : <>
        <section className={`${styles.controls} ${searchTheme.theme}`} aria-label="Find health packages and tests">
          {memberControl}
          <div className={`${searchStyles.searchRow} ${searchStyles.locationFirst} ${searchStyles.compactMobile}`}>
            <SearchLocationUnit id="health-checkup-search" query={query} onQuery={value => { setQuery(value); setCategory("All"); }} maxLength={120}
              searchLabel="Find health packages and tests" inputLabel="Search packages and lab tests" placeholder="Search a package or test"
              onSubmit={event => { event.preventDefault(); heading.current?.focus({ preventScroll: true }); }}
              locationControl={<label className={`${searchStyles.location} ${searchStyles.leadingLocation}`} data-active>
                <MapPin size={16} aria-hidden /><span className={searchStyles.srOnly}>Search location</span>
                <select aria-label="Search location" value={centreVisible ? cityKey : ""} onChange={event => openFacilityPicker(event.target.value)}>{!centreVisible && <option value="" disabled>Choose city</option>}{CITIES.map(city => <option key={city.value} value={city.value}>{city.label}</option>)}</select>
              </label>} />
          </div>
          <button type="button" className={styles.facilityTrigger} onClick={() => openFacilityPicker()} aria-haspopup="dialog"><Building2 size={16} aria-hidden /><span>{centreVisible ? facility.name : "Choose a hospital or clinic"}</span><ChevronDown size={16} aria-hidden /></button>
        </section>
        {legacy ? <HealthListing1 catalog={facilityCatalog} tab={tab} query={query} category={category} ids={ids} includedIds={selectedPackage?.includedTestIds ?? []}
          onTab={value => { setTab(value); setCategory("All"); }} onCategory={setCategory} onClear={() => { setQuery(""); setCategory("All"); }} onCentre={() => openFacilityPicker()} onAdd={add} onDetails={openDetails} /> : centreChosen ? <>
          <div className={styles.toolbar}>
            {searching ? <div className={styles.searchSummary}><h2>Search results</h2><button type="button" className={styles.textButton} onClick={() => setQuery("")}>Clear search<X size={14} aria-hidden /></button></div> : <div className={styles.typeFilters} role="group" aria-label="Browse by type">{(["package", "test"] as const).map(value => <button type="button" className={chip.chip} key={value} aria-pressed={tab === value} onClick={() => { setTab(value); setCategory("All"); }}>{value === "package" ? <HeartPulse size={16} aria-hidden /> : <FlaskConical size={16} aria-hidden />}{value === "package" ? "Health packages" : "Lab tests"}</button>)}</div>}
          </div>
          {!searching && categories.length > 2 && <div className={`${styles.categories} ${styles.typeFilters}`} role="group" aria-label="Filter by focus">{categories.map(value => <button type="button" className={chip.chip} key={value} aria-pressed={category === value} onClick={() => setCategory(category === value ? "All" : value)}>{value}{value !== "All" && category === value && <X size={14} aria-hidden />}</button>)}</div>}
          <div className={styles.results} aria-live="polite" aria-atomic="false">
            {visible.length ? <>
              {packages.length > 0 && <section aria-label="Health packages"><h2 className={searching ? styles.groupHeading : styles.srOnly}>Health packages</h2><ResultCardGrid resultKey={resultKey} className={styles.grid}>{packages.map(renderItem)}</ResultCardGrid></section>}
              {tests.length > 0 && <section aria-label="Lab tests"><h2 className={searching ? styles.groupHeading : styles.srOnly}>Lab tests</h2><ResultCardGrid resultKey={resultKey} className={styles.testList}>{tests.map(renderItem)}</ResultCardGrid></section>}
            </> : <div className={styles.empty}><Search size={28} aria-hidden /><h2>{searching ? "No matching packages or tests" : `No ${tab === "package" ? "packages" : "lab tests"} listed at this centre`}</h2><p>{searching ? "Try a different name or clear your search." : "Explore the other services or choose another centre."}</p>{searching && <button type="button" className={styles.textButton} onClick={() => { setQuery(""); setCategory("All"); }}>Clear search</button>}<button type="button" className={styles.textButton} onClick={() => openFacilityPicker()}>Choose another centre</button></div>}
          </div>
          <p className={styles.catalogNote}>Packages and tests vary by centre. View details for inclusions and preparation.</p>
        </> : <section className={styles.chooseCentre}><span className={styles.centreIcon}><Building2 size={28} aria-hidden /></span><h2>Where would you like to visit?</h2><p>Choose a centre to see its packages, tests and prices.</p><button type="button" className={styles.primary} onClick={() => openFacilityPicker()}>Choose centre</button></section>}
        </>)}

      </>}
      {stage === "review" && <HealthCheckout centrePending={cityReview?.unresolved} onChangeCentre={cityReview?.onChangeCentre} slotCentreId={cityReview?.visit.facility.id} pricing={pricing} benefits={benefits} onBenefitsChange={changeBenefits} busy={busy} items={cart} facility={facility} members={members} memberId={memberId} date={date} time={time} paymentOpen={paymentOpen} onSlotChange={changeSlot} onBack={() => go("browse")} onRemove={cityReview?.onRemove ?? remove} onPay={openPayment} paymentError={paymentError} />}
      {stage === "cancelled" && member && <HealthConfirmation outcome="cancelled" pricing={pricing} items={cart} facility={facility} member={member}
        date={date} time={time} onReview={() => go("review")} onRetry={openPayment} busy={busy} paymentOpen={paymentOpen} />}
      {stage === "confirmed" && receipt && <HealthConfirmation outcome="confirmed" pricing={receipt.pricing} items={receipt.items} facility={FACILITIES.find(entry => entry.id === receipt.facilityId)!} member={receipt.member} date={receipt.date} time={receipt.time} onRestart={() => go("browse", () => { cityReview?.onRestart(); setReceipt(null); setIds([]); setTime(""); setDate(firstDate()); setMemberBenefits({}); })} />}
    </div>
    {stage === "browse" && cartPreview && <HealthDesignPreview cartPreview={cartPreview} design={design} hasSelection={!toolbarCart && cart.length > 0} onChange={changeDesign} />}
    {flights.map(flight => <HealthCartFlight key={flight.key} flight={flight} showArtwork={visitPlan}
      active={stage === "browse" && !cartOpen && ids.includes(flight.item.id)} onFinish={finishFlight} />)}
    <HealthSelectionFeedback notice={notice} onDismiss={() => setNotice(null)} />
    {stage === "browse" && (visitPlan || cartPreview) && cartOpen && !checkout.dialog && <HealthVisitPlan onMemberSelected={checkout.onReview} centred={cartPreview === "centred"} previewSwitch={cartPreview && <HealthCartPreview layout={cartPreview} floating />} items={cart} centre={facility.name} centrePhoto={facility.photoSrc} memberControl={memberId && <HealthMemberSelection cartLayout={cartPreview ?? "drawer"} identity={checkout.identity} hasCart={cart.length > 0} />} nextStep={checkout.nextStep} onClose={() => setCartOpen(false)} onRemove={remove} onContinue={review} onClear={cartPreview || design === "8" ? clearCart : undefined} />}
    {stage === "browse" && design === "7" && !cartPreview && cartOpen && <HealthCartPanel items={cart} centre={facility.name}
      onClose={() => setCartOpen(false)} onRemove={remove} onContinue={review} />}
    {stage === "browse" && !toolbarCart && <HealthCartDock items={cart} centre={facility.name} expanded={!cartPreview && cartOpen} legacy={legacy}
      onExpandedChange={setCartOpen} onRemove={remove} onContinue={review}
      onBrowse={() => { setCartOpen(false); requestAnimationFrame(() => heading.current?.focus({ preventScroll: true })); }}
      onEmptyClose={() => heading.current?.focus({ preventScroll: true })} />}
    {facilityOpen && (legacy || design === "2") && <HealthDialog title="Choose a hospital or clinic" onClose={closeFacilityPicker}><label className={styles.cityPicker}>City<select ref={cityPicker} value={pickerCity ?? cityKey} onChange={event => setPickerCity(event.target.value)}>{CITIES.map(city => <option key={city.value} value={city.value}>{city.label}</option>)}</select></label>{centreOptions.length ? <div className={styles.facilities}>{centreOptions.map(entry => <button type="button" key={entry.id} aria-pressed={centreVisible && entry.id === facilityId} onClick={() => changeFacility(entry.id)}><MapPin size={20} aria-hidden /><span><strong>{entry.name}</strong><small>{entry.address}</small></span><SelectionMark selected={centreVisible && entry.id === facilityId} round /></button>)}</div> : <div className={styles.empty}><Building2 size={28} aria-hidden /><h3>No health checkup centres available</h3><p>Try another city to explore health packages and tests.</p><button type="button" className={styles.textButton} onClick={() => cityPicker.current?.focus()}>Choose another city</button></div>}</HealthDialog>}
    {pendingPackage && selectedPackage && <HealthCartChangeDialog change={{ kind: "package", current: selectedPackage, next: pendingPackage,
      hasExtraTests: cart.length > 1, message: replacementSelection?.message }} onKeep={() => setPendingPackage(null)} onConfirm={replacePackage} />}
    {pendingFacility && <HealthCartChangeDialog change={{ kind: "centre", name: resolveHealthFacility(FACILITIES, pendingFacility)?.name ?? "the new centre", count: cart.length }}
      onKeep={keepFacility} onConfirm={() => applyFacility(pendingFacility)} />}

    {checkout.dialog}
    {paymentOpen && <RazorpayDemo fee={pricing.total} busy={busy} expired={false} onPay={finishPayment} onClose={() => { setPaymentOpen(false); if (stage !== "cancelled") go("cancelled"); }} />}
    <ClinicalFloatingSideActions mobileVisible={stage === "browse" && cart.length === 0 ? undefined : false} />
  </div>;
}
