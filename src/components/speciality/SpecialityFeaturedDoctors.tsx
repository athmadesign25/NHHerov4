"use client";

import type { ReactNode } from "react";
import FeaturedDoctorsSection from "@/components/ui/FeaturedDoctorsSection";
import { getSpecialityFeaturedDoctors } from "@/data/specialityFeaturedDoctors";

export default function SpecialityFeaturedDoctors({ slug, isCardiac, heading }: {
  slug: string;
  isCardiac: boolean;
  heading: ReactNode;
}) {
  return (
    <FeaturedDoctorsSection
      doctors={getSpecialityFeaturedDoctors(slug, isCardiac)}
      dependencyKey={slug}
      hideHeader
      showExperience
      heading={heading}
    />
  );
}
