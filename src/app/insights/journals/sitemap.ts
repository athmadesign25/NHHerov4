import type { MetadataRoute } from "next";
import { journals } from "@/data/journals";
import { journalUrl } from "./catalogue";

export default function sitemap(): MetadataRoute.Sitemap {
  const publicJournals = journals.filter(item => item.status === "published" && !item.noIndex);
  if (!publicJournals.length) return [];
  return [
    { url: journalUrl },
    ...publicJournals.map(item => ({ url: item.canonical ?? `${journalUrl}/${item.slug}`, lastModified: item.updated })),
  ];
}
