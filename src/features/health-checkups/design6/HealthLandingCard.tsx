"use client";

import HealthCartItemButton from "../HealthCartItemButton";

import { useId } from "react";
import Image from "next/image";
import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import Link from "next/link";
import { Clock3, FlaskConical, History } from "lucide-react";
import { money, type HealthItem } from "../catalog";
import { healthCardContent, healthPackageArtwork } from "../healthCardContent";
import { isHealthCatalogueDesign, type HealthDesign } from "../healthDesigns";
import HealthPlanCard from "../design8/HealthPlanCard";
import styles from "./HealthLandingCard.module.css";

interface Props {
  cityContext?: { label: string; from: boolean };
  design: HealthDesign;
  item: HealthItem;
  href: string;
  eager?: boolean;
  selected: boolean;
  included: boolean;
  onAdd: (source: HTMLElement) => void;
  onDetails: () => void;
  onTests: () => void;
  previouslyBooked?: boolean;
}

export default function HealthLandingCard({ href, item, design, cityContext, eager = false, selected, included, onAdd, onDetails, onTests, previouslyBooked = false }: Props) {
  const titleId = useId();
  const hasPrice = Number.isFinite(item.price) && item.price >= 0;
  const catalogue = isHealthCatalogueDesign(design);
  const selectionAction = <HealthCartItemButton item={item} selected={selected} included={included} className={styles.add}
    onClick={event => onAdd(event.currentTarget)} />;

  if (catalogue) {
    return <HealthPlanCard cityContext={cityContext} href={href} design={design} item={item} selected={selected} included={included} eager={eager} previouslyBooked={previouslyBooked}
      action={selectionAction} onDetails={onDetails} onTests={onTests} />;
  }

  const { originalPrice, testCount, groups, preparation, reportTime, samples, highlights } = healthCardContent(item);
  const showInclusions = Boolean(testCount && (item.kind === "package" || testCount > 1 || groups[0]?.parameters.length || highlights.length));
  const usefulPreparation = /confirm preparation instructions/i.test(preparation) ? "" : preparation;
  const fact = usefulPreparation || (reportTime ? `Reports: ${reportTime}` : samples.join(", "));
  const FactIcon = usefulPreparation || reportTime ? Clock3 : FlaskConical;

  return <article className={styles.card} data-kind={item.kind} data-selected={selected || undefined} aria-labelledby={titleId}>
    <div className={styles.body}>
      <div className={styles.content}>
        {previouslyBooked && <span className={styles.history}><History aria-hidden />Booked before</span>}
        <h3 id={titleId} className={styles.title}>
          <Link href={href} onNavigate={event => { event.preventDefault(); onDetails(); }}>{item.name}</Link>
        </h3>
        {showInclusions && <button type="button" className={styles.inclusions} onClick={onTests} aria-haspopup="dialog" aria-label={`View included tests for ${item.name}`}>
          <BookingActionLabel>Includes {testCount} {testCount === 1 ? "test" : "tests"}</BookingActionLabel>
        </button>}
        <Link className={styles.details} href={href} onNavigate={event => { event.preventDefault(); onDetails(); }}><BookingActionLabel>View details</BookingActionLabel></Link>
      </div>
      {item.kind === "package" && <div className={styles.artwork}>
        <Image src={healthPackageArtwork(item)} alt="" fill sizes="80px" priority={eager} className={styles.image} />
      </div>}
    </div>
    {item.kind === "package" && highlights.length > 0 && <p className={styles.highlights}>{highlights.slice(0, 2).join(" · ")}</p>}
    {fact && <p className={styles.fact}><FactIcon aria-hidden /><span>{fact}</span></p>}
    <footer className={styles.footer}>
      <div className={styles.prices}>
        {originalPrice !== undefined && <del aria-label={`Original price ${money(originalPrice)}`}>{money(originalPrice)}</del>}
        <strong className={hasPrice ? styles.price : styles.unpriced}>{hasPrice ? money(item.price) : "Price not listed"}</strong>
      </div>
      {selectionAction}
    </footer>
  </article>;
}
