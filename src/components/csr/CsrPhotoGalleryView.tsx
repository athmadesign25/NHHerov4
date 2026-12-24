"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Camera,
  GraduationCap,
  Heart,
  MapPin,
  Stethoscope,
  Users,
} from "lucide-react";
import InsightByline from "@/app/insights/InsightByline";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import { DetailBulletList, DetailParagraph } from "@/components/ui/DetailReadingBlocks";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import HorizontalMediaRail from "@/components/ui/HorizontalMediaRail";
import LibraryPhotoCard from "@/components/ui/LibraryPhotoCard";
import MiniFilterChip from "@/components/ui/MiniFilterChip";
import PatientEnquiryModal from "@/components/ui/PatientEnquiryModal";
import PhotoBatchGallery, { type PhotoBatchItem } from "@/components/ui/PhotoBatchGallery";
import { DETAIL_WHITE_PAGE_VARS } from "@/lib/useHeroShrink";
import {
  getCsrProgramById,
  type CsrActivityAlbum,
  type CsrActivityStoryBlock,
} from "@/data/csrData";
import styles from "./CsrPhotoGalleryView.module.css";

interface EditorialStoryRow {
  id: string;
  eyebrow: string;
  title: string;
  summary: string;
  highlights?: string[];
  image: string;
  imageAlt: string;
  ctaLabel: string;
  ctaHref: string;
}

interface CsrPhotoGalleryViewProps {
  /** Present on single-album pages (/csr/activities/[slug]). Omit on /csr/activities. */
  album?: CsrActivityAlbum;
  /** Other CSR albums shown in the bottom rail on single-album pages. */
  otherAlbums?: CsrActivityAlbum[];
  /** Full list of albums used on the unified /csr/activities photo gallery page. */
  albums?: CsrActivityAlbum[];
}

const CATEGORY_ICONS: Record<CsrActivityAlbum["category"], typeof Stethoscope> = {
  "Health Camps": Stethoscope,
  "Community Drives": Users,
  "Paediatric Care": Heart,
  "Education & Radio": GraduationCap,
};

function toStoryRow(
  album: CsrActivityAlbum,
  block: CsrActivityStoryBlock,
  index: number,
  isAllView: boolean,
): EditorialStoryRow {
  return {
    id: `${album.id}-story-${index}`,
    eyebrow: isAllView ? `${album.category} · ${album.location}` : block.eyebrow,
    title: block.title,
    summary: block.paragraphs[0] ?? album.summary,
    highlights: isAllView ? undefined : block.highlights,
    image: block.image,
    imageAlt: block.imageCaption,
    ctaLabel: isAllView ? "View album" : (block.ctaLabel ?? album.relatedLabel),
    ctaHref: isAllView ? `/csr/activities/${album.id}` : (block.ctaHref ?? album.relatedHref),
  };
}

export default function CsrPhotoGalleryView({
  album,
  otherAlbums = [],
  albums = [],
}: CsrPhotoGalleryViewProps) {
  const isAllView = !album;
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [requestedPhotoSrc, setRequestedPhotoSrc] = useState<string | null>(null);
  const [isCsrDeskOpen, setIsCsrDeskOpen] = useState(false);

  const categories = useMemo(() => {
    if (!isAllView) return [];
    return ["All", ...Array.from(new Set(albums.map((item) => item.category)))];
  }, [isAllView, albums]);

  const activeAlbums = useMemo(() => {
    if (album) return [album];
    if (selectedCategory === "All") return albums;
    return albums.filter((item) => item.category === selectedCategory);
  }, [album, albums, selectedCategory]);

  const galleryItems = useMemo<PhotoBatchItem[]>(
    () =>
      activeAlbums.flatMap((entry) =>
        entry.photos.map((photo, idx) => ({
          id: `${entry.id}-${idx}`,
          src: photo.src,
          caption: photo.caption,
          meta: `${entry.category} · ${entry.location} · ${entry.displayDate}`,
          albumTitle: entry.title,
          albumHref: isAllView ? `/csr/activities/${entry.id}` : undefined,
        })),
      ),
    [activeAlbums, isAllView],
  );

  const storyRows = useMemo<EditorialStoryRow[]>(() => {
    if (album) {
      return album.storyBlocks.map((block, idx) => toStoryRow(album, block, idx, false));
    }
    return activeAlbums
      .map((entry) => {
        const leadBlock = entry.storyBlocks[0];
        return leadBlock ? toStoryRow(entry, leadBlock, 0, true) : null;
      })
      .filter((row): row is EditorialStoryRow => row !== null);
  }, [album, activeAlbums]);

  const totalPhotoCount = useMemo(() => {
    if (album) return album.photos.length;
    return albums.reduce((sum, entry) => sum + entry.photos.length, 0);
  }, [album, albums]);

  const parentCategory = album ? getCsrProgramById(album.programId) : null;
  const parentLabel = parentCategory ? parentCategory.shortTitle : "CSR Overview";
  const parentHref = parentCategory ? `/csr/${parentCategory.id}` : "/csr";

  const breadcrumbs = album
    ? [
        { label: "Home", href: "/" },
        { label: "About Narayana Health", href: "/about-us" },
        { label: "CSR", href: "/csr" },
        ...(parentCategory
          ? [{ label: parentCategory.shortTitle, href: `/csr/${parentCategory.id}` }]
          : [{ label: "Photo Gallery", href: "/csr/activities" }]),
        { label: album.title },
      ]
    : [
        { label: "Home", href: "/" },
        { label: "About Narayana Health", href: "/about-us" },
        { label: "CSR", href: "/csr" },
        { label: "Photo Gallery" },
      ];

  const headerTitle = album ? album.title : "CSR Photo Gallery";
  const headerLead = album
    ? album.summary
    : "Illustrative field moments from Narayana Health’s outreach camps, paediatric care, and community drives.";

  const readingText = useMemo(
    () => [
      headerLead,
      ...storyRows.flatMap((row) => [row.title, row.summary, ...(row.highlights ?? [])]),
    ],
    [headerLead, storyRows],
  );

  return (
    <main className={styles.page} style={DETAIL_WHITE_PAGE_VARS} data-nav-theme="light">
      {/* ── Newsroom / Journal-Aligned Editorial Header ── */}
      <header className={styles.header}>
        <div className={styles.measure}>
          <Breadcrumbs
            theme="light"
            placement="page-heading"
            hideOnMobile
            showFullPath
            items={breadcrumbs}
          />
          <Link className={styles.mobileBack} href={parentHref}>
            <ArrowLeft size={16} aria-hidden="true" />
            {parentLabel}
          </Link>

          <h1 className={styles.title}>{headerTitle}</h1>
          <p className={styles.lead}>{headerLead}</p>

          <InsightByline
            credit={
              album
                ? {
                    name: album.leadUnit,
                    subtitle: `${album.location} · ${album.impactNote}`,
                  }
                : {
                    name: "Narayana Hrudayalaya Foundation",
                    subtitle: `${totalPhotoCount} field photographs across ${albums.length} drives`,
                  }
            }
            published={album ? album.date : "2026-11-12"}
            text={readingText}
            shareTitle={headerTitle}
            shareSummary={headerLead}
          />
        </div>
      </header>

      <DetailStickyBreadcrumb
        currentTitle={album ? album.title : "CSR Photo Gallery"}
        parentLabel={parentLabel}
        parentHref={parentHref}
        motionKey={album ? album.id : "csr-activities-gallery"}
        solidSurface
        untilId="csr-gallery-content-end"
      />

      {/* ── Photo Gallery Section (6-Photo 3-Column Batch Carousel on Detail Page) ── */}
      <section
        id="photo-grid"
        className={styles.gallerySection}
        aria-label={album ? `${album.title} photos` : "CSR photo gallery"}
        data-nav-theme="light"
      >
        <div className={styles.measure}>
          {isAllView && categories.length > 2 && (
            <div
              className={styles.filterRow}
              role="group"
              aria-label="Filter CSR photographs by category"
            >
              {categories.map((cat) => {
                const Icon =
                  cat !== "All"
                    ? CATEGORY_ICONS[cat as CsrActivityAlbum["category"]]
                    : undefined;
                return (
                  <MiniFilterChip
                    key={cat}
                    label={cat === "All" ? `All (${totalPhotoCount})` : cat}
                    icon={Icon ? <Icon size={14} aria-hidden="true" /> : undefined}
                    selected={selectedCategory === cat}
                    onClick={() => setSelectedCategory(cat)}
                  />
                );
              })}
            </div>
          )}

          <PhotoBatchGallery
            key={isAllView ? selectedCategory : album.id}
            items={galleryItems}
            batchSize={isAllView ? 12 : 6}
            ariaLabel={album ? `${album.title} photographs` : "CSR field photographs"}
            viewerLabel="Full screen CSR photo viewer"
            requestedPhotoSrc={requestedPhotoSrc}
            onRequestedPhotoHandled={() => setRequestedPhotoSrc(null)}
          />
        </div>
      </section>

      {/* ── Categorised Split Section: Text Left, Photo Right ── */}
      {storyRows.length > 0 && (
        <section
          id="field-stories"
          className={styles.storiesSection}
          aria-labelledby="csr-field-stories-heading"
          data-nav-theme="light"
        >
          <div className={styles.measure}>
            <h2 id="csr-field-stories-heading" className={styles.storiesTitle}>
              {album ? "About this CSR" : "Field Highlights"}
            </h2>

            <div className={styles.storyStack}>
              {storyRows.map((row) => (
                <article key={row.id} className={styles.storyRow}>
                  <div className={styles.storyCopy}>
                    <span className={styles.storyCategory}>{row.eyebrow}</span>
                    <h3 className={styles.storyTitle}>{row.title}</h3>

                    <div className={styles.storyBody}>
                      <DetailParagraph spaceAfter={Boolean(row.highlights?.length)}>
                        {row.summary}
                      </DetailParagraph>
                      {row.highlights && row.highlights.length > 0 && (
                        <DetailBulletList items={row.highlights} marginTop="none" />
                      )}
                    </div>

                    <div className={styles.storyActions}>
                      {row.ctaHref === "/contact-us" ? (
                        <button
                          type="button"
                          className={styles.storyPrimaryCta}
                          onClick={() => setIsCsrDeskOpen(true)}
                        >
                          {row.ctaLabel}
                        </button>
                      ) : (
                        <Link href={row.ctaHref} className={styles.storyPrimaryCta}>
                          {row.ctaLabel}
                        </Link>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    className={styles.storyMediaButton}
                    onClick={() => setRequestedPhotoSrc(row.image)}
                    aria-label={`View full photo: ${row.imageAlt}`}
                  >
                    <Image
                      src={row.image}
                      alt={row.imageAlt}
                      fill
                      sizes="(max-width: 1024px) 94vw, 44vw"
                      className={styles.storyMediaImg}
                    />
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── More CSR Initiatives (Single-Album Page Only) ── */}
      {album && otherAlbums.length > 0 && (
        <section
          id="more-csr-albums"
          className={styles.moreSection}
          aria-labelledby="more-csr-albums-heading"
          data-nav-theme="light"
        >
          <div className={styles.measure}>
            <div className={styles.moreHeader}>
              <h2 id="more-csr-albums-heading" className={styles.moreTitle}>
                More CSR Initiatives
              </h2>
            </div>
          </div>

          <HorizontalMediaRail
            id="more-csr-albums-rail"
            labelledBy="more-csr-albums-heading"
            itemLabel="More CSR initiatives"
            variant="edge"
            pagination
          >
            {otherAlbums.map((other) => (
              <LibraryPhotoCard
                key={other.id}
                placement="rail"
                heading="h3"
                title={other.title}
                category={
                  <>
                    {other.category} · {other.displayDate}
                  </>
                }
                image={other.coverImage}
                description={other.summary}
                badge={
                  <span className={styles.photoBadge}>
                    <Camera size={12} aria-hidden="true" />
                    <span>{other.photos.length} photos</span>
                  </span>
                }
                metadata={
                  <>
                    <span className={styles.metaItem}>
                      <MapPin size={13} aria-hidden="true" />
                      {other.location}
                    </span>
                    <span className={styles.metaItem}>
                      <Calendar size={13} aria-hidden="true" />
                      {other.impactNote}
                    </span>
                  </>
                }
                primary={{
                  label: "Read more",
                  href: `/csr/activities/${other.id}`,
                }}
                showMobileMetadata
              />
            ))}
          </HorizontalMediaRail>
        </section>
      )}

      <div id="csr-gallery-content-end" aria-hidden="true" />

      <BlogCtaBanner
        bg="white"
        title="Partner with Narayana Health Foundation"
        subtitle="Connect with our CSR desk to co-fund community health camps, screening drives, or paediatric care."
        primaryBtn={{ onClick: () => setIsCsrDeskOpen(true), text: "Connect with CSR Desk" }}
        secondaryBtn={{ href: "/csr", text: "Explore CSR Overview" }}
      />

      <PatientEnquiryModal
        isOpen={isCsrDeskOpen}
        onClose={() => setIsCsrDeskOpen(false)}
        contextTitle={headerTitle}
        variant="csr"
      />

      <ClinicalFloatingSideActions
        conditionTitle={headerTitle}
        pulseQuery={`Tell me more about ${headerTitle} and Narayana Health's CSR initiatives.`}
      />
    </main>
  );
}
