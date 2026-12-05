"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import ContactForm from "./ContactForm";
import styles from "./Contact.module.css";

export default function ContactEnquiry({ recipient, children }: { recipient: string; children: ReactNode }) {
  const { pageMotionStyle } = useLibraryHeroBlendShrink();

  return (
    <motion.div className={styles.heroSurface} style={pageMotionStyle}>
      <div className={styles.enquiryFold}>
        {children}
        <section id="contact-enquiry" className={styles.section} aria-label="Send an enquiry" data-nav-theme="light">
          <ContactForm recipient={recipient} />
        </section>
      </div>
    </motion.div>
  );
}
