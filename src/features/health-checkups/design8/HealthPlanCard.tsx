import { useId, type PointerEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import PreventivePackage from "../design15/PreventivePackage";
import { money, type HealthItem } from "../catalog";
import { healthCardContent, healthPackageArtwork } from "../healthCardContent";
import { isCityCatalogueDesign, type CityCatalogueDesign } from "../healthDesigns";
import HealthTestHeader from "./HealthTestHeader";
import styles from "./HealthVisitPlan.module.css";

// Follow the homepage tilt, with less travel in the tighter listing grid.
function tiltPackage({ currentTarget: card, clientX, clientY, pointerType }: PointerEvent<HTMLElement>) {
  if (pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
  const bounds = card.getBoundingClientRect();
  const x = (clientX - bounds.left) / bounds.width - 0.5;
  const y = (clientY - bounds.top) / bounds.height - 0.5;
  const range = 4;
  card.style.setProperty("--package-tilt", `rotateX(${(-y * range).toFixed(2)}deg) rotateY(${(x * range).toFixed(2)}deg)`);
}

interface Props {
  cityContext?: { label: string; from: boolean };
  design: "8" | "9" | "11" | CityCatalogueDesign;
  item: HealthItem;
  href: string;
  selected: boolean;
  included: boolean;
  previouslyBooked: boolean;
  eager: boolean;
  action: ReactNode;
  onDetails: () => void;
  onTests: () => void;
}

export default function HealthPlanCard({ href, design, cityContext, item, selected, included, previouslyBooked, eager, action, onDetails, onTests }: Props) {
  const titleId = useId();
  const content = healthCardContent(item);
  const { samples, preparation, reportTime, testCount, originalPrice } = content;
  const isPackage = item.kind === "package";
  const compact = design === "15";
  const photo = isPackage && healthPackageArtwork(item);
  const price = Number.isFinite(item.price) && item.price >= 0 ? money(item.price) : "Price not listed";
  const preparationNote = /confirm preparation instructions/i.test(preparation) ? "" : preparation;
  const facts = [samples.length ? `Sample: ${samples.join(", ")}` : "", preparationNote, reportTime && `Reports: ${reportTime}`].filter(Boolean);
  const showInclusions = testCount !== undefined && (isPackage || testCount > 1);
  const testCountLabel = `${testCount} ${testCount === 1 ? "test" : "tests"}`;
  const details = { href, onNavigate(event: { preventDefault: () => void }) { event.preventDefault(); onDetails(); } };

  return <article id={design === "11" || isCityCatalogueDesign(design) ? `health-card-${item.id}` : undefined} data-health-item={item.id}
    onPointerMove={compact && isPackage ? tiltPackage : undefined}
    onPointerLeave={compact && isPackage ? event => event.currentTarget.style.removeProperty("--package-tilt") : undefined}
    className={styles.card} data-compact={compact || undefined} data-light-card={design !== "9" || undefined} data-kind={item.kind} data-selected={selected || included || undefined} aria-labelledby={titleId}>
    {compact && isPackage ? <PreventivePackage item={item} content={content} titleId={titleId} href={href}
      previouslyBooked={previouslyBooked} centre={cityContext?.label} eager={eager} onDetails={onDetails} onTests={onTests} /> : <>
      {isPackage ? <header className={styles.cardHead}>
        {photo && <span className={styles.artFrame}><Image className={styles.artwork} src={photo} alt="" fill
          sizes="(min-width: 768px) 220px, 45vw" loading={eager ? "eager" : "lazy"} /></span>}
        <div>
          {previouslyBooked && <p className={styles.meta}>Booked before</p>}
          <h3 id={titleId}><Link {...details}>{item.name}</Link></h3>
        </div>
      </header> : <HealthTestHeader compact={compact} href={href} item={item} titleId={titleId} previouslyBooked={previouslyBooked} onDetails={onDetails} detailsLabel={design !== "9" ? "Test details" : undefined} />}
      {(cityContext || isPackage || item.description || facts.length > 0 || showInclusions) && <div className={styles.cardBody}>
        {cityContext && <p className={styles.meta}>{cityContext.label}</p>}
        {item.description && <p className={styles.description}>{item.description}</p>}
        {facts.length > 0 && <p className={styles.facts}>{facts.join(" · ")}</p>}
        {(isPackage || showInclusions) && <div className={styles.links}>
          {showInclusions && <button type="button" onClick={onTests} aria-haspopup="dialog" aria-label={design !== "9" ? `View ${testCountLabel} included in ${item.name}` : `View included tests for ${item.name}`}>
            {design !== "9" ? `View ${testCountLabel}` : `${testCountLabel} included`}
          </button>}
          {isPackage && <Link {...details} aria-label={design !== "9" ? `Package details for ${item.name}` : undefined}>{design !== "9" ? "Package details" : "View details"}</Link>}
        </div>}
      </div>}
    </>}
    <footer className={styles.cardFooter}>
      <div className={styles.cardPrice}><strong>{cityContext?.from && "From "}{price}</strong>{originalPrice !== undefined && <del aria-label={`Original price ${money(originalPrice)}`}>{money(originalPrice)}</del>}</div>
      {action}
    </footer>
  </article>;
}
