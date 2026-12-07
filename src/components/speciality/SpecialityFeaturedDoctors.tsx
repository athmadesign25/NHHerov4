"use client";

import FeaturedDoctorsSection from "@/components/ui/FeaturedDoctorsSection";
import { getSpecialityFeaturedDoctors } from "@/data/specialityFeaturedDoctors";

export default function SpecialityFeaturedDoctors({ slug, isCardiac }: { slug: string; isCardiac: boolean }) {
  const featuredDoctors = getSpecialityFeaturedDoctors(slug, isCardiac);
  return (
    <FeaturedDoctorsSection
      doctors={featuredDoctors}
      dependencyKey={slug}
      hideHeader
      showExperience
    />
  );
}
