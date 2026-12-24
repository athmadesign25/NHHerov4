"use client";

import LibraryPhotoCard from "@/components/ui/LibraryPhotoCard";
import type { ServiceCard } from "./serviceDirectory";

export default function FacilitySpecialityCard({
  card,
  unitType = "hospital",
}: {
  card: ServiceCard;
  unitType?: "hospital" | "clinic";
}) {
  return (
    <LibraryPhotoCard
      heading="h3"
      title={card.title}
      category={card.category}
      image={card.image}
      description={card.description}
      metadata={
        <>
          <span>{card.stat ? `${card.stat.value} ${card.stat.label}` : "Specialist Care"}</span>
          <span>{card.isCoE ? "Centre of Excellence" : unitType === "clinic" ? "Outpatient Care" : "OPD & Inpatient"}</span>
        </>
      }
      secondary={card.readHref ? [{ href: card.readHref, label: "Read more" }] : undefined}
      primary={{ href: card.doctorsHref, label: "Find a doctor" }}
      showMobileMetadata
    />
  );
}
