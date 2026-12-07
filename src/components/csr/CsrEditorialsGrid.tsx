"use client";

import HorizontalMediaRail from "@/components/ui/HorizontalMediaRail";
import { clinicalCardImage } from "@/lib/clinicalCardImage";
import LibraryPhotoCard from "@/components/ui/LibraryPhotoCard";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Calendar, FileText, CheckCircle2 } from "lucide-react";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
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
          <h2 id="csr-editorials-heading" className={styles.sectionTitle}>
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

      </div>
      <HorizontalMediaRail id="csr-editorials" labelledBy="csr-editorials-heading" itemLabel="editorials" variant="edge">
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.6,
                delay: index * 0.12,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <LibraryPhotoCard
                placement="rail"
                title={item.title}
                category={item.category}
                image={clinicalCardImage(item.image)}
                description={item.description}
                metadata={<>
                  <span><Calendar size={13} aria-hidden />{item.date}</span>
                  <span><FileText size={13} aria-hidden />{item.fileSize} (PDF)</span>
                </>}
                primary={{
                  label: "Download PDF",
                  icon: <Download size={13} aria-hidden />,
                  ...(item.downloadUrl && item.downloadUrl !== "#download"
                    ? { href: item.downloadUrl, documentLink: true }
                    : { onActivate: () => setDownloadToast(`Preparing ${item.title} (${item.fileSize} PDF)…`) }),
                }}
              />
            </motion.div>
          ))}
      </HorizontalMediaRail>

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
