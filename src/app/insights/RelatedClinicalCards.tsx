import { buildCardHoverReading } from "@/components/ui/CardTitleText";
import LibraryPhotoCard from "@/components/ui/LibraryPhotoCard";
import type { DiseaseItem } from "@/data/diseasesData";
import type { SymptomItem } from "@/data/symptomsData";
import type { TreatmentProcedureItem } from "@/data/treatmentsProceduresData";
import { warmClinicalImage } from "@/lib/clinicalCardImage";
import { ClinicalCardCarousel } from "@/components/ui/NearbyClinicalCarousels";

type ClinicalItem = TreatmentProcedureItem | DiseaseItem | SymptomItem;

export const relatedCardSizes = "(max-width: 425px) 84vw, (max-width: 1920px) 360px, 24vw";

function details(item: ClinicalItem) {
  if ("severity" in item) return {
    href: `/symptoms/${item.slug}`,
    metadata: <><span>{item.severity}</span><span>{item.urgencyLevel}</span></>,
  };
  if ("stageOrType" in item) return {
    href: `/diseases/${item.slug}`,
    metadata: <><span>{item.stageOrType}</span><span>Comprehensive Care</span></>,
  };
  return {
    href: `/procedures/${item.slug}`,
    metadata: <>
      {item.hospitalStay && <span>Stay: {item.hospitalStay}</span>}
      {item.recoveryTime && <span>Recovery: {item.recoveryTime}</span>}
    </>,
  };
}

export default function RelatedClinicalCards({ id, title, items }: { id: string; title: string; items: ClinicalItem[] }) {
  const directoryLink = id === "procedures"
    ? { href: "/procedures", label: "View all procedures" }
    : { href: "/symptoms", label: "View all symptoms" };
  return (
    <ClinicalCardCarousel id={id} title={title} itemLabel={id} directoryLink={directoryLink}>
      {items.map(item => {
        const { href, metadata } = details(item);
        return (
          <LibraryPhotoCard
            key={href}
            placement="compact"
            title={item.shortTitle}
            category={item.speciality}
            image={item.cardImage ?? warmClinicalImage(item.image, "card")}
            sizes={relatedCardSizes}
            description={buildCardHoverReading([item.overview, item.summary])}
            metadata={metadata}
            primary={{ href, label: "Read more" }}
          />
        );
      })}
    </ClinicalCardCarousel>
  );
}
