"use client";

import { clinicalCardImage } from "@/lib/clinicalCardImage";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Calendar, FileText, CheckCircle2 } from "lucide-react";
import TextSweepEffect from "@/features/clinical-library/components/ui/TextSweepEffect";
import { CardTitleText } from "@/components/ui/CardTitleText";
import { CsrEditorialItem } from "@/data/csrData";
import styles from "./CsrEditorialsGrid.module.css";

interface CsrEditorialsGridProps {
  items: CsrEditorialItem[];
}

export default function CsrEditorialsGrid({ items }: CsrEditorialsGridProps) {
  const [downloadToast, setDownloadToast] = useState<string | null>(null);

  useEffect(() => {
    if (!downloadToast) return;
    const timer = setTimeout(() => setDownloadToast(null), 2800);
    return () => clearTimeout(timer);
  }, [downloadToast]);

  const handleDownload = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: CsrEditorialItem
  ) => {
    if (item.downloadUrl === "#download" || !item.downloadUrl) {
      e.preventDefault();
      setDownloadToast(`Preparing ${item.title} (${item.fileSize} PDF)…`);
    }
  };

  return (
    <section className={styles.sectionWrapper} data-nav-theme="light">
      <div className={styles.container}>
        {/* Section Header (Centered with TextSweepEffect Settling to Stage) */}
        <motion.div
          className={styles.headerBlock}
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2 className={styles.sectionTitle}>
            <TextSweepEffect
              words={["Downloadable CSR Editorials"]}
              sweepMs={1400}
              finalColor="var(--dyn-heading, #0f172a)"
            />
          </h2>
          <p className={styles.sectionSubtitle}>
            Access our quarterly community impact newsletters, pandemic clinical
            advisories, and certified statutory governance charters.
          </p>
        </motion.div>

        {/* 3-Column Editorial Cards Grid with Staggered Scroll-In Reveal */}
        <div className={styles.editorialsGrid}>
          {items.map((item, index) => (
            <motion.article
              key={item.id}
              className={styles.editorialCard}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.6,
                delay: index * 0.12,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{
                y: -6,
                transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
              }}
            >
              {/* Full Background Image */}
              <Image
                src={clinicalCardImage(item.image)}
                alt={item.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                className={styles.cardBgImage}
              />

              {/* Atmospheric Gradient Scrim */}
              <div className={styles.cardGradient} />

              {/* Content Overlaid on Scrim */}
              <div className={styles.cardContent}>
                <div className={styles.cardTextGroup}>
                  <div className={styles.cardEyebrow}>{item.category}</div>

                  <h3 className={styles.cardTitle} title={item.title}>
                    <CardTitleText title={item.title} />
                  </h3>

                  <div className={styles.cardSubReveal}>
                    <div className={styles.cardSubInner}>
                      <p className={styles.cardDesc}>{item.description}</p>
                    </div>
                  </div>
                </div>

                {/* Card Bottom Slot: Resting Meta vs Hover Download CTA */}
                <div className={styles.cardBottomSlot}>
                  <div className={styles.cardRestingMeta}>
                    <span className={styles.metaBadge}>
                      <Calendar size={13} className={styles.metaIcon} />
                      <span>{item.date}</span>
                    </span>
                    <span className={styles.metaDivider} aria-hidden="true" />
                    <span className={styles.metaBadge}>
                      <FileText size={13} className={styles.metaIcon} />
                      <span>{item.fileSize} (PDF)</span>
                    </span>
                  </div>

                  <div className={styles.cardActions}>
                    <a
                      href={item.downloadUrl}
                      onClick={(e) => handleDownload(e, item)}
                      className={styles.downloadBtn}
                      aria-label={`Download ${item.title}`}
                    >
                      <Download size={13} />
                      <span>Download PDF</span>
                    </a>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Non-blocking Download Toast Notification */}
      <AnimatePresence>
        {downloadToast && (
          <motion.div
            key="csr-download-toast"
            role="status"
            aria-live="polite"
            className={styles.toastNotification}
            initial={{ opacity: 0, y: 18, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 14, x: "-50%" }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <CheckCircle2 size={15} className={styles.toastIcon} />
            <span>{downloadToast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
