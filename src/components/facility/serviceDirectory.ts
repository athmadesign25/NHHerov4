import { ALL_SPECIALITIES, normalizeSpecialitySlug, type SpecialityMeta } from "@/data/specialities";

export interface ServiceCard {
  title: string;
  category: string;
  image: string;
  description: string;
  doctorsHref: string;
  readHref?: string;
  stat?: SpecialityMeta["stat"];
  isCoE?: boolean;
}

const aliases: Record<string, string> = {
  "general-medicine": "internal-medicine",
  "orthopaedic-surgery": "orthopaedics",
  "solid-organ-and-bone-marrow-transplant": "haematology-bmt",
  "solid-organ-bone-marrow-transplant": "haematology-bmt",
  "obstetrics-gynaecology": "gynaecology",
  "medical-gastroenterology": "gastroenterology",
};

export function facilityServices(names: string[], booking: string): ServiceCard[] {
  return names.map((title) => {
    const raw = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
    const slug = normalizeSpecialitySlug(aliases[raw] || raw);
    const spec = ALL_SPECIALITIES.find(
      (s) => s.slug === slug || s.shortName.toLowerCase() === title.toLowerCase()
    );
    const conditionNote = spec?.keyConditions?.length
      ? ` Covers ${spec.keyConditions.slice(0, 3).join(", ")}.`
      : "";
    return {
      title,
      category: spec?.category || "Clinical Speciality",
      image: spec?.cardImage ?? (spec?.image || "/images/clinical-library/nh-palette/cards/procedures.webp"),
      description: spec
        ? `${spec.tagline}.${conditionNote}`
        : `Dedicated ${title} consultations, diagnostics, and multidisciplinary care.`,
      doctorsHref: `${booking}&specialties=${encodeURIComponent(spec?.name || title)}`,
      readHref: spec ? `/specialities/${spec.slug}` : undefined,
      stat: spec?.stat,
      isCoE: spec?.isCoE,
    };
  });
}
