import type { MetadataRoute } from "next";
import { caseStudies } from "@/data/caseStudies";
import { caseStudyUrl } from "./catalogue";

export default function sitemap(): MetadataRoute.Sitemap {
  const published = caseStudies.filter(study => study.status === "published");
  return [
    ...(published.length && published.length === caseStudies.length ? [{ url: caseStudyUrl }] : []),
    ...published.map(study => ({ url: `${caseStudyUrl}/${study.slug}`, lastModified: study.published })),
  ];
}
