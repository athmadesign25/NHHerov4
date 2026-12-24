import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import InsightByline from "@/app/insights/InsightByline";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import { DetailBulletList, DetailParagraph } from "@/components/ui/DetailReadingBlocks";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import PhotoBatchGallery, { type PhotoBatchItem } from "@/components/ui/PhotoBatchGallery";
import { DETAIL_WHITE_PAGE_VARS } from "@/lib/useHeroShrink";
import { getNewsArticleBySlug } from "../newsArticles";
import { getSopBucketBySlug } from "../sopBuckets";
import { formatDate } from "../MediaTile";
import styles from "./NewsArticle.module.css";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getNewsArticleBySlug(slug);
  if (!article) {
    return { title: "News & Media | Narayana Health" };
  }
  return {
    title: `${article.title} | Media & News | Narayana Health`,
    description: article.lead,
  };
}

export default async function NewsArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getNewsArticleBySlug(slug);
  if (!article) {
    notFound();
  }

  const bucket = getSopBucketBySlug(article.sopBucket);
  const categoryLabel = bucket?.label || article.kind;
  const categoryHref = bucket ? `/news-media/category/${bucket.slug}` : "/news-media";

  const readingText = [
    article.lead,
    ...article.sections.flatMap((section) => [
      section.heading ?? "",
      ...section.paragraphs,
      ...(section.bullets ?? []),
    ]),
  ];

  const publishedIso = article.date ?? "2026-11-01";
  const hasGallery = Boolean(article.photos && article.photos.length > 1);
  const galleryItems: PhotoBatchItem[] = hasGallery
    ? (article.photos ?? []).map((photo, idx) => ({
        id: `${article.slug}-photo-${idx}`,
        src: photo.src,
        caption: photo.caption,
        meta: `${categoryLabel}${article.date ? ` · ${formatDate(article.date)}` : ""}`,
        albumTitle: article.title,
      }))
    : [];

  return (
    <main className={styles.page} style={DETAIL_WHITE_PAGE_VARS} data-nav-theme="light">
      {/* ── Journal-Style Editorial Header ── */}
      <header className={styles.header}>
        <div className={styles.measure}>
          <Breadcrumbs
            theme="light"
            placement="page-heading"
            hideOnMobile
            showFullPath
            items={[
              { label: "Home", href: "/" },
              { label: "Media and News", href: "/news-media" },
              ...(bucket ? [{ label: bucket.label, href: categoryHref }] : []),
              { label: article.title },
            ]}
          />
          <Link className={styles.back} href={categoryHref}>
            <ArrowLeft size={16} aria-hidden="true" />
            {categoryLabel}
          </Link>

          <h1 className={styles.title}>{article.title}</h1>
          <p className={styles.lead}>{article.lead}</p>

          <InsightByline
            credit={{ name: article.creditName, subtitle: article.creditSubtitle }}
            published={publishedIso}
            text={readingText}
            shareTitle={article.title}
            shareSummary={article.lead}
          />

          {article.coverageLinks && article.coverageLinks.length > 0 && (
            <div className={styles.publicationsRow} aria-label="Published coverage links">
              <span className={styles.publicationsLabel}>Featured in:</span>
              <ul className={styles.publicationsList}>
                {article.coverageLinks.map((link, idx) => (
                  <li key={`${link.href}-${idx}`}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.publicationLink}
                      title={link.title}
                    >
                      <span>{link.publication}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </header>

      <DetailStickyBreadcrumb
        currentTitle={article.title}
        parentLabel={categoryLabel}
        parentHref={categoryHref}
        motionKey={`news-story-${article.slug}`}
        solidSurface
        untilId="news-story-content-end"
      />

      {/* ── Single-Column Reading Body ── */}
      <div className={styles.bodyWrap} data-nav-theme="light">
        <div className={styles.measure}>
          {hasGallery ? (
            <div className={styles.galleryBlock}>
              <PhotoBatchGallery
                items={galleryItems}
                batchSize={6}
                ariaLabel={`${article.title} photographs`}
                viewerLabel={`${article.title} photo viewer`}
              />
            </div>
          ) : article.image ? (
            <figure className={styles.singleFigure}>
              <div className={styles.singleImageFrame}>
                <Image
                  src={article.image}
                  alt={article.title}
                  fill
                  priority
                  sizes="(max-width: 768px) 94vw, 928px"
                  className={styles.singleImage}
                />
              </div>
              {article.imageCaption && (
                <figcaption className={styles.singleCaption}>{article.imageCaption}</figcaption>
              )}
            </figure>
          ) : null}

          <article className={styles.readingColumn} aria-label={article.title}>
            {article.sections.map((section, idx) => (
              <section key={idx} className={styles.section}>
                {section.heading && <h2 className={styles.sectionHeading}>{section.heading}</h2>}
                {section.paragraphs.map((paragraph, pIdx) => (
                  <DetailParagraph
                    key={pIdx}
                    spaceAfter={
                      pIdx < section.paragraphs.length - 1 || Boolean(section.bullets?.length)
                    }
                  >
                    {paragraph}
                  </DetailParagraph>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <DetailBulletList items={section.bullets} marginTop="none" />
                )}
              </section>
            ))}
          </article>
        </div>
      </div>

      <div id="news-story-content-end" aria-hidden="true" />

      <BlogCtaBanner
        bg="white"
        title="Media & Communications Desk"
        subtitle="For press enquiries, high-resolution photography, or leadership interviews, reach our communications team."
        primaryBtn={{ href: "/news-media#press-kit", text: "Open Press Kit" }}
        secondaryBtn={{ href: "/news-media", text: "Explore Media & News" }}
      />

      <ClinicalFloatingSideActions
        conditionTitle={article.title}
        pulseQuery={`Tell me more about ${article.title} at Narayana Health.`}
      />
    </main>
  );
}
