"use client";

import DetailReadingHero from "@/components/ui/DetailReadingHero";
import { CsrHeroData } from "@/data/csrData";
import { useHeroShrink } from "@/lib/useHeroShrink";
import styles from "./CsrHero.module.css";

interface CsrHeroProps {
  data: CsrHeroData;
}

export default function CsrHero({ data }: CsrHeroProps) {
  const { containerRef, wrapperStyle, heroMotionStyle } = useHeroShrink("detail");

  return (
    <div ref={containerRef} className={styles.heroWrap} data-nav-theme="light" style={wrapperStyle}>
      <DetailReadingHero
        id="csr-hero"
        style={heroMotionStyle}
        image={data.image}
        imageAlt="Community health nurse speaking with a resident at a rural clinic"
        rightFocal
        languageSwitcher={false}
        parent={undefined}
        currentLabel="CSR Overview"
        title={data.title}
        introduction={data.subtitle}
        primaryAction={{ href: "#initiatives", label: "Explore Initiatives" }}
        metrics={data.stats}
      />
    </div>
  );
}
