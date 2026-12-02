"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { easeInOut, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import ContactForm from "./ContactForm";
import styles from "./Contact.module.css";

export default function ContactEnquiry({ recipient, children }: { recipient: string; children: ReactNode }) {
  const surface = useRef<HTMLDivElement>(null);
  const [light, setLight] = useState(false);
  const enquiry = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: surface, offset: ["start start", "start -42vh"] });
  useLayoutEffect(() => {
    const hero = surface.current?.querySelector<HTMLElement>("#contact-hero");
    const subtitle = hero?.querySelector("p");
    const section = enquiry.current;
    if (!hero || !subtitle || !section) return;

    // Scaling around the hero's top moves its subtitle but leaves its layout height intact.
    const followSubtitle = () => {
      const bounds = hero.getBoundingClientRect();
      if (!bounds.height) return;
      const scale = bounds.height / hero.offsetHeight;
      const subtitleBottom = subtitle.getBoundingClientRect().bottom - bounds.top;
      const shift = subtitleBottom - subtitleBottom / scale;
      section.style.setProperty("--hero-text-shift", `${shift}px`);
    };
    followSubtitle();
    const animation = new MutationObserver(followSubtitle);
    animation.observe(hero, { attributes: true, attributeFilter: ["style"] });
    const resize = new ResizeObserver(followSubtitle);
    resize.observe(hero);
    resize.observe(subtitle);
    return () => {
      animation.disconnect();
      resize.disconnect();
    };
  }, []);
  const progress = useSpring(scrollYProgress, { stiffness: 420, damping: 36, mass: 0.3 });
  // The white backdrop finishes fading in over the first ~30% of the scroll range,
  // so it turns white soon after the hero starts scaling down.
  const opacity = useTransform(progress, [0, 0.3], [0, 1], { ease: easeInOut, clamp: true });
  useMotionValueEvent(opacity, "change", value => setLight(value > 0.5));

  return (
    <div ref={surface} className={styles.heroSurface}>
      <motion.div aria-hidden="true" className={styles.backdrop} style={{ opacity: reducedMotion ? 1 : opacity }} />
      {children}
      <section ref={enquiry} id="contact-enquiry" className={styles.section} aria-label="Send an enquiry" data-nav-theme={light || reducedMotion ? "light" : "dark"}>
        <ContactForm recipient={recipient} />
      </section>
    </div>
  );
}
