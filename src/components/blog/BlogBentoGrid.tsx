"use client";

import React from "react";
import { MotionValue } from "framer-motion";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import WhyChooseNHBento from "@/components/sections/why-choose-nh/WhyChooseNHBento";
import styles from "./BlogBentoGrid.module.css";

interface BlogBentoGridProps {
  scrollYProgress?: MotionValue<number>;
}

export default function BlogBentoGrid({ scrollYProgress }: BlogBentoGridProps) {
  return (
    <section
      id="why-us"
      className={styles.doctorsSection}
      data-nav-theme="light"
      style={{ background: "var(--color-surface, var(--white))", position: "relative" }}
    >
      <div className={styles.container}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle} style={{ color: "var(--color-text)" }}>
            <div style={{ display: "inline-flex", alignItems: "center", overflow: "hidden" }}>
              <span aria-live="polite" style={{ position: "relative", display: "inline" }}>
                <TextSweepEffect
                  words={["Why Millions Trust Narayana Health Information"]}
                  sweepMs={1400}
                  finalColor="var(--color-text, #0f172a)"
                />
              </span>
            </div>
          </h2>
          <p className={styles.sectionDesc} style={{ color: "var(--color-text-secondary)" }}>
            Bridging cutting-edge clinical research, quaternary hospital protocols, and everyday patient wellness into clear, accessible health guidance.
          </p>
        </div>
      </div>

      <div style={{ width: "100%", maxWidth: "100%", overflow: "hidden" }}>
        <WhyChooseNHBento />
      </div>
    </section>
  );
}
