"use client";

import BlogArticleCard from "@/components/blog/BlogArticleCard";
import WholeCardCarousel from "@/components/ui/WholeCardCarousel";
import styles from "./EmergencyPage.module.css";

export interface GuideItem {
  title: string; link: string; image: string; author: string; category: string; date: string; href: string;
}

export default function EmergencyGuideCarousel({ items, labelledBy, staticMotion = false }: {
  items: GuideItem[]; labelledBy: string; staticMotion?: boolean;
}) {
  return <WholeCardCarousel label="Guides" labelledBy={labelledBy} staticMotion={staticMotion}>
    {items.map(item => <BlogArticleCard key={item.link} title={item.title} href={item.href} image={item.image}
      date={item.date} external readingPreview sectionActions className={`${styles.readingCard} ${styles.guideCard}`}
      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" />)}
  </WholeCardCarousel>;
}
