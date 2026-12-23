"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Award, Briefcase, Building2, FileText, UserRound } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { ClinicalCardCarousel } from "@/components/ui/NearbyClinicalCarousels";
import LibraryPhotoCard, { CardAuthor } from "@/components/ui/LibraryPhotoCard";
import btn from "@/components/ui/SectionButton.module.css";
import ProfileShare from "@/app/search/designs/d20/ProfileShare";
import DoctorProfileVideoDialog from "@/app/doctors/[slug]/DoctorProfileVideoDialog";
import type { DoctorProfileVideo } from "@/features/search/doctorProfileMedia";
import DoctorProfileSectionPicker, {
  type DoctorProfileSectionNavigation,
} from "@/app/doctors/[slug]/DoctorProfileSectionPicker";
import type { LeaderProfileRecord } from "../leaders";
import styles from "./LeaderDetail.module.css";

export interface LeaderArticleCardItem {
  id: string;
  title: string;
  category: string;
  date?: string;
  author?: string;
  image: string;
  href: string;
  external: boolean;
}

interface Props {
  leader: LeaderProfileRecord;
  related: LeaderProfileRecord[];
  videos: DoctorProfileVideo[];
  articles: LeaderArticleCardItem[];
}

function formatDate(value?: string) {
  if (!value) return undefined;
  const parsed = new Date(value.includes("T") ? value : `${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

function isSameRoleAndGroup(role: string, group: string) {
  const normalize = (value: string) =>
    value
      .toLowerCase()
      .replace(/&|\band\b/g, "")
      .replace(/[^a-z0-9]/g, "");
  return normalize(role) === normalize(group);
}

function articleMediaTag(category: string): { label: string; color: string } {
  const lower = category.toLowerCase();
  if (lower.includes("video")) return { label: "Video", color: "var(--blue-vivid)" };
  if (lower.includes("award")) return { label: "News", color: "var(--blue-brand)" };
  if (lower.includes("press") || lower.includes("news") || lower.includes("interview")) {
    return { label: "News", color: "var(--blue-brand)" };
  }
  return { label: "Blog", color: "var(--teal-600)" };
}

export default function LeaderDetailView({ leader, related, videos, articles }: Props) {
  const [imageFailed, setImageFailed] = useState(false);
  const [activeVideo, setActiveVideo] = useState<DoctorProfileVideo | null>(null);
  const reduced = useReducedMotion();
  const { heroMotionStyle, isMobile } = useLibraryHeroBlendShrink();
  const desktopNav = useRef<DoctorProfileSectionNavigation>(null);
  const mobileNav = useRef<DoctorProfileSectionNavigation>(null);

  const initials = leader.name
    .replace(/^(Dr|Mr|Ms|Mrs)\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

  const awards = leader.awards ?? [];
  const publications = leader.publications ?? [];
  const hideDuplicateRole = isSameRoleAndGroup(leader.role, leader.group);

  const sections: string[][] = [
    ["leader-biography", "Biography"],
    ["leader-highlights", "Career highlights"],
    ...(awards.length > 0 ? [["leader-awards", "Awards & recognition"]] : []),
    ...(publications.length > 0 ? [["leader-publications", "Publications"]] : []),
    ...(videos.length > 0 ? [["leader-videos", "Talks & testimonials"]] : []),
    ...(articles.length > 0 ? [["leader-articles", "Blogs & media"]] : []),
    ["leader-role", "Role & governance"],
    ...(related.length > 0 ? [["leader-colleagues", "More leadership"]] : []),
  ];

  const colleagueHeading =
    leader.group === "Management"
      ? "More from Management"
      : "More from Board of Directors";

  return (
    <main className={styles.page} data-nav-theme="light">
      {/* ── Hero Stage (aligned with Doctor Profile Design 3) ── */}
      <div className={styles.heroStage} data-profile-hero-boundary>
        <motion.header
          className={styles.hero}
          style={reduced || isMobile ? undefined : heroMotionStyle}
          aria-labelledby="leader-profile-name"
          data-portrait={!imageFailed}
          data-nav-theme="dark"
          data-profile-hero
        >
          <div className={styles.portrait}>
            {!imageFailed ? (
              <Image
                src={leader.portrait}
                alt={leader.name}
                fill
                sizes="(max-width: 767px) 100vw, 60vw"
                priority
                className={styles.photo}
                onError={() => setImageFailed(true)}
              />
            ) : (
              <div
                className={styles.photoFallback}
                role="img"
                aria-label={`${leader.name}, photo unavailable`}
              >
                {initials ? (
                  <span aria-hidden="true">{initials}</span>
                ) : (
                  <UserRound size={64} strokeWidth={1.2} aria-hidden="true" />
                )}
              </div>
            )}
          </div>
          <div className={styles.scrim} aria-hidden="true" />

          <div className={styles.inner}>
            <div className={styles.content}>
              <motion.div
                className={styles.identity}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: duration.slow, ease: ease.out }}
              >
                <Breadcrumbs
                  className={styles.breadcrumbs}
                  theme="dark"
                  items={[
                    { label: "Home", href: "/" },
                    { label: "About Narayana Health", href: "/about-us" },
                    { label: "Leadership", href: "/leadership" },
                    { label: leader.name },
                  ]}
                />

                <div className={styles.headingRow}>
                  <h1 className={styles.name} id="leader-profile-name">
                    {leader.name}
                  </h1>
                  <div className={styles.share}>
                    <ProfileShare
                      className={styles.heroShare}
                      doctorName={leader.name}
                      profileUrl={`/leadership/${leader.id}`}
                    />
                  </div>
                </div>

                <div className={styles.metaBlock}>
                  <p className={styles.roleLine}>
                    {!hideDuplicateRole && (
                      <>
                        <span>{leader.role}</span>
                        <span className={styles.metaDot} aria-hidden="true">
                          ·
                        </span>
                      </>
                    )}
                    <span className={styles.groupTag}>{leader.group}</span>
                  </p>
                  <p className={styles.focusLine}>{leader.focus}</p>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.header>
      </div>

      {/* ── Design 3 Reading Index + Editorial Chapters ── */}
      <div className={`${styles.canvas} ${styles.indexLayout}`}>
        <DoctorProfileSectionPicker
          key="leader-desktop-index"
          className={styles.desktopNavigator}
          indexView
          ref={desktopNav}
          sections={sections}
          tone="light"
        />
        <DoctorProfileSectionPicker
          key="leader-mobile-tabs"
          className={styles.mobileNavigator}
          ref={mobileNav}
          sections={sections}
          tone="light"
        />

        <article className={styles.body} aria-label={`${leader.name} profile details`}>
          {/* 1. Biography */}
          <section
            id="leader-biography"
            className={`${styles.chapter} ${styles.readingChapter}`}
            aria-labelledby="leader-biography-heading"
          >
            <header className={styles.chapterHeading}>
              <h2 id="leader-biography-heading">Biography</h2>
            </header>
            <div className={styles.chapterContent}>
              <div className={styles.prose}>
                {leader.biography.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              {leader.quote && (
                <blockquote className={styles.quote}>
                  <p>“{leader.quote}”</p>
                  <cite>— {leader.name}</cite>
                </blockquote>
              )}
            </div>
          </section>

          {/* 2. Career Highlights (no duplicate sub-header) */}
          <section
            id="leader-highlights"
            className={`${styles.chapter} ${styles.readingChapter}`}
            aria-labelledby="leader-highlights-heading"
          >
            <header className={styles.chapterHeading}>
              <h2 id="leader-highlights-heading">Career highlights</h2>
            </header>
            <div className={styles.chapterContent}>
              <div className={styles.backgroundPanel}>
                <ul className={styles.credentials}>
                  {leader.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* 3. Awards & Recognition (emblem/logo slot, plain year, no duplicate sub-header) */}
          {awards.length > 0 && (
            <section
              id="leader-awards"
              className={`${styles.chapter} ${styles.readingChapter}`}
              aria-labelledby="leader-awards-heading"
            >
              <header className={styles.chapterHeading}>
                <h2 id="leader-awards-heading">Awards &amp; recognition</h2>
              </header>
              <div className={styles.chapterContent}>
                <div className={styles.backgroundPanel}>
                  <ul className={styles.awardList}>
                    {awards.map((award) => (
                      <li key={award.title} className={styles.awardItem}>
                        <span className={styles.awardEmblem} aria-hidden="true">
                          {award.logo ? (
                            <Image
                              src={award.logo}
                              alt=""
                              width={32}
                              height={32}
                              className={styles.awardLogoImg}
                            />
                          ) : (
                            <Award size={20} />
                          )}
                        </span>
                        <div className={styles.awardCopy}>
                          <strong>{award.title}</strong>
                          {award.issuer && <span>{award.issuer}</span>}
                        </div>
                        {award.year && <span className={styles.plainYear}>{award.year}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          {/* 4. Publications & Research (publication icon tile · title + subtext · date · text-only Read CTA) */}
          {publications.length > 0 && (
            <section
              id="leader-publications"
              className={`${styles.chapter} ${styles.readingChapter}`}
              aria-labelledby="leader-publications-heading"
            >
              <header className={styles.chapterHeading}>
                <h2 id="leader-publications-heading">Publications &amp; research</h2>
              </header>
              <div className={styles.chapterContent}>
                <div className={styles.backgroundPanel}>
                  <ol className={styles.publications}>
                    {publications.map((pub) => {
                      const isExternal = Boolean(pub.url && /^https?:\/\//i.test(pub.url));
                      const targetHref = pub.url || "/insights/journals";
                      const subtext = [pub.detail, pub.year].filter(Boolean).join(" · ");
                      return (
                        <li key={pub.title} className={styles.pubItem}>
                          <span className={styles.awardEmblem} aria-hidden="true">
                            <FileText size={20} />
                          </span>
                          <div className={styles.pubBody}>
                            <strong>{pub.title}</strong>
                            {subtext && <small>{subtext}</small>}
                          </div>
                          {isExternal ? (
                            <a
                              href={targetHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`${btn.button} ${btn.sm} ${styles.pubReadBtn}`}
                            >
                              Read
                            </a>
                          ) : (
                            <Link
                              href={targetHref}
                              className={`${btn.button} ${btn.sm} ${styles.pubReadBtn}`}
                            >
                              Read
                            </Link>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            </section>
          )}

          {/* 5. Talks & Testimonials (2-column ClinicalCardCarousel + compact LibraryPhotoCard) */}
          {videos.length > 0 && (
            <div className={`${styles.chapter} ${styles.readingChapter} ${styles.mediaChapter}`}>
              <ClinicalCardCarousel
                id="leader-videos"
                title="Talks & testimonials"
                itemLabel="talks and video testimonials"
              >
                {videos.map((video) => (
                  <LibraryPhotoCard
                    key={video.id}
                    placement="compact"
                    heading="h3"
                    title={video.title}
                    category={video.year ? `Video · ${video.year}` : "Video"}
                    image={video.thumbnail}
                    badge="Video"
                    badgeColor="var(--blue-vivid)"
                    metadata={<CardAuthor name={video.speaker || leader.name} />}
                    showMobileMetadata
                    sizes="(max-width: 640px) 84vw, (max-width: 1024px) 44vw, 280px"
                    primary={{
                      label: "Watch video",
                      onActivate: () => setActiveVideo(video),
                      opensDialog: true,
                    }}
                  />
                ))}
              </ClinicalCardCarousel>
            </div>
          )}

          {/* 6. Blogs, Articles & Media (2-column ClinicalCardCarousel + compact LibraryPhotoCard) */}
          {articles.length > 0 && (
            <div className={`${styles.chapter} ${styles.readingChapter} ${styles.mediaChapter}`}>
              <ClinicalCardCarousel
                id="leader-articles"
                title="Blogs, articles & media"
                itemLabel="blogs and media articles"
              >
                {articles.map((article) => {
                  const formattedDate = formatDate(article.date);
                  const mediaTag = articleMediaTag(article.category);
                  const categoryLabel = formattedDate
                    ? `${mediaTag.label} · ${formattedDate}`
                    : mediaTag.label;
                  return (
                    <LibraryPhotoCard
                      key={article.id}
                      placement="compact"
                      heading="h3"
                      title={article.title}
                      category={categoryLabel}
                      image={article.image}
                      badge={mediaTag.label}
                      badgeColor={mediaTag.color}
                      metadata={<CardAuthor name={article.author || leader.name} />}
                      showMobileMetadata
                      sizes="(max-width: 640px) 84vw, (max-width: 1024px) 44vw, 280px"
                      primary={{
                        label: mediaTag.label === "Blog" ? "Read article" : "Read story",
                        href: article.href,
                        external: article.external,
                      }}
                    />
                  );
                })}
              </ClinicalCardCarousel>
            </div>
          )}

          {/* 7. Role & Governance */}
          <section
            id="leader-role"
            className={`${styles.chapter} ${styles.readingChapter}`}
            aria-labelledby="leader-role-heading"
          >
            <header className={styles.chapterHeading}>
              <h2 id="leader-role-heading">Role &amp; governance</h2>
            </header>
            <div className={styles.chapterContent}>
              <dl className={styles.roleGrid}>
                <div className={styles.roleCard}>
                  <dt>
                    <Briefcase size={16} aria-hidden="true" />
                    <span>Designation</span>
                  </dt>
                  <dd>{leader.role}</dd>
                </div>
                <div className={styles.roleCard}>
                  <dt>
                    <Building2 size={16} aria-hidden="true" />
                    <span>{hideDuplicateRole ? "Organisation" : "Leadership council"}</span>
                  </dt>
                  <dd>{hideDuplicateRole ? "Narayana Health" : leader.group}</dd>
                </div>
                <div className={`${styles.roleCard} ${styles.roleCardWide}`}>
                  <dt>
                    <span>Area of stewardship</span>
                  </dt>
                  <dd>{leader.focus}</dd>
                </div>
              </dl>
            </div>
          </section>

          {/* 8. Fellow Leaders (Full-bleed portrait + scrim cards matching /leadership) */}
          {related.length > 0 && (
            <section
              id="leader-colleagues"
              className={`${styles.chapter} ${styles.readingChapter} ${styles.lastChapter}`}
              aria-labelledby="leader-colleagues-heading"
            >
              <header className={styles.chapterHeadingRow}>
                <h2 id="leader-colleagues-heading">{colleagueHeading}</h2>
                <Link href="/leadership#team" className={styles.viewAllLink}>
                  <span>View full team</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </header>
              <div className={styles.colleagueWrap}>
                <ul className={styles.colleagueGrid}>
                  {related.map((person) => (
                    <li key={person.id}>
                      <Link href={`/leadership/${person.id}`} className={styles.leaderCard}>
                        <Image
                          src={person.portrait}
                          alt=""
                          fill
                          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 44vw, 290px"
                        />
                        <div className={styles.leaderCardCopy}>
                          <h3>{person.name}</h3>
                          <p>{person.role}</p>
                          <span className={styles.leaderCardAction} aria-hidden="true">
                            <span className={styles.leaderRestAction}>
                              View profile <ArrowUpRight size={15} />
                            </span>
                            <span className={styles.leaderHoverAction}>View profile</span>
                          </span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}
        </article>
      </div>

      {activeVideo && (
        <DoctorProfileVideoDialog
          videos={videos}
          initialVideo={activeVideo}
          doctorName={leader.name}
          tone="light"
          onClose={() => setActiveVideo(null)}
        />
      )}
    </main>
  );
}
