"use client";

import { followSectionLink } from "@/lib/listingScroll";

import HeroParameters from "@/components/ui/HeroParameters";
import ClinicalHeroBackdrop from "@/components/ui/ClinicalHeroBackdrop";
import { motion } from "framer-motion";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { CsrHeroData } from "@/data/csrData";
import { duration, ease } from "@/lib/motion";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import styles from "./CsrHero.module.css";

interface CsrHeroProps {
  data: CsrHeroData;
}

export default function CsrHero({ data }: CsrHeroProps) {
  const { heroMotionStyle, isFullFoldStage } = useLibraryHeroBlendShrink();

  return (
    <div className={styles.heroWrap} data-nav-theme="dark">
      <motion.section
        id="csr-hero"
        className={styles.heroSection}
        data-nav-theme="dark"
        style={heroMotionStyle}
      >
        <ClinicalHeroBackdrop
          src={data.image}
          alt="Community health nurse speaking with a resident at a rural clinic"
          rightFocal
          showMedia={!isFullFoldStage}
        />

        <div className={styles.container}>
          <div className={styles.contentBlock}>
            <motion.div
              className={styles.breadcrumbsWrapper}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: duration.slower, ease: ease.out }}
            >
              <Breadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "CSR Overview" },
                ]}
                theme="dark"
              />
            </motion.div>

            <h1 className={styles.heroTitle}>
              <TextSweepEffect
                words={[data.title]}
                sweepMs={1200}
                delayMs={80}
                finalColor="var(--dyn-heading, var(--white))"
              />
            </h1>

            <motion.p
              className={styles.heroSubtitle}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: duration.slower, ease: ease.out }}
            >
              {data.subtitle}
            </motion.p>

            <div className={styles.heroCtaRow}>
              <a href="#initiatives" onClick={followSectionLink} className={styles.heroCtaBtn}>
                <span>Explore Initiatives</span>
              </a>
            </div>

            <HeroParameters items={data.stats} />
          </div>
        </div>
      </motion.section>
    </div>
  );
}
