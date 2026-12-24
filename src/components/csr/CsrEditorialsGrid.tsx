"use client";

import HorizontalMediaRail from "@/components/ui/HorizontalMediaRail";
import { clinicalCardImage } from "@/lib/clinicalCardImage";
import LibraryPhotoCard from "@/components/ui/LibraryPhotoCard";
import { motion } from "framer-motion";
import { Calendar, Clock } from "lucide-react";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { CsrEditorialItem } from "@/data/csrData";
import { getCsrEditorialReadTime } from "@/data/csrEditorialDetails";
import styles from "./CsrEditorialsGrid.module.css";

interface CsrEditorialsGridProps {
  items: CsrEditorialItem[];
}

export default function CsrEditorialsGrid({ items }: CsrEditorialsGridProps) {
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
              words={["CSR Publications & Impact Reports"]}
              sweepMs={1400}
              finalColor="var(--dyn-heading, #0f172a)"
            />
          </h2>
          <p className={styles.sectionSubtitle}>
            Read our quarterly community impact briefings, decentralized care whitepapers, and
            audited governance charters built for corporate CSR and global philanthropic partners.
          </p>
        </motion.div>
      </div>

      <HorizontalMediaRail
        id="csr-editorials"
        labelledBy="csr-editorials-heading"
        itemLabel="CSR publications"
        variant="edge"
        pagination
      >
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
              metadata={
                <>
                  <span>
                    <Calendar size={13} aria-hidden />
                    {item.date}
                  </span>
                  <span>
                    <Clock size={13} aria-hidden />
                    {getCsrEditorialReadTime(item.id)}
                  </span>
                </>
              }
              primary={{
                label: "Read more",
                href: `/csr/editorials/${item.id}`,
              }}
              showMobileMetadata
            />
          </motion.div>
        ))}
      </HorizontalMediaRail>
    </section>
  );
}
