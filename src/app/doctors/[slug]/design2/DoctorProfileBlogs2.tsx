"use client";

import BlogArticleCard from "@/components/blog/BlogArticleCard";
import HorizontalMediaRail from "@/components/ui/HorizontalMediaRail";
import type { DoctorProfilePreviewContent } from "@/features/search/doctorProfilePreview";
import ProfileSampleLabel from "./ProfileSampleLabel";
import styles from "@/components/ui/profile/ProfilePage.module.css";
import blogStyles from "./DoctorProfileBlogs2.module.css";

export default function DoctorProfileBlogs2({ content, doctorName, embedded = false }: { content: DoctorProfilePreviewContent; doctorName?: string; embedded?: boolean }) {
  const { articles, sampleFields } = content;
  if (!articles.length) return null;
  const Heading = embedded ? "h3" : "h2";
  const normalize = (value: string) => value.toLowerCase().replace(/^dr\.?\s*/, "").replace(/[^a-z0-9]/g, "");
  const authored = articles.filter(article => doctorName && article.author && normalize(article.author) === normalize(doctorName));
  const related = articles.filter(article => !authored.includes(article));
  const groups = [
    { key: "authored", title: "Articles by this doctor", items: authored },
    { key: "related", title: "Related reading", items: related },
  ].filter(group => group.items.length);
  return <section id="profile-blogs" className={`${styles.chapter} ${blogStyles.section} ${embedded ? blogStyles.embedded : ""}`}
    aria-labelledby="profile-blogs-heading">
    {groups.map((group, index) => <HorizontalMediaRail variant={embedded ? "edge" : "default"} pagination={embedded} key={group.key} id={`profile-blogs-${group.key}`} labelledBy={index === 0 ? "profile-blogs-heading" : `profile-blogs-${group.key}-heading`} itemLabel="articles"
      heading={<div className={`${styles.chapterHeading} ${blogStyles.header}`}>
        <Heading id={index === 0 ? "profile-blogs-heading" : `profile-blogs-${group.key}-heading`}>{group.title}<ProfileSampleLabel show={sampleFields.includes("articles")} /></Heading>
      </div>}>
      {group.items.map(article => <BlogArticleCard
        key={article.url || article.title}
        title={article.title}
        href={article.url || undefined}
        image={article.thumbnail}
        category={article.category}
        date={article.date}
        author={article.author}
        headingLevel={embedded ? "h4" : "h3"}
        external
        landscape
        eager
        sizes="(min-width: 1280px) 530px, (min-width: 768px) calc((100vw - 88px) / 2.25), 80vw"
      />)}
    </HorizontalMediaRail>)}
  </section>;
}
