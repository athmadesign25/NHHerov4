"use client";

import HealthCartItemButton from "../HealthCartItemButton";

import { useId } from "react";
import Image from "next/image";
import Link from "next/link";
import { Building2, CalendarDays, History } from "lucide-react";
import { money, type HealthItem } from "../catalog";
import { healthCardContent } from "../healthCardContent";
import { healthItemDetailHref } from "../healthDetailTypes";
import { resolveHealthPackageImage } from "../packageImage";
import styles from "./HealthDiscoveryCard.module.css";

interface Props {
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

function itemImage(item: HealthItem) {
  return resolveHealthPackageImage(item.name, item.image, item.kind);
}

/** Source facts lead; imagery and the purchase action support the decision. */
export default function HealthDiscoveryCard({ href, item, eager = false, selected, included, onAdd, onDetails, onTests, previouslyBooked = false }: Props) {
  const titleId = useId();
  const hasPrice = Number.isFinite(item.price) && item.price >= 0;
  const { originalPrice, testCount, highlights, samples, preparation, reportTime } = healthCardContent(item);
  const shortDescription = !highlights.length && item.description.trim().length <= 110 ? item.description.trim() : "";

  return <article className={styles.card} data-kind={item.kind} data-selected={selected || undefined} aria-labelledby={titleId}>
    <div className={styles.content}>
      {previouslyBooked && <span className={styles.history}><History aria-hidden />Booked before</span>}
      <div className={styles.intro}>
        <div className={styles.identity}>
          <h3 id={titleId} className={styles.title}>
            <Link href={href} onNavigate={(event) => {
              event.preventDefault();
              onDetails();
            }}>{item.name}</Link>
          </h3>
          {testCount ? <button type="button" className={styles.includes} onClick={onTests} aria-haspopup="dialog" aria-label={`View included tests for ${item.name}`}>
            Includes {testCount} {testCount === 1 ? "test" : "tests"}
          </button> : <button type="button" className={styles.includes} onClick={onDetails} aria-label={`View details for ${item.name}`}>
            View details
          </button>}
        </div>
        <button type="button" className={styles.visual} onClick={onDetails} aria-label={`View ${item.name}`} tabIndex={-1}>
          <Image src={itemImage(item)} alt="" fill sizes="80px" priority={eager} className={styles.image} />
        </button>
      </div>
      {highlights.length > 0 && <div className={styles.coverage}>
        <span className={styles.label}>Key inclusions</span>
        <p>{highlights.join(" · ")}</p>
      </div>}
      {shortDescription && <p className={styles.summary}>{shortDescription}</p>}
      {(samples.length > 0 || preparation || reportTime) && <dl className={styles.facts}>
        {samples.length > 0 && <div><dt>Sample</dt><dd>{samples.join(", ")}</dd></div>}
        {preparation && <div><dt>Preparation</dt><dd>{preparation}</dd></div>}
        {reportTime && <div><dt>Reports</dt><dd>{reportTime}</dd></div>}
      </dl>}
      <div className={styles.visit}>
        <span><Building2 aria-hidden />Centre visit</span>
        {item.requiresSlot && <span><CalendarDays aria-hidden />Choose a time at checkout</span>}
      </div>
    </div>
    <footer className={styles.footer}>
        <div className={styles.prices}>
          {originalPrice !== undefined && <del aria-label={`Original price ${money(originalPrice)}`}>{money(originalPrice)}</del>}
          <strong className={hasPrice ? styles.price : styles.unpriced}>{hasPrice ? money(item.price) : "Price not listed"}</strong>
        </div>
        <HealthCartItemButton item={item} selected={selected} included={included} className={styles.select}
          onClick={event => onAdd(event.currentTarget)} />
    </footer>
  </article>;
}
