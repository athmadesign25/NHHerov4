import type { TechnologyItem } from "@/features/hospital-directory/components/sections/advance-technology/AdvanceTechnology";

export interface FacilityPublication {
  kind: string;
  title: string;
  date: string;
  href: string;
  image: string;
}

export interface FacilityProfile {
  source: string;
  relatedArticleSlug?: string;
  phone: string;
  address: string;
  email: string;
  tour: string;
  directions: string;
  map: string;
  overview: string[];
  heroImage?: string;
  heroAlternates?: string[];
  gallery: string[];
  googleRating?: { rating: number; reviewCountLabel?: string };
  stats: { label: string; value: string }[];
  technologies: TechnologyItem[];
  awards: { title: string; badgeImage: string; summary: string }[];
  packages: { title: string; description: string; code: string; image: string }[];
  news: FacilityPublication[];
  stories: FacilityPublication[];
  activities?: FacilityPublication[];
  faqs: { q: string; a: string }[];
}
