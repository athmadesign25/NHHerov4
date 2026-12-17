"use client";

import React, { useMemo, useState } from "react";
import { BookOpen, Play, Stethoscope, Users } from "lucide-react";
import GalleryViewer from "@/app/news-media/GalleryViewer";
import type { MediaStory } from "@/app/news-media/media";
import videoCoversData from "@/app/news-media/videoCovers.json";
import type { FacilityProfile } from "@/components/facility/profileTypes";
import { buildCardHoverReading } from "@/components/ui/CardTitleText";
import LibraryPhotoCard, { CardAuthor } from "@/components/ui/LibraryPhotoCard";
import MiniFilterChip from "@/components/ui/MiniFilterChip";
import { ClinicalCardCarousel } from "@/components/ui/NearbyClinicalCarousels";
import { ARTICLES_DIRECTORY_DATA, resolveArticleDepartment } from "@/data/articlesDirectoryData";
import profilesData from "@/data/facilityProfiles.json";
import { youtubeId } from "@/features/search/doctorProfilePresentation";
import { capturedDoctorProfiles } from "@/features/search/doctorProfileSource";
import { warmClinicalImage } from "@/lib/clinicalCardImage";
import styles from "./ClinicalMediaSection.module.css";

type MediaKind = "blog" | "explainer" | "testimonial";
type FilterTab = "all" | MediaKind;

interface ClinicalMediaItem {
  id: string;
  kind: MediaKind;
  eyebrow: string;
  title: string;
  image: string;
  description: string;
  authorName: string;
  authorAvatar?: string;
  dateLabel?: string;
  href?: string;
  mediaStory?: MediaStory;
}

const videoCovers: Record<string, string> = videoCoversData;
const facilityProfiles: Record<string, FacilityProfile> = profilesData as Record<string, FacilityProfile>;

const SPECIALITY_KEYWORDS: Record<string, RegExp> = {
  cardiology: /heart|cardiac|cardio|angio|bypass|stent|valve|aortic|ecg|cholesterol|blood pressure/i,
  oncology: /cancer|onco|tumour|tumor|chemo|radiation|breast|lung cancer|biopsy|leukaemia|myeloma/i,
  neurology: /brain|neuro|stroke|epilepsy|migraine|seizure|spine|parkinson|dementia|headache/i,
  orthopaedics: /knee|hip|joint|bone|ortho|spine|acl|cartilage|arthritis|fracture|sports injury/i,
  gastroenterology: /liver|gastro|stomach|digestive|endoscopy|gerd|gallbladder|hernia|pancreas|colon/i,
  nephrology: /kidney|renal|dialysis|transplant|nephro|creatinine/i,
  urology: /urolog|prostate|kidney stone|bladder|urinary/i,
  pulmonology: /lung|pulmo|asthma|copd|breath|chest|respiratory|sleep apnea/i,
  endocrinology: /diabet|thyroid|hormone|endocrin|insulin|sugar|metabolic/i,
  paediatrics: /child|paediatric|pediatric|baby|infant|kids|neonatal|newborn/i,
  "general-surgery": /laparoscop|hernia|gallbladder|appendic|surgery|surgical|minimal/i,
};

function formatShortDate(iso?: string): string | undefined {
  if (!iso) return undefined;
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return iso;
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(parsed);
}

function isPatientStoryTitle(title: string): boolean {
  return /\b(story|journey|survivor|recovery|patient|miracle|experience|testimonial|saved|life|wins|returns|living with|overcomes)\b/i.test(
    title
  );
}

interface ClinicalMediaSectionProps {
  id?: string;
  specialitySlug: string;
  specialityName: string;
  topicTitle: string;
}

/**
 * 2-column reading-layout Media section combining Related Blogs, Doctor Explainers,
 * and Patient Video Testimonials matched to the procedure or disease speciality.
 */
export default function ClinicalMediaSection({
  id = "media",
  specialitySlug,
  specialityName,
  topicTitle,
}: ClinicalMediaSectionProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [activeVideo, setActiveVideo] = useState<MediaStory | null>(null);

  const allItems = useMemo<ClinicalMediaItem[]>(() => {
    const dept = resolveArticleDepartment(specialitySlug, specialityName);
    const keywordRx =
      SPECIALITY_KEYWORDS[dept.key] ??
      new RegExp(specialityName.split(/\s+|&/).filter((w) => w.length > 3).join("|") || "health", "i");

    // 1. Related Blogs (same department first, padded cleanly to 3 guides)
    const sameDeptBlogs = ARTICLES_DIRECTORY_DATA.filter(
      (a) =>
        resolveArticleDepartment(a.categorySlug, a.category).key === dept.key ||
        keywordRx.test(`${a.title} ${a.category} ${a.summary}`)
    );
    const blogPool = [
      ...sameDeptBlogs,
      ...ARTICLES_DIRECTORY_DATA.filter((a) => !sameDeptBlogs.some((b) => b.slug === a.slug)),
    ].slice(0, 3);

    const blogItems: ClinicalMediaItem[] = blogPool.map((article) => ({
      id: `blog-${article.slug}`,
      kind: "blog",
      eyebrow: `Related Blog · ${article.category}`,
      title: article.title,
      image: article.cardImage ?? warmClinicalImage(article.image, "card"),
      description: buildCardHoverReading([article.overview, article.summary, article.sections?.[0]?.body]),
      authorName: article.author || "Narayana Health",
      authorAvatar: article.authorAvatar,
      dateLabel: article.publishedDate,
      href: `/blog/${article.slug}`,
    }));

    // 2. Doctor Explainer Videos (verified captured doctor profiles with local thumbnails)
    const seenVideoIds = new Set<string>();
    const explainerCandidates: { matched: boolean; item: ClinicalMediaItem }[] = [];

    for (const profile of capturedDoctorProfiles) {
      if (profile.isSample || !profile.videos?.items?.length) continue;
      const specBlob = [
        ...profile.overview.mainSpecialties,
        ...profile.overview.subSpecialties,
        profile.overview.designation,
      ].join(" ");

      for (const vid of profile.videos.items) {
        const ytId = youtubeId(vid.url);
        if (!ytId || seenVideoIds.has(ytId)) continue;
        const cover =
          (vid.thumbnail?.startsWith("/") ? vid.thumbnail : undefined) ||
          videoCovers[ytId];
        if (!cover) continue;
        seenVideoIds.add(ytId);

        const matched = keywordRx.test(`${vid.title} ${specBlob}`);
        const speaker = vid.speaker || profile.name;
        const href = `https://www.youtube.com/watch?v=${ytId}`;

        explainerCandidates.push({
          matched,
          item: {
            id: `explainer-${ytId}`,
            kind: "explainer",
            eyebrow: "Doctor Explainer",
            title: vid.title,
            image: cover,
            description: `Clinical explainer by ${speaker} covering symptoms, diagnosis, and evidence-based care pathways.`,
            authorName: speaker,
            authorAvatar: profile.overview.image?.startsWith("/") ? profile.overview.image : undefined,
            dateLabel: formatShortDate(vid.date),
            mediaStory: {
              title: vid.title,
              kind: "Doctor Explainer",
              image: cover,
              source: speaker,
              date: vid.date,
              videoId: ytId,
              href,
            },
          },
        });
      }
    }

    const explainerItems = [
      ...explainerCandidates.filter((c) => c.matched).map((c) => c.item),
      ...explainerCandidates.filter((c) => !c.matched).map((c) => c.item),
    ].slice(0, 3);

    // 3. Video Testimonials & Clinical Care Stories (verified facilityProfiles YouTube videos)
    const testimonialCandidates: { score: number; item: ClinicalMediaItem }[] = [];

    for (const profile of Object.values(facilityProfiles)) {
      const mediaList = (profile as FacilityProfile & {
        media?: { kind?: string; title?: string; date?: string; image?: string; href?: string }[];
      }).media;
      if (!Array.isArray(mediaList)) continue;

      for (const entry of mediaList) {
        if (!entry.href || !entry.title) continue;
        const ytId = youtubeId(entry.href);
        if (!ytId || seenVideoIds.has(ytId)) continue;
        const cover =
          videoCovers[ytId] ||
          (entry.image?.startsWith("/") ? entry.image : undefined);
        if (!cover) continue;
        seenVideoIds.add(ytId);

        const matchesSpec = keywordRx.test(entry.title);
        const isTestimonial = isPatientStoryTitle(entry.title);
        const score = (matchesSpec ? 2 : 0) + (isTestimonial ? 1 : 0);
        const kindLabel = isTestimonial ? "Patient Testimonial" : "Care Story";
        const href = `https://www.youtube.com/watch?v=${ytId}`;

        testimonialCandidates.push({
          score,
          item: {
            id: `testimonial-${ytId}`,
            kind: "testimonial",
            eyebrow: kindLabel,
            title: entry.title,
            image: cover,
            description: `Watch real care experiences and recovery insights from Narayana Health specialists and patients.`,
            authorName: "Narayana Health",
            dateLabel: formatShortDate(entry.date),
            mediaStory: {
              title: entry.title,
              kind: kindLabel,
              image: cover,
              source: "Narayana Health",
              date: entry.date,
              videoId: ytId,
              href,
            },
          },
        });
      }
    }

    const testimonialItems = testimonialCandidates
      .sort((a, b) => b.score - a.score)
      .map((c) => c.item)
      .slice(0, 3);

    // Interleave cleanly so the default "All" view immediately showcases Blogs + Explainers + Testimonials
    const interleaved: ClinicalMediaItem[] = [];
    const maxLen = Math.max(blogItems.length, explainerItems.length, testimonialItems.length);
    for (let i = 0; i < maxLen; i += 1) {
      if (blogItems[i]) interleaved.push(blogItems[i]);
      if (explainerItems[i]) interleaved.push(explainerItems[i]);
      if (testimonialItems[i]) interleaved.push(testimonialItems[i]);
    }
    return interleaved;
  }, [specialitySlug, specialityName]);

  const counts = useMemo(
    () => ({
      all: allItems.length,
      blog: allItems.filter((i) => i.kind === "blog").length,
      explainer: allItems.filter((i) => i.kind === "explainer").length,
      testimonial: allItems.filter((i) => i.kind === "testimonial").length,
    }),
    [allItems]
  );

  const visibleItems = useMemo(
    () => (activeTab === "all" ? allItems : allItems.filter((item) => item.kind === activeTab)),
    [allItems, activeTab]
  );

  if (!allItems.length) return null;

  const allTabs: { id: FilterTab; label: string; count: number; icon?: React.ReactNode }[] = [
    { id: "all", label: `All (${counts.all})`, count: counts.all },
    { id: "blog", label: "Related Blogs", count: counts.blog, icon: <BookOpen size={14} aria-hidden="true" /> },
    { id: "explainer", label: "Doctor Explainers", count: counts.explainer, icon: <Stethoscope size={14} aria-hidden="true" /> },
    { id: "testimonial", label: "Video Testimonials", count: counts.testimonial, icon: <Users size={14} aria-hidden="true" /> },
  ];
  const tabs = allTabs.filter((t) => t.count > 0);

  return (
    <>
      <ClinicalCardCarousel
        id={id}
        title="Related Blogs & Video Insights"
        subtitle={`Explore doctor explainers, patient stories, and clinical reading guides related to ${topicTitle}:`}
        itemLabel="media items"
        filterBar={
          tabs.length > 2 ? (
            <div className={styles.filterRow} role="group" aria-label="Filter related media by type">
              {tabs.map((tab) => (
                <MiniFilterChip
                  key={tab.id}
                  label={tab.label}
                  icon={tab.icon}
                  selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                />
              ))}
            </div>
          ) : undefined
        }
        directoryLink={{ href: "/news-media", label: "Explore all stories & media" }}
      >
        {visibleItems.map((item) => (
          <LibraryPhotoCard
            key={item.id}
            placement="compact"
            heading="h3"
            title={item.title}
            category={item.eyebrow}
            image={item.image}
            description={item.description}
            badge={
              item.mediaStory ? (
                <span className={styles.videoBadge}>
                  <Play size={11} fill="currentColor" aria-hidden="true" />
                  <span>Video</span>
                </span>
              ) : undefined
            }
            metadata={
              <>
                <CardAuthor name={item.authorName} avatar={item.authorAvatar} />
                {item.dateLabel && <span>{item.dateLabel}</span>}
              </>
            }
            primary={
              item.mediaStory
                ? {
                    label: "Watch video",
                    opensDialog: true,
                    onActivate: () => setActiveVideo(item.mediaStory ?? null),
                  }
                : {
                    label: "Read article",
                    href: item.href ?? "/blog",
                  }
            }
          />
        ))}
      </ClinicalCardCarousel>

      {activeVideo && (
        <GalleryViewer story={activeVideo} close={() => setActiveVideo(null)} />
      )}
    </>
  );
}
