import { ALL_SPECIALITIES, normalizeSpecialitySlug } from "@/data/specialities";

export interface ServiceCard {
  title: string;
  image: string;
  href: string;
  actionLabel: string;
}

const aliases: Record<string, string> = {
  "general-medicine": "internal-medicine", "orthopaedic-surgery": "orthopaedics",
  "solid-organ-and-bone-marrow-transplant": "haematology-bmt", "solid-organ-bone-marrow-transplant": "haematology-bmt",
  "obstetrics-gynaecology": "gynaecology", "medical-gastroenterology": "gastroenterology",
};

export function facilityServices(names: string[], booking: string): ServiceCard[] {
  return names.map(title => {
    const raw = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
    const slug = normalizeSpecialitySlug(aliases[raw] || raw);
    const spec = ALL_SPECIALITIES.find(s => s.slug === slug || s.shortName.toLowerCase() === title.toLowerCase());
    return {
      title, image: spec?.image || "/images/clinical-library/nh-palette/cards/procedures.webp",
      actionLabel: spec ? "Explore speciality" : "Find a doctor",
      href: spec ? `/specialities/${spec.slug}` : `${booking}&specialties=${encodeURIComponent(title)}`,
    };
  });
}
