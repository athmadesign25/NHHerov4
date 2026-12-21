"use client";

import BlogArticleCard from "@/components/blog/BlogArticleCard";
import styles from "./EmergencyNewsletterCard.module.css";

export default function EmergencyNewsletterCard({ title, image, href, sizes }: {
  title: string; image: string; href?: string; sizes?: string;
}) {
  const destination = href ?? `/emergency/newsletters/${title.toLowerCase().replace(" edition", "").replaceAll(" ", "-")}`;
  return <BlogArticleCard title={title} href={destination} image={image} readingPreview className={styles.card}
    sizes={sizes ?? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"} />;
}
