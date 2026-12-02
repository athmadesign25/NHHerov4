"use client";

import { useRef, useState, type ReactNode } from "react";
import { easeInOut, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import ContactForm from "./ContactForm";
import styles from "./Contact.module.css";

export default function ContactEnquiry({ recipient, children }: { recipient: string; children: ReactNode }) {
  const surface = useRef<HTMLDivElement>(null);
  const [light, setLight] = useState(false);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: surface, offset: ["start start", "start -42vh"] });
  const progress = useSpring(scrollYProgress, { stiffness: 320, damping: 24, mass: 0.35 });
  const opacity = useTransform(progress, [0, 1], [0, 1], { ease: easeInOut });
  useMotionValueEvent(opacity, "change", value => setLight(value > 0.5));

  return (
    <div ref={surface} className={styles.heroSurface}>
      <motion.div aria-hidden="true" className={styles.backdrop} style={{ opacity: reducedMotion ? 1 : opacity }} />
      {children}
      <section id="contact-enquiry" className={styles.section} aria-label="Send an enquiry" data-nav-theme={light || reducedMotion ? "light" : "dark"}>
        <ContactForm recipient={recipient} />
      </section>
    </div>
  );
}
