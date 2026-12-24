"use client";

import { useState } from "react";
import controls from "@/components/ui/ListingControls.module.css";
import FacilitySpecialityCard from "./FacilitySpecialityCard";
import type { ServiceCard } from "./serviceDirectory";
import FacilityHeading from "./FacilityHeading";
import styles from "./FacilityProfile.module.css";

interface FacilityServicesProps {
  cards: ServiceCard[];
  unitName?: string;
  unitType?: "hospital" | "clinic";
}

export default function FacilityServices({
  cards,
  unitName,
  unitType = "hospital",
}: FacilityServicesProps) {
  const [limit, setLimit] = useState(6);

  if (!cards.length) return null;

  const heading = unitName ? `Services & Specialities at ${unitName}` : "Services & Specialities";

  return (
    <section id="services" className={styles.section} aria-label={heading}>
      <div className={styles.container}>
        <FacilityHeading centered>{heading}</FacilityHeading>
        <div className={styles.specialitiesGrid} data-count={Math.min(Math.min(cards.length, limit), 3)}>
          {cards.slice(0, limit).map((card) => (
            <FacilitySpecialityCard key={card.title} card={card} unitType={unitType} />
          ))}
        </div>
        {cards.length > limit && (
          <button
            type="button"
            className={controls.more}
            onClick={() => setLimit((prev) => prev + 6)}
          >
            Show more specialities
          </button>
        )}
      </div>
    </section>
  );
}
