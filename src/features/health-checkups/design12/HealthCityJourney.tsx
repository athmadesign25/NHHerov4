"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { catalogueTab, catalogueTypeFromTab, type HealthCatalogueType } from "@/lib/healthCatalogueEntry";
import { ShoppingCart } from "lucide-react";
import { useAuthState } from "@/features/auth/hooks/useAuthState";
import { getBookingMemberSelection, getServerBookingMemberSelection, subscribeBookingMembers } from "@/features/booking/shared/memberSelection";
import { navigateBookingScreen } from "@/features/booking/shared/bookingScreenMotion";
import { requestDoctorCity } from "@/features/search/doctorLocation";
import { requestDoctorPosition } from "@/features/search/doctorPosition";
import { fallbackHealthUnit, isCampusReferral, nearestHealthUnit, unitCatalogue } from "../design13/unitCatalogue";
import citiesData from "@/data/health-checkups/cities.json";
import { FACILITIES, ITEMS, money, type HealthItem } from "../catalog";
import { healthCityKey, healthCityOptions, healthFacilityServesCity, resolveHealthFacility } from "../healthFacilitySelection";
import { cityCatalogue, offeringKey, packageCovers, planAddition, visitOptions, type CityOffering, type VisitOption } from "./cityCatalogue";
import { useHealthMember } from "../HealthMemberContext";
import useHealthCartCheckout from "../useHealthCartCheckout";
import HealthMemberSelection from "../HealthMemberSelection";
import HealthVisitPlan, { HealthPlanButton } from "../design8/HealthVisitPlan";
import HealthCartPreview from "../HealthCartPreview";
import HealthDesignPreview from "../HealthDesignPreview";
import HealthListing3 from "../design3/HealthListing3";
import HealthCartItemButton from "../HealthCartItemButton";
import HealthSelectionFeedback, { type SelectionNotice } from "../HealthSelectionFeedback";
import HealthCartGlow from "../HealthCartGlow";
import HealthCartFlight, { type CartFlight } from "../HealthCartFlight";
import HealthDialog from "../HealthDialog";
import { healthItemDetailHref } from "../healthDetailTypes";
import { isUnitCatalogueDesign, resolveCartPreview, type CityCatalogueDesign } from "../healthDesigns";
import type { DetailCartControls } from "../HealthDetailCart";
import styles from "../HealthCheckups.module.css";
import detailStyles from "../HealthDetail.module.css";
import { lastBookedHealthUnit, getHealthBookingHistory, getServerHealthBookingHistory, subscribeHealthBookingHistory } from "../healthBookingHistory";

const cities = healthCityOptions(FACILITIES, citiesData);
const itemById = new Map(ITEMS.map(item => [item.id, item]));
const centreById = new Map(FACILITIES.map(facility => [facility.id, facility]));
const knownCity = (value: string | null) => cities.find(city => city.value === healthCityKey(value ?? ""))?.value;
// The local catalogue is immutable. Reuse each resolved directory while browsing.
const directoryCache = new Map<string, ReturnType<typeof cityCatalogue>>();
function catalogueFor(design: CityCatalogueDesign, location: string) {
  const key = design + "/" + location;
  const cached = directoryCache.get(key);
  if (cached) return cached;
  const catalogue = isUnitCatalogueDesign(design) ? unitCatalogue(centreById.get(location)) : cityCatalogue(location, FACILITIES, ITEMS);
  directoryCache.set(key, catalogue);
  return catalogue;
}

export interface CityReview {
  visit: VisitOption;
  unresolved: boolean;
  onRemove: (id: string) => void;
  onRestart: () => void;
  onChangeCentre?: () => void;
}
export interface CityDetail {
  catalogueType?: HealthCatalogueType;
  offer: CityOffering;
  city: string;
  label: string;
  browseHref: string;
  presenting: boolean;
}
interface Props {
  design: CityCatalogueDesign;
  detailId?: string;
  renderDetail?: (controls: DetailCartControls, detail: CityDetail) => ReactNode;
  renderBooking?: (review: CityReview) => ReactNode;
}

export default function HealthCityJourney({ design, detailId, renderDetail, renderBooking }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const presenting = design === "15" && params.get("present") === "1";
  const layout = presenting && !params.has("cartPreview") ? "centred" : resolveCartPreview(params) ?? "drawer";
  const byUnit = isUnitCatalogueDesign(design);
  const context = useHealthMember();
  const { ready } = context;
  const draft = byUnit ? context.unitSelection : context.citySelection;
  const save = byUnit ? context.setUnitSelection : context.setCitySelection;
  const { isUserLoggedIn } = useAuthState();
  const member = useSyncExternalStore(subscribeBookingMembers, getBookingMemberSelection, getServerBookingMemberSelection);
  const history = useSyncExternalStore(subscribeHealthBookingHistory, getHealthBookingHistory, getServerHealthBookingHistory);
  const memberId = ready && isUserLoggedIn ? member.selectedId : null;
  const deepItem = itemById.get(detailId ?? params.get("item") ?? "");
  const entryFacility = resolveHealthFacility(FACILITIES, deepItem?.facilityId ?? params.get("hospital"));
  const linkedCity = knownCity(params.get("city")) ?? knownCity(params.get("location"));
  const requestedCity = deepItem && entryFacility && (!linkedCity || !healthFacilityServesCity(entryFacility, linkedCity))
    ? knownCity(entryFacility.city) : linkedCity ?? knownCity(entryFacility?.city ?? null);
  const linkedUnit = resolveHealthFacility(FACILITIES, params.get("hospital"));
  const unit = resolveHealthFacility(FACILITIES, draft.unitId);
  const city = byUnit ? healthCityKey(unit?.city ?? "") : draft.city || requestedCity || "";
  const label = cities.find(value => value.value === city)?.label ?? "";
  const catalogueKey = byUnit ? unit?.id ?? "" : city;
  const model = catalogueFor(design, catalogueKey);
  const entries = useMemo(() => Array.from(model.offerings.values(), offering => offering.item), [model]);
  const catalogueType = catalogueTypeFromTab(params.get("tab"));
  const scopedEntries = useMemo(() => catalogueType ? entries.filter(item => item.kind === catalogueType) : entries, [entries, catalogueType]);
  const options = useMemo(() => visitOptions(model, draft.keys), [model, draft.keys]);
  const chosen = options.find(option => option.facility.id === draft.preferred) ?? (options.length === 1 ? options[0] : undefined);
  const estimate = chosen ?? options[0];
  const cart = estimate?.items ?? [];
  const pkg = cart.find(item => item.kind === "package");
  const variableTotal = !chosen && options.some(option => option.total !== estimate?.total);
  const [query, setQuery] = useState(params.get("q")?.slice(0, 120) ?? "");
  const [category, setCategory] = useState(params.get("focus") ?? "All");
  const [cityOpen, setCityOpen] = useState(false);
  const [chooseCentre, setChooseCentre] = useState(false);
  const [cartOpen, setCartOpen] = useState(params.get("cart") === "open");
  const [status, setStatus] = useState(byUnit ? "Finding your nearest centre…" : "Finding your city…");
  const [notice, setNotice] = useState<SelectionNotice | null>(null);
  const [flights, setFlights] = useState<CartFlight[]>([]);
  const [pending, setPending] = useState<{ title: string; message: string; label: string; apply: () => void; cancel?: () => void } | null>(null);
  const sequence = useRef(0);
  const finishFlight = useCallback((key: number) => setFlights(current => current.filter(flight => flight.key !== key)), []);
  const heading = useRef<HTMLHeadingElement>(null);
  const detectVersion = useRef(0);
  const routeCity = useRef<string | null>(null);
  const browse = new URLSearchParams({ design, cartPreview: layout });
  if (presenting) browse.set("present", "1");
  if (catalogueType) browse.set("tab", catalogueTab(catalogueType));
  if (byUnit && unit) browse.set("hospital", unit.id);
  if (city) browse.set("city", city);
  if (query.trim()) browse.set("q", query.trim());
  if (category !== "All") browse.set("focus", category);
  const browseHref = `/health-checkups?${browse}`;
  const checkout = useHealthCartCheckout(isUserLoggedIn, memberId, id => {
    if (!cart.length) return;
    save(current => ({ ...current, memberId: id }));
    setCartOpen(false);
    navigateBookingScreen("summary", () => router.push(`${browseHref}&step=review`));
  });

  function changeType(next?: HealthCatalogueType, focus = "All") {
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("tab", catalogueTab(next));
    else url.searchParams.delete("tab");
    if (focus === "All") url.searchParams.delete("focus");
    else url.searchParams.set("focus", focus);
    if (byUnit) setQuery("");
    if (!byUnit && query.trim()) url.searchParams.set("q", query.trim());
    else url.searchParams.delete("q");
    url.hash = "";
    setCategory(focus);
    window.history.replaceState(null, "", url);
  }

  function say(text: string, quiet = false) {
    setNotice({ id: ++sequence.current, text, tone: quiet ? "success" : "info", quiet });
  }
  function updateKeys(keys: string[], preferred = draft.preferred) {
    const remaining = visitOptions(model, keys);
    save({ unitId: draft.unitId, city, keys, memberId, preferred: remaining.some(row => row.facility.id === preferred) ? preferred : undefined });
  }
  function remove(id: string) {
    const item = itemById.get(id);
    if (!item) return;
    const remaining = draft.keys.filter(key => key !== offeringKey(item));
    updateKeys(remaining);
    if (!remaining.length && params.has("step")) router.replace(browseHref);
  }
  function add(item: HealthItem, source?: HTMLElement, toggle = true) {
    const offering = model.offerings.get(offeringKey(item));
    if (!offering) { say(byUnit ? "This item is unavailable at the selected centre." : "This item is unavailable in the selected city."); return; }
    if (draft.keys.includes(offering.key)) { if (toggle) remove(item.id); return; }
    const change = planAddition(model, draft.keys, offering);
    if (change.error) { say(change.error); return; }
    const origin = source?.closest("[data-health-item]")?.getBoundingClientRect() ?? source?.getBoundingClientRect();
    const apply = () => {
      updateKeys(change.keys);
      setPending(null);
      if (origin && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const flight = { key: ++sequence.current, item, origin };
        setFlights(current => [...current, flight]);
      }
      if (change.covered.length) say(`${change.covered.join(", ")} included in this package. You’ll pay for each test only once.`);
      else say(item.kind === "package" ? `Visit at ${centreById.get(item.facilityId)?.name}. Package added.` : `${item.name} added.`, item.kind !== "package");
    };
    if (change.displaced.length) {
      setPending({ title: "Update your cart?", message: `${item.name} is at ${centreById.get(item.facilityId)?.name}. Adding it will remove ${change.displaced.join(", ")} from this visit.`, label: "Update cart", apply });
    } else if (draft.preferred && !visitOptions(model, change.keys).some(option => option.facility.id === draft.preferred)) {
      const previous = centreById.get(draft.preferred);
      setPending({ title: "Change your visit centre?", message: `${item.name} is unavailable at ${previous?.name}. Adding it will change which centre you can visit. You’ll see the centre and total before booking.`, label: "Add and change centre", apply });
    } else apply();
  }

  function changeCity(next: string, external = false) {
    detectVersion.current++;
    setCityOpen(false);
    if (next === draft.city) return;
    const nextModel = cityCatalogue(next, FACILITIES, ITEMS);
    // Keep the largest set bookable in one visit, favouring an existing package on ties.
    const compatible = nextModel.centres.map(facility => draft.keys.filter(key =>
      nextModel.offerings.get(key)?.offers.some(item => item.facilityId === facility.id)));
    compatible.sort((a, b) => b.length - a.length || Number(b.includes(pkg?.id ?? "")) - Number(a.includes(pkg?.id ?? "")));
    const keep = compatible[0] ?? [];
    const lost = draft.keys.filter(key => !keep.includes(key)).map(key => model.offerings.get(key)?.item.name ?? key);
    const apply = () => {
      const preferred = visitOptions(nextModel, keep).some(option => option.facility.id === draft.preferred) ? draft.preferred : undefined;
      save({ city: next, keys: keep, memberId, preferred });
      if (draft.city) { setQuery(""); setCategory("All"); }
      setPending(null);
      try { sessionStorage.setItem("nh:health:city", next); } catch { /* Session storage is optional. */ }
      if (!detailId) {
        const url = new URL(window.location.href);
        url.searchParams.set("city", next);
        for (const key of ["hospital", "location", "item", "add", "step", ...(draft.city ? ["q", "focus"] : [])]) url.searchParams.delete(key);
        url.hash = "";
        window.history.replaceState(window.history.state, "", url);
      }
    };
    if (lost.length) setPending({ title: "Change city?", message: `These items can’t stay in the same booking in ${cities.find(entry => entry.value === next)?.label}: ${lost.join(", ")}.`, label: "Change city", apply,
      cancel: external ? () => router.replace(browseHref) : undefined });
    else apply();
  }

  useEffect(() => {
    if (byUnit || !requestedCity || requestedCity === routeCity.current) return;
    routeCity.current = requestedCity;
    if (!draft.city) save(current => ({ ...current, city: requestedCity }));
    else if (draft.city !== requestedCity) changeCity(requestedCity, true);
    // Respond once to an explicit city in an incoming route.
  }, [requestedCity]);
  useEffect(() => {
    if (byUnit || city) return;
    const version = ++detectVersion.current;
    const current = () => detectVersion.current === version;
    const timer = window.setTimeout(async () => {
      let remembered: string | undefined;
      try { remembered = knownCity(sessionStorage.getItem("nh:health:city")); } catch { /* Optional preference. */ }
      const result = remembered ? { city: remembered } : await requestDoctorCity(current);
      if (!current()) return;
      const next = knownCity(result.city ?? null);
      if (next) save(previous => previous.city ? previous : { ...previous, city: next });
      else setStatus("Choose your city to see available packages and lab tests.");
    }, 0);
    return () => { window.clearTimeout(timer); detectVersion.current++; };
  }, [byUnit, city, save]);
  useEffect(() => {
    if (draft.memberId && ready && draft.memberId !== memberId) {
      save(current => ({ ...current, keys: [], memberId }));
      setPending(null); setCartOpen(false); setChooseCentre(false);
    }
  }, [draft.memberId, memberId, ready, save]);

  useEffect(() => {
    if (params.get("cart") !== "open") return;
    const url = new URL(window.location.href);
    url.searchParams.delete("cart");
    window.history.replaceState(window.history.state, "", url);
  }, [params]);

  function changeUnit(id: string, fromRoute = false) {
    const next = centreById.get(id);
    if (!next) return;
    detectVersion.current++;
    setCityOpen(false);
    if (id === draft.unitId) return;
    const nextModel = catalogueFor(design, next.id);
    const keep = draft.keys.filter(key => {
      const previous = model.offerings.get(key)?.item;
      const replacement = nextModel.offerings.get(key)?.item;
      return previous && previous.id === replacement?.id;
    });
    const apply = () => {
      save({ city: healthCityKey(next.city), unitId: id, keys: keep, memberId });
      setPending(null);
      if (fromRoute) return;
      setCategory("All");
      const url = new URL(window.location.href);
      url.searchParams.set("hospital", id);
      url.searchParams.set("city", healthCityKey(next.city));
      for (const key of ["location", "focus", "item", "add", "step"]) url.searchParams.delete(key);
      window.history.replaceState(window.history.state, "", url);
    };
    if (keep.length === draft.keys.length) apply();
    else setPending({ title: "Change centre?", message: `Items booked at a different centre will be removed from your cart when you switch to ${next.name}.`,
      label: "Change centre", apply, cancel: fromRoute ? () => router.replace(browseHref) : undefined });
  }

  // Preserve a campus entry when the detail belongs to its International Wing.
  const itemUnit = deepItem && (linkedUnit ?? unit);
  const entryUnit = deepItem && itemUnit && (deepItem.facilityId === itemUnit.id || (isCampusReferral(itemUnit.id, deepItem)))
    ? itemUnit : entryFacility;
  const unitRoute = useRef("");
  useEffect(() => {
    if (!byUnit) return;
    const target = entryUnit ?? (linkedCity && unit && !healthFacilityServesCity(unit, linkedCity) ? fallbackHealthUnit(linkedCity) : undefined);
    if (!target) { unitRoute.current = ""; return; }
    if (unitRoute.current === target.id) return;
    unitRoute.current = target.id;
    changeUnit(target.id, true);
  }, [byUnit, entryUnit, linkedCity, unit]);

  useEffect(() => {
    if (!byUnit || unit || entryUnit) return;
    const version = ++detectVersion.current;
    const current = () => version === detectVersion.current;
    const applyDetectedUnit = (next: ReturnType<typeof fallbackHealthUnit>) => {
      if (!current()) return;
      detectVersion.current++;
      if (next) save(previous => ({ ...previous, unitId: next.id, city: healthCityKey(next.city) }));
      else setStatus("Choose a centre to see available packages and tests.");
    };
    const fallback = () => fallbackHealthUnit(linkedCity, isUserLoggedIn ? lastBookedHealthUnit() : null);
    // Browser location timeouts can exclude time spent waiting for permission.
    const deadline = window.setTimeout(() => applyDetectedUnit(fallback()), 10000);
    const timer = window.setTimeout(async () => {
      const { position } = await requestDoctorPosition(current);
      if (!current()) return;
      window.clearTimeout(deadline);
      const candidates = linkedCity ? FACILITIES.filter(f => healthFacilityServesCity(f, linkedCity)) : FACILITIES;
      applyDetectedUnit((position && nearestHealthUnit(position, candidates)) ?? fallback());
    }, 0);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(deadline);
      detectVersion.current++;
    };
  }, [byUnit, unit, entryUnit, linkedCity, isUserLoggedIn, save]);

  const incoming = useRef("");
  useEffect(() => {
    if (!deepItem || detailId || !city || (byUnit && entryUnit?.id !== unit?.id) || pending || requestedCity && requestedCity !== city) return;
    const entry = params.toString();
    if (incoming.current === entry) return;
    incoming.current = entry;
    if (params.get("add") === "1") {
      add(deepItem, undefined, false);
      window.history.replaceState(window.history.state, "", browseHref);
    } else {
      const href = new URL(healthItemDetailHref(deepItem, design, layout, city, catalogueType, presenting), window.location.origin);
      if (byUnit && unit) href.searchParams.set("hospital", unit.id);
      router.replace(href.pathname + href.search);
    }
    // Consume an incoming item only once.
  }, [deepItem, detailId, city, pending, requestedCity, params]);

  function openDetails(item: HealthItem) {
    window.history.replaceState(window.history.state, "", `${browseHref}#health-card-${encodeURIComponent(item.id)}`);
    const href = new URL(healthItemDetailHref(item, design, layout, city, catalogueType, presenting), window.location.origin);
    if (byUnit && unit) href.searchParams.set("hospital", unit.id);
    if (query.trim()) href.searchParams.set("q", query.trim());
    if (category !== "All") href.searchParams.set("focus", category);
    router.push(href.pathname + href.search);
  }
  const detailOffer = deepItem && (!byUnit || entryUnit?.id === unit?.id) && model.offerings.get(offeringKey(deepItem));
  const review = !detailId && Boolean(renderBooking && memberId && estimate && ["review", "confirmed", "cancelled"].includes(params.get("step") ?? ""));
  const pickingCentre = review && chooseCentre;
  const onBrowse = () => { setChooseCentre(false); router.push(browseHref); };
  const cartLabel = chosen?.facility.name ?? unit?.name ?? (cart.length ? `Choose from ${options.length} centres in ${label}` : label);
  const multiple = options.length > 1;
  const displaySummary = <button type="button" className={detailStyles.cartSummary} onClick={() => setCartOpen(true)} aria-haspopup="dialog">
    <HealthCartGlow />
    <span data-health-cart-target className={detailStyles.bag}><ShoppingCart aria-hidden /></span>
    <span className={detailStyles.summaryCopy}><strong>Your cart</strong><small>{cart.length ? `${cart.length} ${cart.length === 1 ? "item" : "items"} · ${variableTotal ? "From " : ""}${money(estimate!.total)}` : "Empty"}</small></span>
  </button>;

  return <>
    {review && estimate && renderBooking && renderBooking({ visit: estimate, unresolved: !chosen, onRemove: remove, onRestart: () => updateKeys([]),
      onChangeCentre: multiple ? () => setChooseCentre(true) : undefined })}
    {pickingCentre && <HealthDialog title="Choose a centre" onClose={() => setChooseCentre(false)}>
      <p className={styles.dialogSub}>These centres offer everything in your cart. Prices shown are for your full visit.</p>
      <div className={styles.facilities}>{options.map(option => <button type="button" key={option.facility.id} onClick={() => {
        save(current => ({ ...current, preferred: option.facility.id })); setChooseCentre(false);
      }}><span><strong>{option.facility.name}</strong><small>{option.facility.address}</small></span><strong>{money(option.total)}</strong></button>)}</div>
    </HealthDialog>}
    {!review && (renderDetail && detailOffer ? renderDetail({
      status: draft.keys.includes(detailOffer.key) ? "selected" : packageCovers(pkg, detailOffer) ? "included" : undefined,
      purchase: className => <HealthCartItemButton item={deepItem!} className={className} selected={draft.keys.includes(detailOffer.key)} included={packageCovers(pkg, detailOffer)} onClick={event => add(deepItem!, event.currentTarget)} />,
      summary: displaySummary,
    }, { offer: detailOffer, city, label, browseHref, catalogueType, presenting }) : <div className={styles.page} data-health-design={design} data-toolbar-cart-listing>
      <div className={styles.container}><HealthListing3 variant={design} cartPreview={layout} presenting={presenting} catalogueHeading={{ title: label ? `Checkups & tests in ${label}` : "Checkups & tests", ref: heading }}
        cityScope={{ allItems: entries, label, status, type: catalogueType, onTypeChange: changeType, onSelect: byUnit ? changeUnit : changeCity, cardContext: item => {
          const offer = model.offerings.get(offeringKey(item))!;
          const count = new Set(offer.offers.map(value => value.facilityId)).size;
          if (byUnit && unit && isCampusReferral(unit.id, item)) return { label: "Available at International Wing", from: false };
          return { label: count === 1 ? centreById.get(item.facilityId)!.name : `Available at ${count} centres`, from: offer.varies };
        } }}
        cartControl={<HealthPlanButton count={cart.length} open={cartOpen} onOpen={() => setCartOpen(true)} />}
        cities={cities} facility={byUnit ? unit : undefined} facilities={byUnit ? FACILITIES : model.centres} initialCity={city || undefined} facilityOpen={cityOpen}
        onOpenFacility={() => setCityOpen(true)} onCloseFacility={() => setCityOpen(false)} onFacility={byUnit ? changeUnit : changeCity}
        catalog={scopedEntries} query={query} onQuery={setQuery} category={category} onCategory={setCategory} tab={catalogueType ?? "package"} onTab={changeType}
        ids={entries.filter(item => draft.keys.includes(offeringKey(item))).map(item => item.id)}
        bookedIds={memberId ? entries.filter(item => model.offerings.get(offeringKey(item))!.offers.some(offer => history[memberId]?.includes(offer.id))).map(item => item.id) : []}
        includedIds={entries.filter(item => packageCovers(pkg, model.offerings.get(offeringKey(item))!)).map(item => item.id)}
        onDetails={openDetails} onAdd={(item, source) => add(item, source)} /></div>
      {!presenting && <HealthDesignPreview design={design} cartPreview={layout} hasSelection={false} onChange={design => router.push(`/health-checkups?design=${design}&cartPreview=${layout}`)} />}
    </div>)}
    {cartOpen && !checkout.dialog && <HealthVisitPlan items={cart} centre={cartLabel} centrePhoto={chosen?.facility.photoSrc}
      priceFrom={variableTotal} cityScope={byUnit ? undefined : label} centrePending={!chosen} nextStep={checkout.nextStep} centred={layout === "centred"}
      previewSwitch={!presenting && <HealthCartPreview layout={layout} floating />} onMemberSelected={checkout.onReview} onContinue={checkout.start}
      memberControl={memberId && <HealthMemberSelection identity={checkout.identity} cartLayout={layout} hasCart={Boolean(cart.length)} />}
      onClose={() => setCartOpen(false)} onClear={() => updateKeys([])} onRemove={remove}
      onBrowse={() => { setCartOpen(false); if (detailId) onBrowse(); }} />}
    {checkout.dialog}
    {pending && <HealthDialog title={pending.title} onClose={() => { pending.cancel?.(); setPending(null); }}>
      <p className={styles.dialogSub}>{pending.message}</p>
      <div className={styles.modalActions}><button className={styles.textButton} onClick={() => { pending.cancel?.(); setPending(null); }}>Keep my selection</button>
        <button className={styles.primary} onClick={pending.apply}>{pending.label}</button></div>
    </HealthDialog>}
    {flights.map(flight => <HealthCartFlight key={flight.key} flight={flight} showArtwork active={!cartOpen} onFinish={finishFlight} />)}
    <HealthSelectionFeedback notice={notice} onDismiss={() => setNotice(null)} />
  </>;
}
