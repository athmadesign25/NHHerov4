"use client";

import { useSearchParams } from "next/navigation";
import { useContext, useRef } from "react";
import { HealthMemberContext } from "./HealthMemberContext";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import { money, type HealthFacility, type HealthItem } from "./catalog";
import { healthItemDetailHref, type HealthDetailSource } from "./healthDetailTypes";
import { isCityCatalogueDesign, DEFAULT_HEALTH_DESIGN, resolveCartPreview, type HealthCartLayout, type HealthDesign } from "./healthDesigns";
import ProfileIntroduction from "@/components/ui/profile/ProfileIntroduction";
import ProfileContent from "@/components/ui/profile/ProfileContent";
import type { ProfileSectionNavigation } from "@/components/ui/profile/ProfileSectionPicker";
import ProfileActionDock from "@/components/ui/profile/ProfileActionDock";
import ProfileChapter from "@/components/ui/profile/ProfileChapter";
import useProfileFocusClearance from "@/components/ui/profile/useProfileFocusClearance";
import layout from "@/components/ui/profile/ProfilePage.module.css";
import dockStyles from "@/components/ui/profile/ProfileActionDock.module.css";
import heroAction from "@/components/ui/profile/ProfileHeroAction.module.css";
import HealthProfileHero from "./HealthProfileHero";
import HealthTestGroups from "./HealthTestGroups";
import { healthCardContent, healthPackageArtwork } from "./healthCardContent";
import HealthDetailBooking from "./HealthDetailBooking";
import HealthCityJourney, { type CityDetail } from "./design12/HealthCityJourney";
import HealthDetailCart, { type DetailCartControls } from "./HealthDetailCart";
import styles from "./HealthDetail.module.css";

interface Props { item: HealthItem & HealthDetailSource; facility: HealthFacility; design?: HealthDesign; relatedPackages?: HealthItem[] }

function officialSourceLink(value?: string): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && (url.hostname === "www.narayanahealth.org" || url.hostname === "narayanahealth.org") ? url.href : undefined;
  } catch { return undefined; }
}

export default function HealthDetail(props: Props) {
  const design = props.design ?? DEFAULT_HEALTH_DESIGN;
  const cartPreview = resolveCartPreview(useSearchParams());
  if (isCityCatalogueDesign(design)) return <HealthCityJourney design={design} detailId={props.item.id} renderDetail={(cart, cityDetail) =>
    <HealthDetailContent {...props} cart={cart} cityDetail={cityDetail} cartPreview={cartPreview} />} />;
  if (design === "8" || cartPreview) {
    return <HealthDetailCart cartPreview={cartPreview} design={design} item={props.item} facility={props.facility}>
      {cart => <HealthDetailContent {...props} cartPreview={cartPreview} cart={cart} />}
    </HealthDetailCart>;
  }
  return <HealthDetailContent {...props} />;
}

function HealthDetailContent({ item, facility, design = DEFAULT_HEALTH_DESIGN, relatedPackages = [], cart, cartPreview, cityDetail }: Props & { cityDetail?: CityDetail; cart?: DetailCartControls; cartPreview?: HealthCartLayout }) {
  const page = useProfileFocusClearance();
  const navigation = useRef<ProfileSectionNavigation>(null);
  const visit = useContext(HealthMemberContext);
  const dock = useRef<HTMLElement>(null);
  const detail = item.details;
  const image = item.kind === "package" ? healthPackageArtwork(item)
    : item.image ?? (detail?.contentType ? undefined : "/health-checkups/lab-tests-v1.webp");
  const contentLabel = item.kind === "package" ? "Health package" : detail?.contentType === "imaging" ? "Diagnostic imaging" : detail?.contentType === "service" ? "Health service" : "Lab test";
  const sourceAbout = detail?.about.filter(text => text.trim()) ?? [];
  const about = sourceAbout.length ? sourceAbout : item.description?.trim() ? [item.description.trim()] : [];
  const catalogue = healthCardContent(item);
  const samples = catalogue.samples;
  const groups = detail?.testGroups.filter(group => group.name.trim()) ?? [];
  if (!groups.length && !detail?.profileTestGroups?.length && item.kind === "package") {
    if (catalogue.groups.length) groups.push(...catalogue.groups);
    else groups.push(...item.inclusions.filter(name => name.trim()).map(name => ({ name, parameters: [] })));
  }
  const profiles = detail?.profileTestGroups?.filter(group => group.name.trim()) ?? [];
  const benefits = detail?.benefits?.filter(entry => entry.description.trim()) ?? [];
  const instructionGroups = detail?.instructionGroups?.map(group => ({ ...group, paragraphs: group.paragraphs.filter(text => text.trim()), items: group.items?.filter(text => text.trim()) })).filter(group => group.paragraphs.length || group.items?.length) ?? [];
  const sourceInstructions = detail?.instructions.filter(text => text.trim()) ?? [];
  const instructions = sourceInstructions.length ? sourceInstructions : !instructionGroups.length && item.preparation?.trim() ? [item.preparation.trim()] : [];
  const extraSections = detail?.sections?.filter(section => section.paragraphs.some(text => text.trim()) || section.items?.some(text => text.trim())) ?? [];
  const hasTestCount = item.kind === "package" && Number.isInteger(item.testCount) && item.testCount > 0;
  const reportTime = item.reportTime?.trim();
  const hasPrice = Number.isFinite(item.price) && item.price >= 0;
  const hasDetailContent = about.length || groups.length || profiles.length || benefits.length || instructionGroups.length || instructions.length || extraSections.length;
  const sourceLink = officialSourceLink(item.sourceUrl);
  const browseQuery = new URLSearchParams({ hospital: item.facilityId });
  if (cartPreview) { browseQuery.set("design", design); browseQuery.set("cartPreview", cartPreview); }
  if (item.kind === "test") browseQuery.set("tab", "tests");
  const selectedIds = visit?.selection?.facilityId === facility.id ? visit.selection.ids : [];
  const inCart = selectedIds.includes(item.id);
  const included = relatedPackages.some(entry => selectedIds.includes(entry.id) && entry.includedTestIds.includes(item.id));
  const cartQuery = new URLSearchParams(browseQuery);
  cartQuery.set("cart", "open");
  const addQuery = new URLSearchParams(browseQuery);
  addQuery.set("item", item.id);
  addQuery.set("add", "1");
  const groupHeading = item.kind === "package" ? "Tests included" : "Test details";
  const facts = [
    ...(hasTestCount ? [{ label: "Tests included", value: String(item.testCount) }] : []),
    ...(samples.length ? [{ label: "Sample required", value: samples.join(", ") }] : []),
    ...(reportTime ? [{ label: "Report availability", value: reportTime }] : []),
  ];
  const availableSections = [
    ...(about.length ? [{ id: "about-package", label: "About" }] : []),
    ...(benefits.length ? [{ id: "health-benefits", label: "Benefits" }] : []),
    ...(groups.length || profiles.length ? [{ id: "included-tests", label: groupHeading }] : []),
    ...(instructions.length || instructionGroups.length ? [{ id: "checkup-instructions", label: "Preparation" }] : []),
    ...extraSections.map((section, index) => ({ id: `package-section-${index}`, label: section.title })),
    { id: "where-to-book", label: "Where to book" },
  ];

  const cityOffers = cityDetail?.offer.offers;
  const centreCount = new Set(cityOffers?.map(offer => offer.facilityId)).size;
  const scopeLabel = centreCount > 1 ? `Available at ${centreCount} centres` : facility.name;
  const price = hasPrice ? `${cityDetail?.offer.varies ? "From " : ""}${money(cityDetail?.offer.item.price ?? item.price)}` : "Price not listed";
  const priceCaption = cart?.status === "included" ? "In your package" : cart?.status === "selected" ? "In your cart" : `${contentLabel} price`;
  const priceBlock = cart ? <span className={styles.detailPrice}>
    <small>{priceCaption}</small><strong>{cart.status === "included" ? "Included" : price}</strong>
  </span> : <strong>{price}</strong>;
  const cartAction = (className: string) => hasPrice ? <Link className={className} href={`/health-checkups?${inCart || included ? cartQuery : addQuery}`}
      onClick={event => {
        if (!inCart && !included && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
          visit?.rememberAddOrigin(item.id, event.currentTarget.getBoundingClientRect());
        }
      }}>{inCart || included ? "View cart" : "Add to cart"}</Link>
    : <button className={className} type="button" disabled>Add to cart</button>;

  const actions = cart?.purchase ?? cartAction;
  return <main ref={page} className={layout.page} data-health-profile data-detail-cart={cart ? true : undefined} data-nav-theme="light">
    <HealthProfileHero name={item.name} kind={contentLabel} subtitle={detail?.subtitle} image={image}
      browseHref={cityDetail ? `${cityDetail.browseHref}#health-card-${encodeURIComponent(cityDetail.offer.item.id)}` : `/health-checkups?${browseQuery}${design === "11" ? `#health-card-${encodeURIComponent(item.id)}` : ""}`} shareHref={healthItemDetailHref(item, cityDetail ? design : undefined, cityDetail ? cartPreview : undefined, cityDetail?.city, cityDetail?.catalogueType, cityDetail?.presenting)} facility={scopeLabel} city={cityDetail?.label ?? facility.city}
      facts={facts} price={priceBlock} action={actions(heroAction.button)} onNavigate={keyboard => navigation.current?.navigate("where-to-book", keyboard)} />
    <ProfileContent sections={availableSections.map(({ id, label }) => [id, label])} label={`${item.name} details`}
      indexAccessory={cart && <div className={styles.railCart}>{cart.summary}</div>}
      navigationLabel={`${item.kind === "package" ? "Package" : "Test"} details sections`} ref={navigation}>
      {!hasDetailContent && <div className={styles.missingDetails}><p>For detailed information and preparation instructions, please contact the centre.</p>{sourceLink && <a className={styles.back} href={sourceLink} target="_blank" rel="noopener noreferrer">View on Narayana Health<ArrowUpRight aria-hidden /></a>}</div>}
      {about.length > 0 && <ProfileChapter id="about-package" title={item.kind === "package" ? "About this package" : detail?.contentType === "service" ? "About this service" : "What is this test?"}><ProfileIntroduction paragraphs={about} id="health-introduction" expandLabel="Read more" /></ProfileChapter>}
      {benefits.length > 0 && <ProfileChapter id="health-benefits" title={item.kind === "package" ? "Package benefits" : "Test benefits"}><ul className={styles.instructions}>{benefits.map((benefit, index) => <li key={index}>{benefit.title && <strong>{benefit.title} </strong>}{benefit.description}</li>)}</ul></ProfileChapter>}
      {(groups.length > 0 || profiles.length > 0) && <ProfileChapter id="included-tests" title={groupHeading}>
        {groups.length > 0 && <HealthTestGroups key={`${item.id}-tests`} groups={groups} idPrefix="test-parameters" />}
        {profiles.length > 0 && <div className={styles.profileTests}><h3>Detailed test list</h3><HealthTestGroups key={`${item.id}-profiles`} groups={profiles} idPrefix="profile-test-parameters" headingLevel={4} /></div>}
      </ProfileChapter>}
      {(instructions.length > 0 || instructionGroups.length > 0) && <ProfileChapter id="checkup-instructions" title="How to prepare">
        {instructionGroups.length > 0 ? <div className={styles.instructionGroups}>{instructionGroups.map((group, index) => <div key={`${group.title}-${index}`}><h3>{group.title}</h3>{group.paragraphs.length > 0 && <div className={layout.prose}>{group.paragraphs.map((text, textIndex) => <p key={textIndex}>{text}</p>)}</div>}{group.items?.length ? <ul className={styles.instructions}>{group.items.map((text, textIndex) => <li key={textIndex}>{text}</li>)}</ul> : null}</div>)}</div> : <ul className={styles.instructions}>{instructions.map((instruction, index) => <li key={index}>{instruction}</li>)}</ul>}
      </ProfileChapter>}
      {extraSections.map((section, index) => <ProfileChapter key={`${section.title}-${index}`} id={`package-section-${index}`} title={section.title}><div className={layout.prose}>{section.paragraphs.filter(Boolean).map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}</div>{section.items?.length ? <ul className={styles.instructions}>{section.items.map((text, itemIndex) => <li key={itemIndex}>{text}</li>)}</ul> : null}</ProfileChapter>)}
      {detail?.editorial && <details className={layout.disclosure}><summary>Information sources<ChevronDown aria-hidden size={18} /></summary><ul className={layout.publications}>{detail.editorial.sources.map(url => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{new URL(url).hostname.replace("www.", "")} — {decodeURIComponent(url.split("/").filter(Boolean).at(-1) || "Reference").replace(/\.html?$|\.pdf$/i, "").replace(/-/g, " ")}</a></li>)}</ul></details>}
      <HealthDetailBooking cityDetail={cityDetail} cartPreview={cartPreview} item={item} facility={facility} design={design} relatedPackages={relatedPackages} />
    </ProfileContent>
    <ProfileActionDock dockRef={dock} title={item.name} subtitle={scopeLabel} revealAfterHeroAction={Boolean(cart)}
      persistentQuery={cart ? "(max-width: 960px), (max-height: 640px)" : undefined}
      label={cart ? `Booking actions for ${item.name}` : `Select this ${contentLabel.toLowerCase()}`}
      bookable={hasPrice} thumbnail={image && <Image className={styles.thumbnail} src={image} alt="" width={48} height={48} />}>
      {cart && <div className={styles.dockCart}>{cart.summary}</div>}
      <div className={styles.cartRow}>
        {priceBlock}{actions(dockStyles.primary)}
      </div>
    </ProfileActionDock>
  </main>;
}
