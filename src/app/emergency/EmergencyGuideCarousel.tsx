"use client";

import BlogArticleCard from "@/components/blog/BlogArticleCard";
import HorizontalMediaRail from "@/components/ui/HorizontalMediaRail";

export interface GuideItem {
  title: string; link: string; image: string; author: string; category: string; date: string; href: string;
}

export default function EmergencyGuideCarousel({ items, labelledBy }: {
  items: GuideItem[]; labelledBy: string;
}) {
  return <HorizontalMediaRail id={`${labelledBy}-rail`} itemLabel="guides" labelledBy={labelledBy} variant="edge" pagination>
    {items.map(item => <BlogArticleCard key={item.link} title={item.title} href={item.href} image={item.image}
      date={item.date} external readingPreview eager
      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" />)}
  </HorizontalMediaRail>;
}
