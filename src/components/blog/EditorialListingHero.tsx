"use client";

import { followSectionLink } from "@/lib/listingScroll";
import controls from "@/components/ui/ListingControls.module.css";
import Link from "next/link";
import HeroParameters from "@/components/ui/HeroParameters";
import type { ComponentProps, ReactNode } from "react";
import { useClinicalScrim } from "@/components/ui/ClinicalScrimPreview";
import ClinicalScrimToggle from "@/components/ui/ClinicalScrimToggle";
import ClinicalHeroBackdrop from "@/components/ui/ClinicalHeroBackdrop";
import { motion } from "framer-motion";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { HERO_DARK_SURFACE_VARS, useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import FullFoldLibraryBackdrop from "@/components/ui/FullFoldLibraryBackdrop";
import styles from "./BlogHeroV3.module.css";
import carouselStyles from "./MoreFromOurBlogCarousel.module.css";

interface EditorialListingHeroProps {
  heroId: string;
  featuredId: string;
  image: string;
  imageAlt: string;
  breadcrumbs: ComponentProps<typeof Breadcrumbs>["items"];
  title: string;
  subtitle: string;
  stats?: ComponentProps<typeof HeroParameters>["items"];
  storyCarousel?: {
    images: string[];
    index: number;
    href: string;
    controls: ReactNode;
  };
  children: ReactNode;
  afterHero?: ReactNode;
  featuredNavTheme?: "light" | "dark";
  shrinkOnScroll?: boolean;
}

export default function EditorialListingHero({
  heroId, featuredId, image, imageAlt, breadcrumbs, title, subtitle, stats, storyCarousel, children, afterHero, featuredNavTheme = "light", shrinkOnScroll = true,
}: EditorialListingHeroProps) {
  const version = useClinicalScrim();
  const heroTheme = version === "v1" ? "light" : "dark";
  const { heroMotionStyle, isFullFoldStage } = useLibraryHeroBlendShrink();
  const photography = { src: image, slides: storyCarousel?.images, activeIndex: storyCarousel?.index };
  const sectionStyle = shrinkOnScroll
    ? heroMotionStyle
    : {
        ...HERO_DARK_SURFACE_VARS,
        position: "relative" as const,
        zIndex: 1,
        backgroundColor: heroTheme === "dark" ? "transparent" : "var(--color-library-hero-base)",
        ...(heroTheme === "dark" && {
          "--dyn-heading": "var(--white)",
          "--dyn-subtitle": "var(--white)",
          "--hero-parameter-value": "var(--white)",
          "--hero-parameter-label": "rgba(var(--white-rgb), 0.78)",
          "--stat-divider-color": "rgba(var(--white-rgb), 0.14)",
        }),
      };

  return (
    <div style={{ position: "relative" }}>
      {shrinkOnScroll && (
        <FullFoldLibraryBackdrop
          {...photography}
          alt={imageAlt}
          heroId={heroId}
          belowHeroId={featuredId}
          heroGapDesktop={12}
          heroGapMobile={10}
          rightFocal
        />
      )}
      <div style={{ position: "relative", overflowX: "clip" }}>
        <motion.section
          id={heroId}
          className={styles.heroSection}
          data-nav-theme={heroTheme}
          data-scrim-mode={version}
          style={sectionStyle}
        >
          <ClinicalScrimToggle />
          <ClinicalHeroBackdrop {...photography} alt={shrinkOnScroll ? "" : imageAlt} rightFocal showMedia={!shrinkOnScroll || !isFullFoldStage} />

          <div className={styles.heroInner}>
            <motion.div
              className={styles.heroLeftCol}
              data-without-stats={!stats?.length || undefined}
              initial={{ opacity: 0, scale: 0.97, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className={styles.breadcrumbsWrapper}>
                <Breadcrumbs
                  items={breadcrumbs}
                  theme={heroTheme}
                />
              </div>

              <div className={styles.heroCopy}>
                <h1 className={styles.heroTitle}>
                  {storyCarousel ? (
                    <Link href={storyCarousel.href}>{title}</Link>
                  ) : (
                    <TextSweepEffect
                      words={[title]}
                      sweepMs={2400}
                      delayMs={80}
                      finalColor="var(--dyn-heading, #FFFFFF)"
                    />
                  )}
                </h1>
                <p className={styles.heroSubtitle}>{subtitle}</p>
              </div>

              <div className={styles.actionRow}>
                {storyCarousel ? (
                  <>
                    <Link href={storyCarousel.href} className={styles.exploreBtn}>Explore story</Link>
                    {storyCarousel.controls}
                  </>
                ) : (
                  <a href={`#${featuredId}`} onClick={followSectionLink} className={styles.exploreBtn}>
                    Explore More
                  </a>
                )}
              </div>

              {stats && <HeroParameters items={stats} />}
            </motion.div>
          </div>
        </motion.section>
      </div>

      {afterHero && <div className={styles.afterHero}>{afterHero}</div>}
      <div id={featuredId} className={`${styles.featuredCarouselWrapper} ${carouselStyles.editorialFeatured} ${controls.sectionTarget}`} data-nav-theme={featuredNavTheme}>
        {children}
      </div>
    </div>
  );
}
